/**
 * Serveur Express principal de Darna Délices
 * Gère l'API REST, la sécurité, et le service des fichiers statiques
 * Base de données : PostgreSQL avec Prisma ORM
 */

import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import prisma from './database/prisma.js';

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

if (!process.env.DATABASE_URL) {
  console.error('❌ ERREUR FATALE : DATABASE_URL non défini !');
  console.error('   Définissez DATABASE_URL dans le fichier .env');
  process.exit(1);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// ============ MIDDLEWARES DE SÉCURITÉ ============

// Helmet pour sécuriser les en-têtes HTTP
app.use(helmet({
  contentSecurityPolicy: IS_PRODUCTION ? undefined : false,
  crossOriginEmbedderPolicy: false
}));

// Rate limiting sur les routes d'authentification
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => !IS_PRODUCTION,
});

// Rate limiting général
const generalLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 100,
  message: { error: 'Trop de requêtes. Veuillez ralentir.' },
  skip: () => IS_PRODUCTION === false,
});

// ============ MIDDLEWARES EXPRESS ============

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/api/', generalLimiter);
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// ============ ROUTES API ============

import authRoutes from './routes/auth.js';
import dishRoutes from './routes/dishes.js';
import menuRoutes from './routes/menu.js';
import orderRoutes from './routes/orders.js';
import settingsRoutes from './routes/settings.js';
import adminRoutes from './routes/admin.js';

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/dishes', dishRoutes);
app.use('/api/menu-of-the-day', menuRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// Route de santé
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ 
      status: 'ok', 
      message: 'Darna Délices API is running',
      environment: process.env.NODE_ENV || 'development',
      database: 'PostgreSQL',
      timestamp: new Date().toISOString()
    });
  } catch {
    res.status(503).json({ 
      status: 'error', 
      message: 'Database connection failed',
      timestamp: new Date().toISOString()
    });
  }
});

// ============ PRODUCTION : SERVIR LE FRONTEND ============

if (IS_PRODUCTION) {
  const frontendPath = join(__dirname, '../client/dist');
  if (existsSync(frontendPath)) {
    app.use(express.static(frontendPath));
    app.get('*', (_req, res) => {
      res.sendFile(join(frontendPath, 'index.html'));
    });
    console.log('📦 Frontend servi depuis:', frontendPath);
  }
}

// ============ GESTION GLOBALE DES ERREURS ============

app.use((err, _req, res, _next) => {
  console.error('❌ Erreur serveur:', err);
  const message = IS_PRODUCTION ? 'Une erreur interne est survenue' : err.message;
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ 
    error: message,
    ...(IS_PRODUCTION ? {} : { stack: err.stack })
  });
});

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
  console.log(`📊 Base de données : PostgreSQL (Prisma ORM)`);
  console.log(`🌍 Environnement : ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 Sécurité : Helmet + Rate Limiting activés`);
  console.log('═══════════════════════════════════════════');
  console.log('');
});

// ============ FERMETURE PROPRE ============

const shutdown = async (signal) => {
  console.log(`\n⚠️  Signal ${signal} reçu. Fermeture propre...`);
  server.close(() => {
    console.log('🔌 Serveur HTTP fermé');
  });
  try {
    await prisma.$disconnect();
    console.log('🗄️  Connexion PostgreSQL fermée');
  } catch (err) {
    console.error('Erreur lors de la fermeture de la BD:', err);
  }
  console.log('👋 Arrêt complet');
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (err) => {
  console.error('💥 Exception non capturée:', err);
  shutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, _promise) => {
  console.error('💥 Promesse rejetée non gérée:', reason);
  shutdown('unhandledRejection');
});

export default app;
