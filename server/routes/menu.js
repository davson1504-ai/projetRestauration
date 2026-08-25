/**
 * Routes publiques pour le menu du jour
 * Optimisé avec JOIN pour éviter les requêtes N+1
 */

import express from 'express';
import db from '../database/db.js';

const router = express.Router();

/**
 * GET /api/menu-of-the-day
 * Récupérer le menu du jour (aujourd'hui)
 */
router.get('/', (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Requête optimisée avec JOIN et json_group_array
    const query = `
      SELECT 
        d.id, 
        d.name, 
        d.description, 
        d.price_cents, 
        d.image_path, 
        d.category,
        COALESCE(
          json_group_array(
            CASE 
              WHEN do.id IS NOT NULL 
              THEN json_object('id', do.id, 'name', do.name, 'price_cents', do.price_cents)
              ELSE NULL 
            END
          ) FILTER (WHERE do.id IS NOT NULL),
          '[]'
        ) as options_json
      FROM dishes d
      INNER JOIN menu_planning mp ON d.id = mp.dish_id
      LEFT JOIN dish_options do ON d.id = do.dish_id
      WHERE mp.date = ? AND d.is_available = 1
      GROUP BY d.id
      ORDER BY d.category, d.name
    `;
    
    const menuItems = db.prepare(query).all(today);
    
    // Parser les options JSON
    const menuWithOptions = menuItems.map(dish => ({
      ...dish,
      options: JSON.parse(dish.options_json || '[]')
    }));
    
    // Supprimer le champ temporaire
    menuWithOptions.forEach(dish => delete dish.options_json);
    
    res.json({
      date: today,
      dishes: menuWithOptions
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du menu du jour:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du menu' });
  }
});

/**
 * GET /api/menu-of-the-day/:date
 * Récupérer le menu pour une date spécifique (YYYY-MM-DD)
 */
router.get('/:date', (req, res) => {
  try {
    const { date } = req.params;
    
    // Validation basique du format de date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Format de date invalide (attendu: YYYY-MM-DD)' });
    }
    
    // Requête optimisée avec JOIN et json_group_array
    const query = `
      SELECT 
        d.id, 
        d.name, 
        d.description, 
        d.price_cents, 
        d.image_path, 
        d.category,
        COALESCE(
          json_group_array(
            CASE 
              WHEN do.id IS NOT NULL 
              THEN json_object('id', do.id, 'name', do.name, 'price_cents', do.price_cents)
              ELSE NULL 
            END
          ) FILTER (WHERE do.id IS NOT NULL),
          '[]'
        ) as options_json
      FROM dishes d
      INNER JOIN menu_planning mp ON d.id = mp.dish_id
      LEFT JOIN dish_options do ON d.id = do.dish_id
      WHERE mp.date = ? AND d.is_available = 1
      GROUP BY d.id
      ORDER BY d.category, d.name
    `;
    
    const menuItems = db.prepare(query).all(date);
    
    // Parser les options JSON
    const menuWithOptions = menuItems.map(dish => ({
      ...dish,
      options: JSON.parse(dish.options_json || '[]')
    }));
    
    // Supprimer le champ temporaire
    menuWithOptions.forEach(dish => delete dish.options_json);
    
    res.json({
      date,
      dishes: menuWithOptions
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du menu:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du menu' });
  }
});

export default router;
