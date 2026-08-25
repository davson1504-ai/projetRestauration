/**
 * Serveur Express principal de Darna Délices
 * Gère l'API REST, la sécurité, et le service des fichiers statiques
 */

import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

// Charger les variables d'environnement
dotenv.config();

// Vérifications de sécurité critiques
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.error('❌ ERREUR FATALE : JWT_SECRET non défini en production !');
  console.error('   Définissez la variable JWT_SECRET dans le fichier .env');
  process.exit(1);
}

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your-secret-key-change-in-production') {
  console.warn('⚠️  ATTENTION : JWT_SECRET par défaut détecté. Changez-le en production !');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Initialiser la base de données si elle n'existe pas
const dbPath = join(__dirname, 'database', 'darna.db');
if (!existsSync(dbPath)) {
  console.log('📦 Base de données non trouvée. Initialisation...');
  await import('./init-db.js');
}

// Import de la connexion DB (après initialisation éventuelle)
import db from './database/db.js';

// ============ MIDDLEWARES DE SÉCURITÉ ============

// Helmet pour sécuriser les en-têtes HTTP
app.use(helmet({
  contentSecurityPolicy: IS_PRODUCTION ? undefined : false, // Désactiver CSP en dev
  crossOriginEmbedderPolicy: false // Pour compatibilité uploads
}));

// Rate limiting sur les routes d'authentification
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 requêtes max par IP
  message: { error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiting général (plus permissif)
const generalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // 100 requêtes max par IP
  message: { error: 'Trop de requêtes. Veuillez ralentir.' },
  skip: (req) => IS_PRODUCTION === false, // Pas de limite en dev
});

// ============ MIDDLEWARES EXPRESS ============

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

// Parsing JSON et URL-encoded
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting général
app.use('/api/', generalLimiter);

// Servir les fichiers uploadés
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// ============ ROUTES API ============

import authRoutes from './routes/auth.js';
import dishRoutes from './routes/dishes.js';
import menuRoutes from './routes/menu.js';
import orderRoutes from './routes/orders.js';
import settingsRoutes from './routes/settings.js';
import adminRoutes from './routes/admin.js';

// Appliquer rate limiting strict sur auth
app.use('/api/auth', authLimiter, authRoutes);

// Routes publiques
app.use('/api/dishes', dishRoutes);
app.use('/api/menu-of-the-day', menuRoutes);
app.use('/api/settings', settingsRoutes);

// Routes authentifiées
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Route de santé
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Darna Délices API is running',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// ============ PRODUCTION : SERVIR LE FRONTEND ============

if (IS_PRODUCTION) {
  const frontendPath = join(__dirname, '../client/dist');
  
  if (existsSync(frontendPath)) {
    // Servir les fichiers statiques du build
    app.use(express.static(frontendPath));
    
    // Toutes les autres routes renvoient index.html (SPA)
    app.get('*', (req, res) => {
      res.sendFile(join(frontendPath, 'index.html'));
    });
    
    console.log('📦 Frontend servi depuis:', frontendPath);
  } else {
    console.warn('⚠️  Frontend build non trouvé. Exécutez "npm run build" dans le dossier client.');
  }
}

// ============ GESTION GLOBALE DES ERREURS ============

// Middleware de gestion d'erreurs
app.use((err, req, res, next) => {
  // Log de l'erreur (en production, utiliser un logger comme Winston)
  console.error('❌ Erreur serveur:', err);
  
  // Ne pas exposer les détails de l'erreur en production
  const message = IS_PRODUCTION 
    ? 'Une erreur interne est survenue' 
    : err.message;
  
  const statusCode = err.statusCode || 500;
  
  res.status(statusCode).json({ 
    error: message,
    ...(IS_PRODUCTION ? {} : { stack: err.stack })
  });
});

// 404 - Route non trouvée (API seulement)
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Route API non trouvée' });
});

// ============ DÉMARRAGE DU SERVEUR ============

const server = app.listen(PORT, () => {
  console.log('');
  console.log('🏡 ═══════════════════════════════════════════');
  console.log('   Darna Délices API Server');
  console.log('═══════════════════════════════════════════');
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📊 Base de données : ${dbPath}`);
  console.log(`🌍 Environnement : ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 Sécurité : Helmet + Rate Limiting activés`);
  if (!IS_PRODUCTION) {
    console.log(`🔗 API docs : http://localhost:${PORT}/api/health`);
  }
  console.log('═══════════════════════════════════════════');
  console.log('');
});

// ============ FERMETURE PROPRE ============

const shutdown = (signal) => {
  console.log(`\n⚠️  Signal ${signal} reçu. Fermeture propre...`);
  
  server.close(() => {
    console.log('🔌 Serveur HTTP fermé');
    
    try {
      db.close();
      console.log('🗄️  Connexion base de données fermée');
    } catch (err) {
      console.error('Erreur lors de la fermeture de la DB:', err);
    }
    
    console.log('👋 Arrêt complet');
    process.exit(0);
  });
  
  // Force l'arrêt après 10 secondes
  setTimeout(() => {
    console.error('⏱️  Arrêt forcé après timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Gestion des erreurs non capturées
process.on('uncaughtException', (err) => {
  console.error('💥 Exception non capturée:', err);
  shutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Promesse rejetée non gérée:', reason);
  shutdown('unhandledRejection');
});

export default app;
