/**
 * Routes pour les commandes clients
 * Sécurisé avec transactions SQL et validation du minimum de commande
 */

import express from 'express';
import db from '../database/db.js';
import { authenticate } from '../middleware/auth.js';
import { generateWhatsAppOrderLink } from '../utils/whatsapp.js';

const router = express.Router();

/**
 * POST /api/orders
 * Créer une nouvelle commande (avec transaction atomique)
 */
router.post('/', authenticate, (req, res) => {
  try {
    const { items, deliveryAddress, notes } = req.body;
    const userId = req.user.id;
    
    // ========== VALIDATION DES DONNÉES ==========
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'La commande doit contenir au moins un plat' });
    }
    
    if (!deliveryAddress || !deliveryAddress.trim()) {
      return res.status(400).json({ error: 'Adresse de livraison requise' });
    }
    
    // Récupérer le minimum de commande depuis les paramètres
    const minOrderSetting = db.prepare('SELECT value FROM settings WHERE key = ?').get('min_order_cents');
    const minOrderCents = minOrderSetting ? parseInt(minOrderSetting.value) : 0;
    
    // ========== PRÉPARER LES ITEMS ET CALCULER LE TOTAL ==========
    
    const orderItems = [];
    let totalCents = 0;
    
    for (const item of items) {
      const { dishId, quantity, selectedOptions } = item;
      
      // Validation des données d'item
      if (!dishId || !quantity || quantity < 1) {
        return res.status(400).json({ error: 'Données de commande invalides' });
      }
      
      // Récupérer le plat et vérifier sa disponibilité
      const dish = db.prepare('SELECT id, name, price_cents, is_available FROM dishes WHERE id = ?').get(dishId);
      
      if (!dish) {
        return res.status(400).json({ error: `Le plat ${dishId} n'existe pas` });
      }
      
      if (!dish.is_available) {
        return res.status(400).json({ error: `Le plat "${dish.name}" n'est plus disponible` });
      }
      
      let itemPrice = dish.price_cents;
      const optionNames = [];
      
      // Ajouter les options sélectionnées
      if (selectedOptions && Array.isArray(selectedOptions) && selectedOptions.length > 0) {
        for (const optionId of selectedOptions) {
          const option = db.prepare('SELECT name, price_cents FROM dish_options WHERE id = ? AND dish_id = ?').get(optionId, dishId);
          if (option) {
            itemPrice += option.price_cents;
            optionNames.push(option.name);
          }
        }
      }
      
      orderItems.push({
        dish_id: dishId,
        dish_name: dish.name,
        quantity,
        unit_price_cents: itemPrice,
        options: optionNames
      });
      
      totalCents += itemPrice * quantity;
    }
    
    // ========== VÉRIFIER LE MINIMUM DE COMMANDE ==========
    
    if (minOrderCents > 0 && totalCents < minOrderCents) {
      const minDH = (minOrderCents / 100).toFixed(2);
      const currentDH = (totalCents / 100).toFixed(2);
      return res.status(400).json({ 
        error: `Montant minimum de commande non atteint`,
        details: `Minimum requis : ${minDH} DH (actuellement : ${currentDH} DH)`
      });
    }
    
    // ========== TRANSACTION SQL ATOMIQUE ==========
    
    const createOrder = db.transaction(() => {
      // 1. Créer la commande
      const orderResult = db.prepare(`
        INSERT INTO orders (user_id, total_cents, status, delivery_address, notes)
        VALUES (?, ?, 'pending', ?, ?)
      `).run(userId, totalCents, deliveryAddress.trim(), notes ? notes.trim() : null);
      
      const orderId = orderResult.lastInsertRowid;
      
      // 2. Insérer tous les items
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, dish_id, quantity, unit_price_cents, options)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      for (const item of orderItems) {
        insertItem.run(
          orderId,
          item.dish_id,
          item.quantity,
          item.unit_price_cents,
          JSON.stringify(item.options)
        );
      }
      
      return orderId;
    });
    
    // Exécuter la transaction
    const orderId = createOrder();
    
    // ========== GÉNÉRER LE LIEN WHATSAPP ==========
    
    // Récupérer le numéro WhatsApp de la boutique
    const shopPhone = db.prepare('SELECT value FROM settings WHERE key = ?').get('whatsapp_number');
    
    // Générer le lien WhatsApp
    const whatsappLink = generateWhatsAppOrderLink(
      {
        items: orderItems,
        total_cents: totalCents,
        delivery_address: deliveryAddress.trim(),
        notes: notes ? notes.trim() : null
      },
      req.user,
      shopPhone?.value || '+212600000001'
    );
    
    // ========== RÉPONSE ==========
    
    res.status(201).json({
      message: 'Commande créée avec succès',
      orderId,
      totalCents,
      whatsappLink
    });
    
  } catch (error) {
    console.error('Erreur lors de la création de la commande:', error);
    
    // Différencier les erreurs de transaction
    if (error.message && error.message.includes('FOREIGN KEY')) {
      return res.status(400).json({ error: 'Référence invalide dans la commande' });
    }
    
    res.status(500).json({ error: 'Erreur lors de la création de la commande' });
  }
});

/**
 * GET /api/orders/my-orders
 * Récupérer les commandes de l'utilisateur connecté (optimisé)
 */
router.get('/my-orders', authenticate, (req, res) => {
  try {
    const userId = req.user.id;
    
    // Récupérer toutes les commandes de l'utilisateur
    const orders = db.prepare(`
      SELECT id, total_cents, status, delivery_address, notes, created_at
      FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(userId);
    
    // Récupérer tous les items en une seule requête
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
      
      // Associer les items à chaque commande
      orders.forEach(order => {
        order.items = itemsByOrder[order.id] || [];
      });
    }
    
    res.json(orders);
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

/**
 * GET /api/orders/:id
 * Récupérer une commande spécifique
 */
router.get('/:id', authenticate, (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Récupérer la commande
    const order = db.prepare(`
      SELECT id, user_id, total_cents, status, delivery_address, notes, created_at
      FROM orders
      WHERE id = ? AND user_id = ?
    `).get(id, userId);
    
    if (!order) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }
    
    // Récupérer les items
    const items = db.prepare(`
      SELECT oi.quantity, oi.unit_price_cents, oi.options, d.name as dish_name
      FROM order_items oi
      JOIN dishes d ON oi.dish_id = d.id
      WHERE oi.order_id = ?
    `).all(id);
    
    const itemsWithParsedOptions = items.map(item => ({
      ...item,
      options: item.options ? JSON.parse(item.options) : []
    }));
    
    res.json({
      ...order,
      items: itemsWithParsedOptions
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la commande:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la commande' });
  }
});

export default router;
