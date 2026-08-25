import { verifyToken } from '../utils/jwt.js';
import db from '../database/db.js';

// Middleware pour vérifier l'authentification
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant ou invalide' });
  }
  
  const token = authHeader.substring(7);
  const payload = verifyToken(token);
  
  if (!payload) {
    return res.status(401).json({ error: 'Token expiré ou invalide' });
  }
  
  // Récupérer l'utilisateur depuis la base de données
  const user = db.prepare('SELECT id, phone, first_name, last_name, role FROM users WHERE id = ?').get(payload.userId);
  
  if (!user) {
    return res.status(401).json({ error: 'Utilisateur non trouvé' });
  }
  
  // Ajouter l'utilisateur à la requête
  req.user = user;
  next();
}

// Middleware pour vérifier le rôle admin
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Accès réservé aux administrateurs' });
  }
  next();
}

// Middleware combiné : authentification + admin
export function authenticateAdmin(req, res, next) {
  authenticate(req, res, (err) => {
    if (err) return next(err);
    requireAdmin(req, res, next);
  });
}
