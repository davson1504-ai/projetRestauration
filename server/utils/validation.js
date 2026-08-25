// Validation du format de téléphone marocain
export function isValidMoroccanPhone(phone) {
  // Format: +212XXXXXXXXX (9 chiffres après +212)
  const regex = /^\+212[5-7]\d{8}$/;
  return regex.test(phone);
}

// Validation du mot de passe (min 8 caractères, au moins 1 majuscule, 1 chiffre)
export function isValidPassword(password) {
  if (password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  return true;
}

// Validation d'un montant en centimes
export function isValidAmount(cents) {
  return Number.isInteger(cents) && cents >= 0;
}

// Validation d'une date au format YYYY-MM-DD
export function isValidDate(dateString) {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
}
