/**
 * Utilitaires pour la gestion des images
 */

/**
 * Génère l'URL complète d'une image de plat
 * @param {string} imagePath - Chemin relatif de l'image depuis la DB
 * @returns {string} URL complète de l'image
 */
export function getDishImageUrl(imagePath) {
  if (!imagePath) {
    return getPlaceholderImageUrl();
  }

  // Si l'image commence par /uploads, c'est une image uploadée
  if (imagePath.startsWith('/uploads/')) {
    // En développement, pointer vers le serveur backend
    // En production, les images seront servies par le même domaine
    const apiUrl = import.meta.env.VITE_API_URL || '';
    return `${apiUrl}${imagePath}`;
  }

  // Sinon, retourner le chemin tel quel (images publiques)
  return imagePath;
}

/**
 * Génère un placeholder SVG pour les images manquantes
 * @param {string} text - Texte à afficher dans le placeholder
 * @returns {string} Data URI du SVG
 */
export function getPlaceholderImageUrl(text = '🍽️') {
  return `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect fill="%23F4F1DE" width="400" height="300"/%3E%3Ctext fill="%23E07A5F" font-family="Arial" font-size="48" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3E${text}%3C/text%3E%3C/svg%3E`;
}

/**
 * Vérifie si une URL d'image est valide
 * @param {string} url - URL à vérifier
 * @returns {Promise<boolean>}
 */
export async function isImageUrlValid(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}
