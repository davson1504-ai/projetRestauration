/**
 * Module d'envoi de notifications WhatsApp via Twilio
 * Envoie des messages formatés aux clients pour les nouveaux plats
 */

import dotenv from 'dotenv';

dotenv.config();

// Import dynamique de Twilio (optionnel si non configuré)
let twilioClient = null;

/**
 * Initialise le client Twilio
 */
function getTwilioClient() {
  if (twilioClient) return twilioClient;

  // Vérifier que les variables d'environnement sont définies
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    console.warn('⚠️  Configuration Twilio incomplète. Les messages WhatsApp ne seront pas envoyés.');
    return null;
  }

  try {
    // Import dynamique pour éviter les erreurs si twilio n'est pas installé
    const twilio = require('twilio');
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    return twilioClient;
  } catch (error) {
    console.warn('⚠️  Twilio non installé ou erreur de configuration:', error.message);
    return null;
  }
}

/**
 * Formate un numéro de téléphone au format international
 * @param {string} phone - Numéro de téléphone
 * @returns {string} Numéro formaté (ex: +212600000001)
 */
function formatPhoneNumber(phone) {
  // Enlever les espaces et caractères spéciaux
  let cleaned = phone.replace(/[^\d+]/g, '');
  
  // Ajouter + si manquant
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }
  
  return cleaned;
}

/**
 * Génère le message WhatsApp pour la notification d'un nouveau plat
 * @param {Object} dish - Les détails du plat
 * @param {Object} settings - Paramètres de la boutique
 * @returns {string} Message formaté avec emojis
 */
function generateDishWhatsAppMessage(dish, settings = {}) {
  const shopName = settings.shop_name || 'Darna Délices';
  const currency = settings.currency || 'DH';
  const price = (dish.price_cents / 100).toFixed(2);
  
  const menuUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/menu-du-jour`;

  let message = `🍽️ *Nouveau plat chez ${shopName} !*\n\n`;
  
  message += `✨ *${dish.name}*\n`;
  
  if (dish.category) {
    message += `📂 ${dish.category}\n`;
  }
  
  if (dish.description) {
    message += `\n${dish.description}\n`;
  }
  
  message += `\n💰 *Prix : ${price} ${currency}*\n\n`;
  
  message += `🛒 Commandez dès maintenant :\n`;
  message += `${menuUrl}\n\n`;
  
  message += `🏡 Fait maison avec amour !`;

  return message;
}

/**
 * Envoie un message WhatsApp de notification pour un nouveau plat
 * @param {string} to - Numéro WhatsApp du destinataire (format international)
 * @param {Object} dish - Détails du plat
 * @param {Object} settings - Paramètres de la boutique
 * @returns {Promise<Object>} Résultat de l'envoi
 */
export async function sendNewDishWhatsApp(to, dish, settings = {}) {
  const client = getTwilioClient();
  
  if (!client) {
    return {
      success: false,
      error: 'Twilio non configuré',
      to: to
    };
  }

  const whatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER;
  
  if (!whatsappNumber) {
    return {
      success: false,
      error: 'Numéro WhatsApp Twilio non configuré',
      to: to
    };
  }

  const message = generateDishWhatsAppMessage(dish, settings);
  const formattedTo = formatPhoneNumber(to);

  try {
    // Format WhatsApp pour Twilio : whatsapp:+1234567890
    const twilioMessage = await client.messages.create({
      body: message,
      from: `whatsapp:${whatsappNumber}`,
      to: `whatsapp:${formattedTo}`
    });

    return {
      success: true,
      sid: twilioMessage.sid,
      status: twilioMessage.status,
      to: formattedTo
    };
  } catch (error) {
    console.error(`❌ Erreur envoi WhatsApp à ${formattedTo}:`, error.message);
    
    // Détails de l'erreur Twilio
    let errorMessage = error.message;
    if (error.code) {
      errorMessage = `[${error.code}] ${error.message}`;
    }
    
    return {
      success: false,
      error: errorMessage,
      to: formattedTo
    };
  }
}

/**
 * Vérifie la configuration Twilio
 * @returns {boolean}
 */
export function verifyTwilioConfig() {
  const client = getTwilioClient();
  
  if (!client) {
    return false;
  }

  if (!process.env.TWILIO_WHATSAPP_NUMBER) {
    console.error('❌ TWILIO_WHATSAPP_NUMBER non configuré');
    return false;
  }

  console.log('✅ Configuration Twilio valide');
  return true;
}

/**
 * Envoie un message WhatsApp de test
 * @param {string} to - Numéro de test
 * @returns {Promise<Object>}
 */
export async function sendTestWhatsApp(to) {
  const testDish = {
    name: 'Couscous Royal (Test)',
    description: 'Ceci est un message de test',
    price_cents: 6500,
    category: 'Test'
  };

  return sendNewDishWhatsApp(to, testDish);
}

export default {
  sendNewDishWhatsApp,
  verifyTwilioConfig,
  sendTestWhatsApp
};
