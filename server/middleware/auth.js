import { verifyToken } from '../utils/jwt.js';
import prisma from '../database/prisma.js';

// Middleware pour vérifier l'authentification
export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant ou invalide' });
  }
  
  const token = authHeader.substring(7);
  const payload = verifyToken(token);
  
  if (!payload) {
    return res.status(401).json({ error: 'Token expiré ou invalide' });
  }
  
  try {
    // Récupérer l'utilisateur depuis PostgreSQL via Prisma
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, phone: true, firstName: true, lastName: true, address: true, role: true }
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Utilisateur non trouvé' });
    }
    
    // Ajouter l'utilisateur à la requête
    req.user = user;
    next();
  } catch (error) {
    console.error('Erreur authentification:', error);
    res.status(500).json({ error: 'Erreur lors de la vérification de l\'authentification' });
  }
}

// Middleware pour vérifier le rôle admin
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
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
