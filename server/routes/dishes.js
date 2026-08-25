/**
 * Routes publiques pour les plats
 * Optimisé avec JOIN pour éviter les requêtes N+1
 */

import express from 'express';
import db from '../database/db.js';

const router = express.Router();

/**
 * GET /api/dishes
 * Récupérer tous les plats disponibles avec leurs options (optimisé)
 */
router.get('/', (req, res) => {
  try {
    // Requête optimisée avec GROUP BY et json_group_array
    const query = `
      SELECT 
        d.id, 
        d.name, 
        d.description, 
        d.price_cents, 
        d.image_path, 
        d.category, 
        d.is_available,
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
      LEFT JOIN dish_options do ON d.id = do.dish_id
      WHERE d.is_available = 1
      GROUP BY d.id
      ORDER BY d.category, d.name
    `;
    
    const dishes = db.prepare(query).all();
    
    // Parser les options JSON
    const dishesWithOptions = dishes.map(dish => ({
      ...dish,
      options: JSON.parse(dish.options_json || '[]')
    }));
    
    // Supprimer le champ temporaire
    dishesWithOptions.forEach(dish => delete dish.options_json);
    
    res.json(dishesWithOptions);
  } catch (error) {
    console.error('Erreur lors de la récupération des plats:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des plats' });
  }
});

/**
 * GET /api/dishes/:id
 * Récupérer un plat par ID avec ses options
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // Récupérer le plat
    const dish = db.prepare(`
      SELECT id, name, description, price_cents, image_path, category, is_available
      FROM dishes
      WHERE id = ?
    `).get(id);
    
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    // Récupérer les options
    const options = db.prepare('SELECT id, name, price_cents FROM dish_options WHERE dish_id = ?').all(id);
    
    res.json({
      ...dish,
      options
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du plat:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du plat' });
  }
});

export default router;
