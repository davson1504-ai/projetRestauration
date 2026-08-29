/**
 * Routes admin sécurisées
 * Gestion plats, menu, commandes et paramètres
 * Optimisé avec transactions Prisma et résolution N+1
 */

import express from 'express';
import { existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import prisma from '../database/prisma.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { isValidDate } from '../utils/validation.js';
import { generateWhatsAppClientLink } from '../utils/whatsapp.js';
import { notifyClientsAsync, notifyClientsNewDish } from '../services/notificationService.js';
import { serializeDish } from '../utils/serializers.js';
import { canTransitionOrderStatus } from '../utils/orderStatus.js';

const router = express.Router();

// Toutes les routes admin nécessitent l'authentification admin
router.use(authenticateAdmin);

// ============ GESTION DES PLATS ============

/**
 * POST /api/admin/dishes
 * Créer un nouveau plat
 */
router.post('/dishes', upload.single('image'), async (req, res) => {
  try {
    const { name, description, priceCents, category, sendNotification, options } = req.body;
    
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
    
    let parsedOptions = [];
    try {
      parsedOptions = options ? JSON.parse(options) : [];
    } catch {
      return res.status(400).json({ error: 'Les options du plat sont invalides' });
    }
    const dish = await prisma.dish.create({
      data: {
        name: name.trim(),
        description: description ? description.trim() : null,
        priceCents: price,
        category: category ? category.trim() : null,
        imagePath,
        isAvailable: true,
        options: {
          create: parsedOptions
            .filter((option) => option.name?.trim())
            .map((option) => ({ name: option.name.trim(), priceCents: Number(option.priceCents) || 0 }))
        }
      },
      include: { options: true }
    });
    
    // Envoyer les notifications si demandé (traitement asynchrone)
    if (sendNotification === 'true' || sendNotification === true) {
      console.log('📢 Envoi des notifications pour le nouveau plat:', dish.name);
      notifyClientsAsync(dish, { sendEmail: true, sendWhatsApp: true });
    }
    
    res.status(201).json({
      message: 'Plat créé avec succès',
      dish: serializeDish(dish),
      notificationSent: sendNotification === 'true' || sendNotification === true
    });
  } catch (error) {
    console.error('Erreur lors de la création du plat:', error);
    res.status(500).json({ error: 'Erreur lors de la création du plat' });
  }
});

/**
 * PATCH /api/admin/dishes/:id
 * Modifier un plat
 */
router.patch('/dishes/:id', upload.single('image'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, priceCents, category, isAvailable, options } = req.body;
    
    // Vérifier que le plat existe
    const dish = await prisma.dish.findUnique({ where: { id } });
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    const updateData = {};
    
    if (name !== undefined) {
      updateData.name = name.trim();
    }
    
    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }
    
    if (priceCents !== undefined) {
      const price = parseInt(priceCents);
      if (isNaN(price) || price < 0) {
        return res.status(400).json({ error: 'Prix invalide' });
      }
      updateData.priceCents = price;
    }
    
    if (category !== undefined) {
      updateData.category = category ? category.trim() : null;
    }
    
    // Gestion stricte du booléen
    if (isAvailable !== undefined) {
      const availableVal = (
        isAvailable === '1' || 
        isAvailable === 1 || 
        isAvailable === true || 
        isAvailable === 'true'
      );
      updateData.isAvailable = availableVal;
    }
    
    if (req.file) {
      updateData.imagePath = `/uploads/${req.file.filename}`;
    }
    
    if (Object.keys(updateData).length === 0 && options === undefined) {
      return res.status(400).json({ error: 'Aucune modification fournie' });
    }
    
    const updatedDish = await prisma.$transaction(async (tx) => {
      if (options !== undefined) {
        let parsedOptions;
        try {
          parsedOptions = JSON.parse(options);
        } catch {
          return res.status(400).json({ error: 'Les options du plat sont invalides' });
        }
        await tx.dishOption.deleteMany({ where: { dishId: id } });
        const validOptions = parsedOptions.filter((option) => option.name?.trim());
        if (validOptions.length) {
          await tx.dishOption.createMany({
            data: validOptions.map((option) => ({
              dishId: id,
              name: option.name.trim(),
              priceCents: Number(option.priceCents) || 0
            }))
          });
        }
      }
      return tx.dish.update({ where: { id }, data: updateData, include: { options: true } });
    });
    
    res.json({
      message: 'Plat modifié avec succès',
      dish: serializeDish(updatedDish)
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
router.delete('/dishes/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    
    const dish = await prisma.dish.findUnique({ where: { id } });
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    // Suppression en cascade grâce aux relations Prisma
    await prisma.dish.delete({ where: { id } });
    if (dish.imagePath?.startsWith('/uploads/')) {
      const imageFile = join(process.cwd(), 'uploads', dish.imagePath.slice('/uploads/'.length));
      if (existsSync(imageFile)) unlinkSync(imageFile);
    }
    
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
    const id = Number(req.params.id);
    
    // Récupérer le plat
    const dish = await prisma.dish.findUnique({ where: { id } });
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
router.post('/dishes/:id/options', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, priceCents } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Nom de l\'option requis' });
    }
    
    const dish = await prisma.dish.findUnique({ where: { id } });
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    const price = parseInt(priceCents) || 0;
    if (price < 0) {
      return res.status(400).json({ error: 'Prix invalide' });
    }
    
    const option = await prisma.dishOption.create({
      data: {
        dishId: id,
        name: name.trim(),
        priceCents: price
      }
    });
    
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
router.delete('/dish-options/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    
    await prisma.dishOption.delete({ where: { id } });
    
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
router.get('/menu-planning', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const whereClause = {};
    
    if (startDate && endDate) {
      whereClause.AND = [
        { date: { gte: startDate } },
        { date: { lte: endDate } }
      ];
    } else if (startDate) {
      whereClause.date = { gte: startDate };
    }
    
    const planning = await prisma.menuPlanning.findMany({
      where: whereClause,
      include: {
        dish: {
          select: {
            id: true,
            name: true,
            priceCents: true,
            imagePath: true
          }
        }
      },
      orderBy: [{ date: 'asc' }, { dish: { name: 'asc' } }]
    });
    
    // Reformatter pour compatibilité avec le format attendu
    const formatted = planning.map(p => ({
      id: p.id,
      date: p.date,
      dish_id: p.dish.id,
      name: p.dish.name,
      price_cents: p.dish.priceCents,
      image_path: p.dish.imagePath
    }));
    
    res.json(formatted);
  } catch (error) {
    console.error('Erreur lors de la récupération du planning:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du planning' });
  }
});

/**
 * POST /api/admin/menu-planning
 * Programmer un plat pour une date
 */
router.post('/menu-planning', async (req, res) => {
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
    const dish = await prisma.dish.findUnique({ where: { id: dishId } });
    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }
    
    // Vérifier si déjà programmé
    const existing = await prisma.menuPlanning.findFirst({
      where: {
        dishId,
        date
      }
    });
    if (existing) {
      return res.status(409).json({ error: 'Ce plat est déjà programmé pour cette date' });
    }
    
    const menuPlanning = await prisma.menuPlanning.create({
      data: {
        dishId,
        date
      }
    });
    
    res.status(201).json({
      message: 'Plat programmé avec succès',
      id: menuPlanning.id
    });
  } catch (error) {
    console.error('Erreur lors de la programmation:', error);
    
    // Gérer les violations de contrainte UNIQUE
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Ce plat est déjà programmé pour cette date' });
    }
    
    res.status(500).json({ error: 'Erreur lors de la programmation du menu' });
  }
});

/**
 * DELETE /api/admin/menu-planning/:id
 * Retirer un plat du planning
 */
router.delete('/menu-planning/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    
    await prisma.menuPlanning.delete({ where: { id } });
    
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
router.get('/orders', async (req, res) => {
  try {
    const { status } = req.query;
    
    const whereClause = {};
    if (status) {
      whereClause.status = status.toUpperCase();
    }
    
    const orders = await prisma.order.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            phone: true
          }
        },
        items: {
          include: {
            dish: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    // Formatter la réponse
    const formatted = orders.map(order => ({
      id: order.id,
      total_cents: order.totalCents,
      status: order.status.toLowerCase(),
      delivery_address: order.deliveryAddress,
      notes: order.notes,
      created_at: order.createdAt,
      first_name: order.user.firstName,
      last_name: order.user.lastName,
      phone: order.user.phone,
      whatsappLink: generateWhatsAppClientLink(order.user.phone),
      items: order.items.map(item => ({
        quantity: item.quantity,
        unit_price_cents: item.unitPriceCents,
        options: item.options ? JSON.parse(item.options) : [],
        dish_name: item.dish.name
      }))
    }));
    
    res.json(formatted);
  } catch (error) {
    console.error('Erreur lors de la récupération des commandes:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des commandes' });
  }
});

/**
 * PATCH /api/admin/orders/:id/status
 * Modifier le statut d'une commande
 */
router.patch('/orders/:id/status', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
    
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Statut invalide', 
        validStatuses 
      });
    }
    
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ error: 'Commande non trouvée' });
    }
    
    const nextStatus = status.toUpperCase();
    if (!canTransitionOrderStatus(order.status, nextStatus)) {
      return res.status(409).json({ error: 'Transition de statut non autorisée' });
    }

    await prisma.order.update({
      where: { id },
      data: { status: nextStatus }
    });
    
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
const editableSettingKeys = new Set([
  'shop_name', 'shop_phone', 'shop_address', 'shop_description',
  'opening_time', 'closing_time', 'is_open_override', 'currency',
  'whatsapp_number', 'min_order_cents', 'delivery_fee_cents',
  'prep_time_estimate', 'success_message', 'delivery_enabled',
  'pickup_enabled', 'delivery_radius'
]);

router.get('/settings', async (req, res) => {
  const rows = await prisma.setting.findMany({
    where: { key: { in: [...editableSettingKeys] } }
  });
  res.json(Object.fromEntries(rows.map((row) => [row.key, row.value])));
});

router.patch('/settings', async (req, res) => {
  try {
    const settings = req.body;
    
    if (!settings || Object.keys(settings).length === 0) {
      return res.status(400).json({ error: 'Aucun paramètre fourni' });
    }
    
    // Transaction Prisma pour garantir l'atomicité
    await prisma.$transaction(async (tx) => {
      for (const [key, value] of Object.entries(settings)) {
        if (!editableSettingKeys.has(key)) continue;
        // Validation basique
        if (!['string', 'number', 'boolean'].includes(typeof value)) {
          throw new Error(`Valeur invalide pour ${key}`);
        }
        
        // Upsert (créer ou mettre à jour)
        await tx.setting.upsert({
          where: { key },
          update: { value: String(value), updatedAt: new Date() },
          create: { key, value: String(value), updatedAt: new Date() }
        });
      }
    });
    
    res.json({ message: 'Paramètres mis à jour avec succès' });
  } catch (error) {
    console.error('Erreur lors de la mise à jour des paramètres:', error);
    res.status(500).json({ error: error.message || 'Erreur lors de la mise à jour des paramètres' });
  }
});

export default router;
