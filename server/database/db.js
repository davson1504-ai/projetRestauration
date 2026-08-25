/**
 * Singleton de connexion à la base de données SQLite
 * Gère l'initialisation, le mode WAL et la création automatique du schéma
 */

import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Chemin de la base de données
const DB_DIR = __dirname;
const DB_PATH = join(DB_DIR, 'darna.db');

// Créer le dossier database s'il n'existe pas
if (!existsSync(DB_DIR)) {
  mkdirSync(DB_DIR, { recursive: true });
  console.log('📁 Dossier database créé');
}

// Initialiser la connexion SQLite
const db = new Database(DB_PATH);

// Activer le mode WAL pour de meilleures performances concurrentes
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON'); // Activer les clés étrangères

console.log(`🗄️  Base de données connectée : ${DB_PATH}`);
console.log(`📊 Mode WAL activé`);

// Exporter l'instance unique
export default db;
