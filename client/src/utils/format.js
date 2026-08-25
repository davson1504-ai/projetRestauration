// Formater un prix en centimes vers la devise configurée
export function formatPrice(cents, currency = 'DH') {
  if (typeof cents !== 'number') return `0.00 ${currency}`;
  const amount = cents / 100;
  return `${amount.toFixed(2)} ${currency}`;
}

// Formater une date
export function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-MA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// Formater une date et heure
export function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('fr-MA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Formater un numéro de téléphone marocain
export function formatPhone(phone) {
  if (!phone) return '';
  // +212XXXXXXXXX -> +212 X XX XX XX XX
  if (phone.startsWith('+212') && phone.length === 13) {
    return `+212 ${phone.slice(4, 5)} ${phone.slice(5, 7)} ${phone.slice(7, 9)} ${phone.slice(9, 11)} ${phone.slice(11, 13)}`;
  }
  return phone;
}

// Traduction des statuts de commande
export function translateOrderStatus(status) {
  const translations = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    preparing: 'En préparation',
    ready: 'Prête',
    delivered: 'Livrée',
    cancelled: 'Annulée'
  };
  return translations[status] || status;
}

// Couleur du badge de statut
export function getStatusColor(status) {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-purple-100 text-purple-800',
    ready: 'bg-green-100 text-green-800',
    delivered: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}
