/**
 * Routes publiques pour les plats
 * Avec Prisma ORM - Type-safe et optimisé
 */

import express from 'express';
import prisma from '../database/prisma.js';

const router = express.Router();

/**
 * GET /api/dishes
 * Récupérer tous les plats disponibles avec leurs options
 */
router.get('/', async (req, res) => {
  try {
    const dishes = await prisma.dish.findMany({
      where: { isAvailable: true },
      include: {
        options: {
          select: {
            id: true,
            name: true,
            priceCents: true
          }
        }
      },
      orderBy: [
        { category: 'asc' },
        { name: 'asc' }
      ]
    });

    // Formater la réponse
    const formattedDishes = dishes.map(dish => ({
      id: dish.id,
      name: dish.name,
      description: dish.description,
      priceCents: dish.priceCents,
      imagePath: dish.imagePath,
      category: dish.category,
      isAvailable: dish.isAvailable,
      options: dish.options.map(opt => ({
        id: opt.id,
        name: opt.name,
        priceCents: opt.priceCents
      }))
    }));

    res.json(formattedDishes);
  } catch (error) {
    console.error('Erreur lors de la récupération des plats:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des plats' });
  }
});

/**
 * GET /api/dishes/:id
 * Récupérer un plat par ID avec ses options
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const dish = await prisma.dish.findUnique({
      where: { id: parseInt(id) },
      include: {
        options: {
          select: {
            id: true,
            name: true,
            priceCents: true
          }
        }
      }
    });

    if (!dish) {
      return res.status(404).json({ error: 'Plat non trouvé' });
    }

    // Formater la réponse
    const formattedDish = {
      id: dish.id,
      name: dish.name,
      description: dish.description,
      priceCents: dish.priceCents,
      imagePath: dish.imagePath,
      category: dish.category,
      isAvailable: dish.isAvailable,
      options: dish.options.map(opt => ({
        id: opt.id,
        name: opt.name,
        priceCents: opt.priceCents
      }))
    };

    res.json(formattedDish);
  } catch (error) {
    console.error('Erreur lors de la récupération du plat:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du plat' });
  }
});

export default router;
