/**
 * Utilitaire pour calculer le statut d'ouverture du restaurant
 * basé sur les horaires et l'override manuel
 */

/**
 * Vérifie si le restaurant est ouvert maintenant
 * @param {Object} settings - Les paramètres de la boutique
 * @param {string} settings.opening_time - Heure d'ouverture (format HH:MM)
 * @param {string} settings.closing_time - Heure de fermeture (format HH:MM)
 * @param {string} settings.is_open_override - Override manuel ('open', 'closed', ou '')
 * @returns {Object} { isOpen: boolean, reason: string }
 */
export function isRestaurantOpen(settings) {
  if (!settings) {
    return { isOpen: false, reason: 'Paramètres non disponibles' };
  }

  // Vérifier l'override manuel
  if (settings.is_open_override === 'open') {
    return { isOpen: true, reason: 'Ouverture forcée manuellement' };
  }
  
  if (settings.is_open_override === 'closed') {
    return { isOpen: false, reason: 'Fermeture forcée manuellement' };
  }

  // Calcul automatique basé sur les horaires
  const { opening_time, closing_time } = settings;
  
  if (!opening_time || !closing_time) {
    return { isOpen: true, reason: 'Horaires non configurés (ouvert par défaut)' };
  }

  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  // Cas normal : ouverture avant fermeture (ex: 09:00 - 21:00)
  if (opening_time <= closing_time) {
    const isOpen = currentTime >= opening_time && currentTime <= closing_time;
    return {
      isOpen,
      reason: isOpen 
        ? `Ouvert de ${opening_time} à ${closing_time}`
        : `Fermé (horaires : ${opening_time} - ${closing_time})`
    };
  }
  
  // Cas spécial : service de nuit (ex: 22:00 - 02:00)
  const isOpen = currentTime >= opening_time || currentTime <= closing_time;
  return {
    isOpen,
    reason: isOpen 
      ? `Ouvert de ${opening_time} à ${closing_time}`
      : `Fermé (horaires : ${opening_time} - ${closing_time})`
  };
}

/**
 * Formate les horaires pour l'affichage
 * @param {string} opening_time - Heure d'ouverture
 * @param {string} closing_time - Heure de fermeture
 * @returns {string} Horaires formatés
 */
export function formatOpeningHours(opening_time, closing_time) {
  if (!opening_time || !closing_time) {
    return 'Horaires non configurés';
  }
  return `${opening_time} - ${closing_time}`;
}
