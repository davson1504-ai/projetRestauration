import express from 'express';
import prisma from '../database/prisma.js';

const router = express.Router();

export const publicSettingKeys = [
  'shop_name', 'shop_phone', 'shop_address', 'shop_description',
  'opening_time', 'closing_time', 'is_open_override', 'currency',
  'whatsapp_number', 'min_order_cents', 'delivery_fee_cents',
  'prep_time_estimate', 'delivery_enabled', 'pickup_enabled', 'delivery_radius'
];

// Récupérer tous les paramètres publics de la boutique
router.get('/', async (req, res) => {
  try {
    const settingsRows = await prisma.setting.findMany({
      where: { key: { in: publicSettingKeys } }
    });
    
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
    
    if (!publicSettingKeys.includes(key)) {
      return res.status(404).json({ error: 'ParamÃ¨tre non trouvÃ©' });
    }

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
