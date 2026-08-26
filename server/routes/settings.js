import express from 'express';
import prisma from '../database/prisma.js';

const router = express.Router();

// Récupérer tous les paramètres publics de la boutique
router.get('/', async (req, res) => {
  try {
    const settingsRows = await prisma.setting.findMany();
    
    // Convertir en objet
    const settings = {};
    settingsRows.forEach(row => {
      settings[row.key] = row.value;
    });
    
    res.json(settings);
  } catch (error) {
    console.error('Erreur lors de la récupération des paramètres:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des paramètres' });
  }
});

// Récupérer un paramètre spécifique
router.get('/:key', async (req, res) => {
  try {
    const { key } = req.params;
    
    const setting = await prisma.setting.findUnique({
      where: { key }
    });
    
    if (!setting) {
      return res.status(404).json({ error: 'Paramètre non trouvé' });
    }
    
    res.json({ key, value: setting.value });
  } catch (error) {
    console.error('Erreur lors de la récupération du paramètre:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du paramètre' });
  }
});

export default router;
