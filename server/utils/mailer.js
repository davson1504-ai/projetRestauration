/**
 * Module d'envoi d'emails avec Nodemailer
 * Gestion des templates HTML pour notifications de nouveaux plats
 */

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Configuration du transporteur SMTP
let transporter = null;

/**
 * Initialise le transporteur Nodemailer
 */
function getTransporter() {
  if (transporter) return transporter;

  // Vérifier que les variables d'environnement sont définies
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️  Configuration SMTP incomplète. Les emails ne seront pas envoyés.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_PORT === '465', // true pour le port 465, false pour les autres
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      // Use Nodemailer's secure TLS defaults; do not bypass certificate validation.
    }
  });

  return transporter;
}

/**
 * Génère le template HTML pour la notification d'un nouveau plat
 * @param {Object} dish - Les détails du plat
 * @param {string} dish.name - Nom du plat
 * @param {string} dish.description - Description du plat
 * @param {number} dish.price_cents - Prix en centimes
 * @param {string} dish.image_path - Chemin de l'image
 * @param {string} dish.category - Catégorie du plat
 * @param {Object} settings - Paramètres de la boutique
 * @returns {string} HTML du template
 */
function generateDishEmailTemplate(dish, settings = {}) {
  const shopName = settings.shop_name || 'Darna Délices';
  const currency = settings.currency || 'DH';
  const price = (dish.priceCents / 100).toFixed(2);
  
  // URL complète de l'image (à adapter selon votre config)
  const imageUrl = dish.imagePath
    ? `${process.env.BASE_URL || 'http://localhost:3000'}${dish.imagePath}`
    : `${process.env.BASE_URL || 'http://localhost:3000'}/uploads/placeholder.jpg`;

  const menuUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/menu-du-jour`;

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nouveau plat chez ${shopName}</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f1de;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f4f1de;">
    <tr>
      <td style="padding: 40px 20px;">
        <!-- Container principal -->
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #e07a5f 0%, #d4a574 100%); padding: 30px 20px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">
                🍽️ ${shopName}
              </h1>
              <p style="margin: 10px 0 0 0; color: #f4f1de; font-size: 16px;">
                Nouveau plat disponible !
              </p>
            </td>
          </tr>

          <!-- Image du plat -->
          <tr>
            <td style="padding: 0;">
              <img src="${imageUrl}" alt="${dish.name}" style="width: 100%; height: 300px; object-fit: cover; display: block;" />
            </td>
          </tr>

          <!-- Contenu -->
          <tr>
            <td style="padding: 30px 20px;">
              <!-- Badge catégorie -->
              ${dish.category ? `
              <div style="text-align: center; margin-bottom: 15px;">
                <span style="background-color: #81b29a; color: #ffffff; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: bold;">
                  ${dish.category}
                </span>
              </div>
              ` : ''}

              <!-- Nom du plat -->
              <h2 style="margin: 0 0 15px 0; color: #3d405b; font-size: 24px; text-align: center;">
                ${dish.name}
              </h2>

              <!-- Description -->
              <p style="margin: 0 0 20px 0; color: #666; font-size: 16px; line-height: 1.6; text-align: center;">
                ${dish.description || 'Découvrez ce délicieux plat préparé avec amour !'}
              </p>

              <!-- Prix -->
              <div style="text-align: center; margin: 25px 0;">
                <span style="background-color: #f4f1de; color: #e07a5f; padding: 12px 24px; border-radius: 8px; font-size: 28px; font-weight: bold;">
                  ${price} ${currency}
                </span>
              </div>

              <!-- Bouton CTA -->
              <div style="text-align: center; margin: 30px 0 20px 0;">
                <a href="${menuUrl}" style="background: linear-gradient(135deg, #e07a5f 0%, #d4a574 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block; box-shadow: 0 4px 6px rgba(224, 122, 95, 0.3);">
                  🛒 Commander maintenant
                </a>
              </div>

              <!-- Message -->
              <p style="margin: 20px 0 0 0; color: #999; font-size: 14px; text-align: center; line-height: 1.5;">
                Ne manquez pas cette nouveauté ! Passez votre commande dès maintenant et régalez-vous avec nos plats faits maison. 🏠
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f4f1de; padding: 20px; text-align: center;">
              <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">
                ${shopName}
              </p>
              <p style="margin: 0; color: #999; font-size: 12px;">
                ${settings.shop_address || 'Casablanca, Maroc'}
                ${settings.shop_phone ? ` • ${settings.shop_phone}` : ''}
              </p>
              <p style="margin: 10px 0 0 0; color: #999; font-size: 11px;">
                Vous recevez cet email car vous êtes client chez ${shopName}.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Envoie un email de notification pour un nouveau plat
 * @param {string} to - Adresse email du destinataire
 * @param {Object} dish - Détails du plat
 * @param {Object} settings - Paramètres de la boutique
 * @returns {Promise<Object>} Résultat de l'envoi
 */
export async function sendNewDishEmail(to, dish, settings = {}) {
  const transporter = getTransporter();
  
  if (!transporter) {
    return {
      success: false,
      error: 'SMTP non configuré'
    };
  }

  const shopName = settings.shop_name || 'Darna Délices';
  const html = generateDishEmailTemplate(dish, settings);

  try {
    const info = await transporter.sendMail({
      from: `"${shopName}" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
      to: to,
      subject: `🍽️ Nouveau plat : ${dish.name} - ${shopName}`,
      html: html,
      // Version texte alternative
      text: `Nouveau plat chez ${shopName} !\n\n${dish.name}\n${dish.description || ''}\nPrix : ${(dish.priceCents / 100).toFixed(2)} ${settings.currency || 'DH'}\n\nCommandez maintenant !`
    });

    return {
      success: true,
      messageId: info.messageId,
      to: to
    };
  } catch (error) {
    console.error(`❌ Erreur envoi email à ${to}:`, error.message);
    return {
      success: false,
      error: error.message,
      to: to
    };
  }
}

/**
 * Vérifie la configuration SMTP
 * @returns {Promise<boolean>}
 */
export async function verifySMTPConfig() {
  const transporter = getTransporter();
  
  if (!transporter) {
    return false;
  }

  try {
    await transporter.verify();
    console.log('✅ Configuration SMTP valide');
    return true;
  } catch (error) {
    console.error('❌ Configuration SMTP invalide:', error.message);
    return false;
  }
}

export default {
  sendNewDishEmail,
  verifySMTPConfig
};
