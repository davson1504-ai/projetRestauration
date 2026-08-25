// Utilitaires pour la gestion des prix en centimes

// Convertir un montant en DH vers centimes
export function dhToCents(dh) {
  return Math.round(dh * 100);
}

// Convertir des centimes vers DH
export function centsToDh(cents) {
  return cents / 100;
}

// Formater un montant en centimes pour l'affichage
export function formatPrice(cents) {
  const dh = centsToDh(cents);
  return `${dh.toFixed(2)} DH`;
}

// Calculer le total d'une commande
export function calculateOrderTotal(items) {
  return items.reduce((total, item) => {
    const itemTotal = item.unit_price_cents * item.quantity;
    return total + itemTotal;
  }, 0);
}
