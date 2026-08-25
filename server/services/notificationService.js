/**
 * Service de notifications centralisé
 * Gestion de l'envoi par lots (batch) des emails et WhatsApp
 * avec logging et gestion d'erreurs robuste
 */

import db from '../database/db.js';
import { sendNewDishEmail } from '../utils/mailer.js';
import { sendNewDishWhatsApp } from '../utils/whatsappNotifier.js';

// Configuration du traitement par lots
const BATCH_SIZE = 10; // Nombre de notifications à envoyer par lot
const BATCH_DELAY = 1000; // Délai entre chaque lot (ms)

/**
 * Récupère la liste des clients à notifier
 * (tous les clients inscrits avec email ou téléphone valides)
 * @returns {Array} Liste des clients
 */
function getClientsToNotify() {
  try {
    // Récupérer tous les clients (non admin) avec email ou téléphone
    const clients = db.prepare(`
      SELECT DISTINCT 
        id, 
        first_name, 
        last_name, 
        phone,
        CASE 
          WHEN phone LIKE '%@%' THEN phone 
          ELSE NULL 
        END as email
      FROM users 
      WHERE role = 'client'
        AND (phone IS NOT NULL OR phone LIKE '%@%')
      ORDER BY created_at DESC
    `).all();

    return clients;
  } catch (error) {
    console.error('❌ Erreur récupération clients:', error);
    return [];
  }
}

/**
 * Récupère les paramètres de la boutique
 * @returns {Object} Paramètres
 */
function getShopSettings() {
  try {
    const settingsRows = db.prepare('SELECT key, value FROM settings').all();
    const settings = {};
    settingsRows.forEach(row => {
      settings[row.key] = row.value;
    });
    return settings;
  } catch (error) {
    console.error('❌ Erreur récupération settings:', error);
    return {};
  }
}

/**
 * Attendre un délai
 * @param {number} ms - Délai en millisecondes
 * @returns {Promise}
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Envoie les notifications par email pour un lot de clients
 * @param {Array} clientsBatch - Lot de clients
 * @param {Object} dish - Détails du plat
 * @param {Object} settings - Paramètres de la boutique
 * @returns {Promise<Object>} Résultats d'envoi
 */
async function sendEmailBatch(clientsBatch, dish, settings) {
  const results = {
    success: 0,
    failed: 0,
    errors: []
  };

  const promises = clientsBatch.map(async (client) => {
    // Vérifier si le client a un email
    const email = client.email || (client.phone && client.phone.includes('@') ? client.phone : null);
    
    if (!email) {
      return null;
    }

    try {
      const result = await sendNewDishEmail(email, dish, settings);
      
      if (result.success) {
        results.success++;
        console.log(`  ✅ Email envoyé à ${client.first_name} ${client.last_name} (${email})`);
      } else {
        results.failed++;
        results.errors.push({
          client: `${client.first_name} ${client.last_name}`,
          email: email,
          error: result.error
        });
        console.error(`  ❌ Email échoué pour ${email}: ${result.error}`);
      }
      
      return result;
    } catch (error) {
      results.failed++;
      results.errors.push({
        client: `${client.first_name} ${client.last_name}`,
        email: email,
        error: error.message
      });
      console.error(`  ❌ Erreur email pour ${email}:`, error.message);
      return null;
    }
  });

  await Promise.allSettled(promises);
  return results;
}

/**
 * Envoie les notifications WhatsApp pour un lot de clients
 * @param {Array} clientsBatch - Lot de clients
 * @param {Object} dish - Détails du plat
 * @param {Object} settings - Paramètres de la boutique
 * @returns {Promise<Object>} Résultats d'envoi
 */
async function sendWhatsAppBatch(clientsBatch, dish, settings) {
  const results = {
    success: 0,
    failed: 0,
    errors: []
  };

  const promises = clientsBatch.map(async (client) => {
    // Vérifier si le client a un numéro de téléphone valide (commence par +)
    if (!client.phone || !client.phone.startsWith('+') || client.phone.includes('@')) {
      return null;
    }

    try {
      const result = await sendNewDishWhatsApp(client.phone, dish, settings);
      
      if (result.success) {
        results.success++;
        console.log(`  ✅ WhatsApp envoyé à ${client.first_name} ${client.last_name} (${client.phone})`);
      } else {
        results.failed++;
        results.errors.push({
          client: `${client.first_name} ${client.last_name}`,
          phone: client.phone,
          error: result.error
        });
        console.error(`  ❌ WhatsApp échoué pour ${client.phone}: ${result.error}`);
      }
      
      return result;
    } catch (error) {
      results.failed++;
      results.errors.push({
        client: `${client.first_name} ${client.last_name}`,
        phone: client.phone,
        error: error.message
      });
      console.error(`  ❌ Erreur WhatsApp pour ${client.phone}:`, error.message);
      return null;
    }
  });

  await Promise.allSettled(promises);
  return results;
}

/**
 * Envoie les notifications pour un nouveau plat à tous les clients
 * (traitement asynchrone en arrière-plan)
 * @param {Object} dish - Détails du plat
 * @param {Object} options - Options d'envoi
 * @param {boolean} options.sendEmail - Envoyer par email
 * @param {boolean} options.sendWhatsApp - Envoyer par WhatsApp
 * @returns {Promise<Object>} Résultat global
 */
export async function notifyClientsNewDish(dish, options = { sendEmail: true, sendWhatsApp: true }) {
  console.log('\n📢 Début de l\'envoi des notifications pour:', dish.name);
  console.log(`   Options: Email=${options.sendEmail}, WhatsApp=${options.sendWhatsApp}`);
  
  const startTime = Date.now();
  
  // Récupérer les clients et settings
  const clients = getClientsToNotify();
  const settings = getShopSettings();
  
  console.log(`   📋 ${clients.length} client(s) à notifier`);
  
  if (clients.length === 0) {
    console.log('   ℹ️  Aucun client à notifier');
    return {
      totalClients: 0,
      email: { success: 0, failed: 0, errors: [] },
      whatsapp: { success: 0, failed: 0, errors: [] },
      duration: 0
    };
  }

  // Résultats globaux
  const globalResults = {
    totalClients: clients.length,
    email: { success: 0, failed: 0, errors: [] },
    whatsapp: { success: 0, failed: 0, errors: [] },
    duration: 0
  };

  try {
    // Découper en lots
    const batches = [];
    for (let i = 0; i < clients.length; i += BATCH_SIZE) {
      batches.push(clients.slice(i, i + BATCH_SIZE));
    }

    console.log(`   📦 ${batches.length} lot(s) de ${BATCH_SIZE} clients max`);

    // Traiter chaque lot
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      console.log(`\n   🔄 Traitement du lot ${i + 1}/${batches.length} (${batch.length} clients)...`);

      // Envoyer les emails si demandé
      if (options.sendEmail) {
        console.log('      📧 Envoi des emails...');
        const emailResults = await sendEmailBatch(batch, dish, settings);
        globalResults.email.success += emailResults.success;
        globalResults.email.failed += emailResults.failed;
        globalResults.email.errors.push(...emailResults.errors);
      }

      // Envoyer les WhatsApp si demandé
      if (options.sendWhatsApp) {
        console.log('      📱 Envoi des WhatsApp...');
        const whatsappResults = await sendWhatsAppBatch(batch, dish, settings);
        globalResults.whatsapp.success += whatsappResults.success;
        globalResults.whatsapp.failed += whatsappResults.failed;
        globalResults.whatsapp.errors.push(...whatsappResults.errors);
      }

      // Attendre avant le prochain lot (sauf pour le dernier)
      if (i < batches.length - 1) {
        console.log(`      ⏳ Attente de ${BATCH_DELAY}ms avant le prochain lot...`);
        await delay(BATCH_DELAY);
      }
    }

    const duration = Date.now() - startTime;
    globalResults.duration = duration;

    // Log final
    console.log('\n✨ Envoi des notifications terminé !');
    console.log(`   📧 Emails: ${globalResults.email.success} succès, ${globalResults.email.failed} échecs`);
    console.log(`   📱 WhatsApp: ${globalResults.whatsapp.success} succès, ${globalResults.whatsapp.failed} échecs`);
    console.log(`   ⏱️  Durée: ${(duration / 1000).toFixed(2)}s`);

    // Afficher les erreurs s'il y en a
    if (globalResults.email.errors.length > 0) {
      console.log(`\n   ⚠️  Erreurs emails (${globalResults.email.errors.length}):`);
      globalResults.email.errors.slice(0, 5).forEach(err => {
        console.log(`      • ${err.client} (${err.email}): ${err.error}`);
      });
      if (globalResults.email.errors.length > 5) {
        console.log(`      ... et ${globalResults.email.errors.length - 5} autre(s)`);
      }
    }

    if (globalResults.whatsapp.errors.length > 0) {
      console.log(`\n   ⚠️  Erreurs WhatsApp (${globalResults.whatsapp.errors.length}):`);
      globalResults.whatsapp.errors.slice(0, 5).forEach(err => {
        console.log(`      • ${err.client} (${err.phone}): ${err.error}`);
      });
      if (globalResults.whatsapp.errors.length > 5) {
        console.log(`      ... et ${globalResults.whatsapp.errors.length - 5} autre(s)`);
      }
    }

  } catch (error) {
    console.error('\n❌ Erreur globale lors de l\'envoi des notifications:', error);
    throw error;
  }

  return globalResults;
}

/**
 * Envoie les notifications de manière asynchrone (non-bloquante)
 * @param {Object} dish - Détails du plat
 * @param {Object} options - Options d'envoi
 * @returns {void}
 */
export function notifyClientsAsync(dish, options = { sendEmail: true, sendWhatsApp: true }) {
  // Lancer l'envoi en arrière-plan sans bloquer
  setImmediate(() => {
    notifyClientsNewDish(dish, options)
      .catch(error => {
        console.error('❌ Erreur lors de l\'envoi asynchrone des notifications:', error);
      });
  });
  
  console.log('🚀 Envoi des notifications lancé en arrière-plan');
}

export default {
  notifyClientsNewDish,
  notifyClientsAsync,
  getClientsToNotify
};
