/**
 * Routes pour les commandes clients
 * Sécurisé avec transactions Prisma et validation du minimum de commande
 */

import express from 'express';
import prisma from '../database/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { generateWhatsAppOrderLink } from '../utils/whatsapp.js';

const router = express.Router();

/**
 * POST /api/orders
 * Créer une nouvelle commande (avec transaction atomique)
 */
router.post('/', authenticate, async (req, res) => {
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
    const minOrderSetting = await prisma.setting.findUnique({
      where: { key: 'min_order_cents' }
    });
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
      const dish = await prisma.dish.findUnique({
        where: { id: dishId },
        select: { id: true, name: true, price_cents: true, is_available: true }
      });
      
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
          const option = await prisma.dishOption.findUnique({
            where: { id: optionId }
          });
          if (option && option.dish_id === dishId) {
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
    
    // ========== TRANSACTION PRISMA ATOMIQUE ==========
    
    const order = await prisma.$transaction(async (tx) => {
      // 1. Créer la commande
      const createdOrder = await tx.order.create({
        data: {
          user_id: userId,
          total_cents: totalCents,
          status: 'pending',
          delivery_address: deliveryAddress.trim(),
          notes: notes ? notes.trim() : null
        }
      });
      
      // 2. Insérer tous les items
      for (const item of orderItems) {
        await tx.orderItem.create({
          data: {
            order_id: createdOrder.id,
            dish_id: item.dish_id,
            quantity: item.quantity,
            unit_price_cents: item.unit_price_cents,
            options: JSON.stringify(item.options)
          }
        });
      }
      
      return createdOrder;
    });
    
    // ========== GÉNÉRER LE LIEN WHATSAPP ==========
    
    // Récupérer le numéro WhatsApp de la boutique
    const shopPhone = await prisma.setting.findUnique({
      where: { key: 'whatsapp_number' }
    });
    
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
      orderId: order.id,
      totalCents,
      whatsappLink
    });
    
  } catch (error) {
    console.error('Erreur lors de la création de la commande:', error);
    
    // Différencier les erreurs de transaction
    if (error.message && error.message.includes('Foreign key')) {
      return res.status(400).json({ error: 'Référence invalide dans la commande' });
    }
    
    res.status(500).json({ error: 'Erreur lors de la création de la commande' });
  }
});

/**
 * GET /api/orders/my-orders
 * Récupérer les commandes de l'utilisateur connecté (optimisé)
 */
router.get('/my-orders', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Récupérer toutes les commandes avec leurs items en une seule requête
    const orders = await prisma.order.findMany({
      where: { user_id: userId },
      include: {
        items: {
          include: {
            dish: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    
    // Formatter les réponses
    const formattedOrders = orders.map(order => ({
      id: order.id,
      total_cents: order.total_cents,
      status: order.status,
      delivery_address: order.delivery_address,
      notes: order.notes,
      created_at: order.created_at,
      items: order.items.map(item => ({
        quantity: item.quantity,
        unit_price_cents: item.unit_price_cents,
        options: item.options ? JSON.parse(item.options) : [],
        dish_name: item.dish.name
      }))
    }));
    
    res.json(formattedOrders);
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

/**
 * GET /api/orders/:id
 * Récupérer une commande spécifique
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Récupérer la commande avec ses items
    const order = await prisma.order.findFirst({
      where: { 
        id,
        user_id: userId
      },
      include: {
        items: {
          include: {
            dish: {
              select: { name: true }
            }
          }
        }
      }
    });
    
    if (!order) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }
    
    const formattedOrder = {
      id: order.id,
      user_id: order.user_id,
      total_cents: order.total_cents,
      status: order.status,
      delivery_address: order.delivery_address,
      notes: order.notes,
      created_at: order.created_at,
      items: order.items.map(item => ({
        quantity: item.quantity,
        unit_price_cents: item.unit_price_cents,
        options: item.options ? JSON.parse(item.options) : [],
        dish_name: item.dish.name
      }))
    };
    
    res.json(formattedOrder);
  } catch (error) {
    console.error('Erreur lors de la récupération de la commande:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération de la commande' });
  }
});

export default router;
