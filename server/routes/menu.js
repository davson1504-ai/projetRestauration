/**
 * Routes publiques pour le menu du jour
 * Optimisé avec Prisma include pour éviter les requêtes N+1
 */

import express from 'express';
import prisma from '../database/prisma.js';
import { serializeDish } from '../utils/serializers.js';

const router = express.Router();

/**
 * GET /api/menu-of-the-day
 * Récupérer le menu du jour (aujourd'hui)
 */
router.get('/', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Récupérer les plats du menu du jour avec Prisma
    const menuPlannings = await prisma.menuPlanning.findMany({
      where: {
        date: today
      },
      select: {
        dish: {
          where: { isAvailable: true },
          select: {
            id: true,
            name: true,
            description: true,
            priceCents: true,
            imagePath: true,
            category: true,
            options: {
              select: {
                id: true,
                name: true,
                priceCents: true
              }
            }
          }
        }
      }
    });
    
    // Extraire les plats uniques et les formatter
    const dishesMap = new Map();
    menuPlannings.forEach(mp => {
      if (mp.dish && !dishesMap.has(mp.dish.id)) {
        dishesMap.set(mp.dish.id, mp.dish);
      }
    });
    
    const dishes = Array.from(dishesMap.values())
      .sort((a, b) => {
        if (a.category !== b.category) {
          return a.category.localeCompare(b.category);
        }
        return a.name.localeCompare(b.name);
      })
      .map(serializeDish);
    
    res.json({
      date: today,
      dishes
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
router.get('/:date', async (req, res) => {
  try {
    const { date } = req.params;
    
    // Validation basique du format de date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: 'Format de date invalide (attendu: YYYY-MM-DD)' });
    }
    
    // Récupérer les plats du menu pour la date spécifiée
    const menuPlannings = await prisma.menuPlanning.findMany({
      where: {
        date
      },
      select: {
        dish: {
          where: { isAvailable: true },
          select: {
            id: true,
            name: true,
            description: true,
            priceCents: true,
            imagePath: true,
            category: true,
            options: {
              select: {
                id: true,
                name: true,
                priceCents: true
              }
            }
          }
        }
      }
    });
    
    // Extraire les plats uniques et les formatter
    const dishesMap = new Map();
    menuPlannings.forEach(mp => {
      if (mp.dish && !dishesMap.has(mp.dish.id)) {
        dishesMap.set(mp.dish.id, mp.dish);
      }
    });
    
    const dishes = Array.from(dishesMap.values())
      .sort((a, b) => {
        if (a.category !== b.category) {
          return a.category.localeCompare(b.category);
        }
        return a.name.localeCompare(b.name);
      })
      .map(serializeDish);
    
    res.json({
      date,
      dishes
    });
  } catch (error) {
    console.error('Erreur lors de la récupération du menu:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du menu' });
  }
});

export default router;
