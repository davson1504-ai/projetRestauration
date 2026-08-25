/**
 * Routes admin sécurisées
 * Gestion plats, menu, commandes et paramètres
 * Optimisé avec transactions et résolution N+1
 */

import express from 'express';
import db from '../database/db.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { isValidDate } from '../utils/validation.js';
import { generateWhatsAppClientLink } from '../utils/whatsapp.js';
import { notifyClientsAsync, notifyClientsNewDish } from '../services/notificationService.js';

const router = express.Router();

// Toutes les routes admin nécessitent l'authentification admin
router.use(authenticateAdmin);

// ============ GESTION DES PLATS ============

/**
 * POST /api/admin/dishes
 * Créer un nouveau plat
 */
router.post('/dishes', upload.single('image'), (req, res) => {
  try {
    const { name, description, priceCents, category, sendNotification } = req.body;
    
    // Validation
    if (!name || !priceCents) {
      return res.status(400).json({ error: 'Nom et prix requis' });
    }
    
    // Validation du prix
    const price = parseInt(priceCents);
    if (isNaN(price) || price < 0) {
      return res.status(400).json({ error: 'Prix invalide' });
    }
    
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    
    const result = db.prepare(`
      INSERT INTO dishes (name, description, price_cents, category, image_path, is_available)
      VALUES (?, ?, ?, ?, ?, 1)
    `).run(
      name.trim(), 
      description ? description.trim() : null, 
      price, 
      category ? category.trim() : null, 
      imagePath
    );
    
    const dish = db.prepare('SELECT * FROM dishes WHERE id = ?').get(result.lastInsertRowid);
    
    // Envoyer les notifications si demandé (traitement asynchrone)
    if (sendNotification === 'true' || sendNotification === true) {
      console.log('📢 Envoi des notifications pour le nouveau plat:', dish.name);
      notifyClientsAsync(dish, { sendEmail: true, sendWhatsApp: true });
    }
    
    res.status(201).json({
      message: 'Plat créé avec succès',
      dish,
      notificationSent: sendNotification === 'true' || sendNotification === true
    });
  } catch (error) {
    console.error('Erreur lors de la création du plat:', error);
    res.status(500).json({ error: 'Erreur lors de la création du plat' });
  }
});

/**
 * PATCH /api/admin/dishes/:id
 * Modifier un plat (FIX: coercition booléenne correcte)
 */
router.patch('/dishes/:id', upload.single('image'), (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, priceCents, category, isAvailable } = req.body;
    
    // Vérifier que le plat existe
    const dish = db.prepare('SELECT * FROM dishes WHERE id = ?').get(id);
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    const updates = [];
    const values = [];
    
    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name.trim());
    }
    
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description ? description.trim() : null);
    }
    
    if (priceCents !== undefined) {
      const price = parseInt(priceCents);
      if (isNaN(price) || price < 0) {
        return res.status(400).json({ error: 'Prix invalide' });
      }
      updates.push('price_cents = ?');
      values.push(price);
    }
    
    if (category !== undefined) {
      updates.push('category = ?');
      values.push(category ? category.trim() : null);
    }
    
    // FIX: Conversion stricte du booléen
    if (isAvailable !== undefined) {
      // Gérer les cas : "0", "1", true, false, "true", "false"
      const availableVal = (
        isAvailable === '1' || 
        isAvailable === 1 || 
        isAvailable === true || 
        isAvailable === 'true'
      ) ? 1 : 0;
      
      updates.push('is_available = ?');
      values.push(availableVal);
    }
    
    if (req.file) {
      updates.push('image_path = ?');
      values.push(`/uploads/${req.file.filename}`);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'Aucune modification fournie' });
    }
    
    values.push(id);
    db.prepare(`UPDATE dishes SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    
    const updatedDish = db.prepare('SELECT * FROM dishes WHERE id = ?').get(id);
    
    res.json({
      message: 'Plat modifié avec succès',
      dish: updatedDish
    });
  } catch (error) {
    console.error('Erreur lors de la modification du plat:', error);
    res.status(500).json({ error: 'Erreur lors de la modification du plat' });
  }
});

/**
 * DELETE /api/admin/dishes/:id
 * Supprimer un plat (cascade automatique vers options et menu_planning)
 */
router.delete('/dishes/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    const dish = db.prepare('SELECT * FROM dishes WHERE id = ?').get(id);
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    // Suppression en cascade grâce aux FOREIGN KEY ON DELETE CASCADE
    db.prepare('DELETE FROM dishes WHERE id = ?').run(id);
    
    res.json({ message: 'Plat supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression du plat:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du plat' });
  }
});

/**
 * POST /api/admin/dishes/:id/notify
 * Envoyer manuellement une notification pour un plat existant
 */
router.post('/dishes/:id/notify', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Récupérer le plat
    const dish = db.prepare('SELECT * FROM dishes WHERE id = ?').get(id);
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    console.log('📢 Envoi manuel des notifications pour:', dish.name);
    
    // Envoyer les notifications de manière synchrone pour avoir le résultat
    const results = await notifyClientsNewDish(dish, { sendEmail: true, sendWhatsApp: true });
    
    res.json({
      message: 'Notifications envoyées',
      results: {
        totalClients: results.totalClients,
        email: {
          success: results.email.success,
          failed: results.email.failed
        },
        whatsapp: {
          success: results.whatsapp.success,
          failed: results.whatsapp.failed
        },
        duration: results.duration
      }
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi des notifications:', error);
    res.status(500).json({ error: 'Erreur lors de l\'envoi des notifications' });
  }
});

/**
 * POST /api/admin/dishes/:id/options
 * Ajouter une option à un plat
 */
router.post('/dishes/:id/options', (req, res) => {
  try {
    const { id } = req.params;
    const { name, priceCents } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Nom de l\'option requis' });
    }
    
    const dish = db.prepare('SELECT id FROM dishes WHERE id = ?').get(id);
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    const price = parseInt(priceCents) || 0;
    if (price < 0) {
      return res.status(400).json({ error: 'Prix invalide' });
    }
    
    const result = db.prepare(`
      INSERT INTO dish_options (dish_id, name, price_cents)
      VALUES (?, ?, ?)
    `).run(id, name.trim(), price);
    
    const option = db.prepare('SELECT * FROM dish_options WHERE id = ?').get(result.lastInsertRowid);
    
    res.status(201).json({
      message: 'Option ajoutée avec succès',
      option
    });
  } catch (error) {
    console.error('Erreur lors de l\'ajout de l\'option:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de l\'option' });
  }
});

/**
 * DELETE /api/admin/dish-options/:id
 * Supprimer une option
 */
router.delete('/dish-options/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    db.prepare('DELETE FROM dish_options WHERE id = ?').run(id);
    
    res.json({ message: 'Option supprimée avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'option:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'option' });
  }
});

// ============ PROGRAMMATION DU MENU ============

/**
 * GET /api/admin/menu-planning
 * Récupérer le planning du menu
 */
router.get('/menu-planning', (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let query = `
      SELECT mp.id, mp.date, d.id as dish_id, d.name, d.price_cents, d.image_path
      FROM menu_planning mp
      JOIN dishes d ON mp.dish_id = d.id
    `;
    
    const params = [];
    
    if (startDate && endDate) {
      query += ' WHERE mp.date BETWEEN ? AND ?';
      params.push(startDate, endDate);
    } else if (startDate) {
      query += ' WHERE mp.date >= ?';
      params.push(startDate);
    }
    
    query += ' ORDER BY mp.date, d.name';
    
    const planning = db.prepare(query).all(...params);
    
    res.json(planning);
  } catch (error) {
    console.error('Erreur lors de la récupération du planning:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du planning' });
  }
});

/**
 * POST /api/admin/menu-planning
 * Programmer un plat pour une date
 */
router.post('/menu-planning', (req, res) => {
  try {
    const { dishId, date } = req.body;
    
    // Validation
    if (!dishId || !date) {
      return res.status(400).json({ error: 'ID du plat et date requis' });
    }
    
    if (!isValidDate(date)) {
      return res.status(400).json({ error: 'Format de date invalide (YYYY-MM-DD attendu)' });
    }
    
    // Vérifier que le plat existe
    const dish = db.prepare('SELECT id FROM dishes WHERE id = ?').get(dishId);
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    // Vérifier si déjà programmé
    const existing = db.prepare('SELECT id FROM menu_planning WHERE dish_id = ? AND date = ?').get(dishId, date);
    if (existing) {
      return res.status(409).json({ error: 'Ce plat est déjà programmé pour cette date' });
    }
    
    const result = db.prepare(`
      INSERT INTO menu_planning (dish_id, date)
      VALUES (?, ?)
    `).run(dishId, date);
    
    res.status(201).json({
      message: 'Plat programmé avec succès',
      id: result.lastInsertRowid
    });
  } catch (error) {
    console.error('Erreur lors de la programmation:', error);
    
    // Gérer les violations de contrainte UNIQUE
    if (error.message && error.message.includes('UNIQUE constraint')) {
      return res.status(409).json({ error: 'Ce plat est déjà programmé pour cette date' });
    }
    
    res.status(500).json({ error: 'Erreur lors de la programmation du menu' });
  }
});

/**
 * DELETE /api/admin/menu-planning/:id
 * Retirer un plat du planning
 */
router.delete('/menu-planning/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    db.prepare('DELETE FROM menu_planning WHERE id = ?').run(id);
    
    res.json({ message: 'Plat retiré du planning' });
  } catch (error) {
    console.error('Erreur lors de la suppression du planning:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

// ============ GESTION DES COMMANDES ============

/**
 * GET /api/admin/orders
 * Récupérer toutes les commandes (optimisé, sans N+1)
 */
router.get('/orders', (req, res) => {
  try {
    const { status } = req.query;
    
    // Requête principale des commandes
    let query = `
      SELECT 
        o.id, o.total_cents, o.status, o.delivery_address, o.notes, o.created_at,
        u.first_name, u.last_name, u.phone
      FROM orders o
      JOIN users u ON o.user_id = u.id
    `;
    
    const params = [];
    
    if (status) {
      query += ' WHERE o.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY o.created_at DESC';
    
    const orders = db.prepare(query).all(...params);
    
    // Récupérer tous les items en une seule requête (optimisation N+1)
    if (orders.length > 0) {
      const orderIds = orders.map(o => o.id);
      const placeholders = orderIds.map(() => '?').join(',');
      
      const allItems = db.prepare(`
        SELECT 
          oi.order_id,
          oi.quantity, 
          oi.unit_price_cents, 
          oi.options, 
          d.name as dish_name
        FROM order_items oi
        JOIN dishes d ON oi.dish_id = d.id
        WHERE oi.order_id IN (${placeholders})
      `).all(...orderIds);
      
      // Grouper les items par commande
      const itemsByOrder = {};
      allItems.forEach(item => {
        if (!itemsByOrder[item.order_id]) {
          itemsByOrder[item.order_id] = [];
        }
        itemsByOrder[item.order_id].push({
          ...item,
          options: item.options ? JSON.parse(item.options) : []
        });
      });
      
      // Associer les items et le lien WhatsApp à chaque commande
      orders.forEach(order => {
        order.items = itemsByOrder[order.id] || [];
        order.whatsappLink = generateWhatsAppClientLink(order.phone);
      });
    }
    
    res.json(orders);
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

/**
 * PATCH /api/admin/orders/:id/status
 * Modifier le statut d'une commande
 */
router.patch('/orders/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
    
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Statut invalide', 
        validStatuses 
      });
    }
    
    const order = db.prepare('SELECT id FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }
    
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
    
    res.json({ message: 'Statut mis à jour avec succès' });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du statut' });
  }
});

// ============ GESTION DES PARAMÈTRES ============

/**
 * PATCH /api/admin/settings
 * Modifier les paramètres de la boutique (transaction atomique)
 */
router.patch('/settings', (req, res) => {
  try {
    const settings = req.body;
    
    if (!settings || Object.keys(settings).length === 0) {
      return res.status(400).json({ error: 'Aucun paramètre fourni' });
    }
    
    // Transaction pour garantir l'atomicité
    const updateSettings = db.transaction(() => {
      const upsertSetting = db.prepare(`
        INSERT INTO settings (key, value, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET 
          value = excluded.value, 
          updated_at = CURRENT_TIMESTAMP
      `);
      
      for (const [key, value] of Object.entries(settings)) {
        // Validation basique
        if (typeof value !== 'string' && typeof value !== 'number') {
          throw new Error(`Valeur invalide pour ${key}`);
        }
        upsertSetting.run(key, String(value));
      }
    });
    
    updateSettings();
    
    res.json({ message: 'Paramètres mis à jour avec succès' });
  } catch (error) {
    console.error('Erreur lors de la mise à jour des paramètres:', error);
    res.status(500).json({ error: error.message || 'Erreur lors de la mise à jour des paramètres' });
  }
});

export default router;
