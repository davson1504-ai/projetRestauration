// Génère un lien WhatsApp avec un message pré-rempli pour une commande
export function generateWhatsAppOrderLink(order, user, shopPhone) {
  const { items, total_cents, delivery_address } = order;
  const totalDH = (total_cents / 100).toFixed(2);
  
  // Construction du message (limité en longueur pour les liens wa.me)
  let message = `🏡 *Nouvelle commande Darna Délices*\n\n`;
  message += `👤 *Client:* ${user.first_name} ${user.last_name}\n`;
  message += `📱 *Téléphone:* ${user.phone}\n`;
  message += `📍 *Adresse:* ${delivery_address}\n\n`;
  message += `🍽️ *Commande:*\n`;
  
  items.forEach(item => {
    message += `• ${item.dish_name} x${item.quantity}`;
    if (item.options && item.options.length > 0) {
      message += ` (${item.options.join(', ')})`;
    }
    message += `\n`;
  });
  
  message += `\n💰 *Total: ${totalDH} DH*`;
  
  if (order.notes) {
    message += `\n\n📝 *Notes:* ${order.notes}`;
  }
  
  // Encoder le message pour l'URL
  const encodedMessage = encodeURIComponent(message);
  
  // Formater le numéro WhatsApp (enlever le +)
  const phoneNumber = shopPhone.replace('+', '');
  
  return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
}

// Génère un lien WhatsApp pour contacter un client
export function generateWhatsAppClientLink(clientPhone, message = '') {
  const phoneNumber = clientPhone.replace('+', '');
  const encodedMessage = message ? encodeURIComponent(message) : '';
  
  return `https://wa.me/${phoneNumber}${encodedMessage ? `?text=${encodedMessage}` : ''}`;
}
