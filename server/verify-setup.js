/**
 * Script de vérification de la configuration
 * Vérifie que toutes les fonctionnalités admin sont correctement installées
 * 
 * Usage: node verify-setup.js
 */

import db from './database/db.js';
import { existsSync, mkdirSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🔍 Vérification de la configuration Darna Délices\n');
console.log('='.repeat(50));

let errors = 0;
let warnings = 0;

// ========== 1. VÉRIFICATION DATABASE ==========
console.log('\n📊 Base de données :');

try {
  // Vérifier que la connexion fonctionne
  const test = db.prepare('SELECT 1').get();
  console.log('   ✅ Connexion SQLite fonctionnelle');
  
  // Vérifier les tables
  const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name NOT LIKE 'sqlite_%'
    ORDER BY name
  `).all();
  
  const expectedTables = ['users', 'dishes', 'dish_options', 'menu_planning', 'orders', 'order_items', 'settings'];
  const existingTables = tables.map(t => t.name);
  
  expectedTables.forEach(table => {
    if (existingTables.includes(table)) {
      console.log(`   ✅ Table ${table} existe`);
    } else {
      console.log(`   ❌ Table ${table} manquante`);
      errors++;
    }
  });
  
  // Vérifier les paramètres critiques
  const settings = db.prepare('SELECT key, value FROM settings').all();
  const settingsMap = {};
  settings.forEach(s => settingsMap[s.key] = s.value);
  
  const requiredSettings = [
    'shop_name',
    'opening_time',
    'closing_time',
    'is_open_override',
    'currency',
    'whatsapp_number',
    'min_order_cents'
  ];
  
  console.log('\n⚙️  Paramètres (settings) :');
  requiredSettings.forEach(key => {
    if (key in settingsMap) {
      console.log(`   ✅ ${key}: "${settingsMap[key]}"`);
    } else {
      console.log(`   ⚠️  ${key}: manquant (peut être ajouté via admin)`);
      warnings++;
    }
  });
  
} catch (error) {
  console.log(`   ❌ Erreur base de données: ${error.message}`);
  errors++;
}

// ========== 2. VÉRIFICATION DOSSIER UPLOADS ==========
console.log('\n📁 Dossier uploads :');

const uploadsDir = join(__dirname, 'uploads');
try {
  if (existsSync(uploadsDir)) {
    console.log(`   ✅ Dossier ${uploadsDir} existe`);
    
    const files = readdirSync(uploadsDir);
    console.log(`   ℹ️  ${files.length} fichier(s) présent(s)`);
    
    if (files.length > 0) {
      const imageFiles = files.filter(f => /\.(jpg|jpeg|png|webp|gif)$/i.test(f));
      console.log(`   ℹ️  ${imageFiles.length} image(s) de plats`);
    }
  } else {
    console.log(`   ⚠️  Dossier uploads/ n'existe pas, création...`);
    mkdirSync(uploadsDir, { recursive: true });
    console.log(`   ✅ Dossier créé`);
  }
} catch (error) {
  console.log(`   ❌ Erreur dossier uploads: ${error.message}`);
  errors++;
}

// ========== 3. VÉRIFICATION MODULES ==========
console.log('\n📦 Modules Node.js :');

const requiredModules = [
  'express',
  'better-sqlite3',
  'multer',
  'bcrypt',
  'jsonwebtoken',
  'cors',
  'helmet',
  'express-rate-limit',
  'dotenv'
];

try {
  const packageJson = await import('./package.json', { assert: { type: 'json' } });
  const dependencies = packageJson.default.dependencies;
  
  requiredModules.forEach(module => {
    if (module in dependencies) {
      console.log(`   ✅ ${module} (${dependencies[module]})`);
    } else {
      console.log(`   ❌ ${module} manquant`);
      errors++;
    }
  });
} catch (error) {
  console.log(`   ⚠️  Impossible de lire package.json: ${error.message}`);
  warnings++;
}

// ========== 4. VÉRIFICATION ROUTES ==========
console.log('\n🛣️  Fichiers routes :');

const routeFiles = [
  'routes/auth.js',
  'routes/dishes.js',
  'routes/menu.js',
  'routes/orders.js',
  'routes/admin.js',
  'routes/settings.js'
];

routeFiles.forEach(file => {
  const filePath = join(__dirname, file);
  if (existsSync(filePath)) {
    console.log(`   ✅ ${file}`);
  } else {
    console.log(`   ❌ ${file} manquant`);
    errors++;
  }
});

// ========== 5. VÉRIFICATION MIDDLEWARE ==========
console.log('\n🔧 Middleware :');

const middlewareFiles = [
  'middleware/auth.js',
  'middleware/upload.js'
];

middlewareFiles.forEach(file => {
  const filePath = join(__dirname, file);
  if (existsSync(filePath)) {
    console.log(`   ✅ ${file}`);
  } else {
    console.log(`   ❌ ${file} manquant`);
    errors++;
  }
});

// ========== 6. VÉRIFICATION DONNÉES DE TEST ==========
console.log('\n👤 Données de test :');

try {
  const adminUser = db.prepare("SELECT * FROM users WHERE role = 'admin' LIMIT 1").get();
  if (adminUser) {
    console.log(`   ✅ Compte admin existe: ${adminUser.phone}`);
  } else {
    console.log(`   ⚠️  Aucun compte admin trouvé`);
    console.log(`      Exécutez: npm run init-db`);
    warnings++;
  }
  
  const dishCount = db.prepare('SELECT COUNT(*) as count FROM dishes').get();
  console.log(`   ℹ️  ${dishCount.count} plat(s) dans la base`);
  
  if (dishCount.count === 0) {
    console.log(`   ⚠️  Base de données vide`);
    console.log(`      Exécutez: npm run init-db`);
    warnings++;
  }
} catch (error) {
  console.log(`   ❌ Erreur vérification données: ${error.message}`);
  errors++;
}

// ========== 7. VÉRIFICATION ENVIRONNEMENT ==========
console.log('\n🌍 Variables d\'environnement :');

try {
  if (existsSync(join(__dirname, '.env'))) {
    console.log('   ✅ Fichier .env existe');
    
    // Charger dotenv
    const dotenv = await import('dotenv');
    dotenv.config();
    
    if (process.env.JWT_SECRET) {
      console.log('   ✅ JWT_SECRET défini');
    } else {
      console.log('   ⚠️  JWT_SECRET non défini dans .env');
      warnings++;
    }
    
    if (process.env.PORT) {
      console.log(`   ✅ PORT: ${process.env.PORT}`);
    } else {
      console.log('   ℹ️  PORT non défini (3000 par défaut)');
    }
  } else {
    console.log('   ⚠️  Fichier .env manquant');
    console.log('      Copiez .env.example vers .env');
    warnings++;
  }
} catch (error) {
  console.log(`   ⚠️  Erreur lecture .env: ${error.message}`);
  warnings++;
}

// ========== RÉSUMÉ ==========
console.log('\n' + '='.repeat(50));
console.log('📊 RÉSUMÉ\n');

if (errors === 0 && warnings === 0) {
  console.log('✨ Tout est en ordre ! Le serveur est prêt à démarrer.\n');
  console.log('Pour démarrer :');
  console.log('   npm run dev\n');
} else {
  if (errors > 0) {
    console.log(`❌ ${errors} erreur(s) critique(s) détectée(s)`);
  }
  if (warnings > 0) {
    console.log(`⚠️  ${warnings} avertissement(s)`);
  }
  console.log('\nActions recommandées :');
  console.log('   1. npm install');
  console.log('   2. Copier .env.example vers .env');
  console.log('   3. npm run init-db');
  console.log('   4. node migrate-settings.js (si base existante)');
  console.log('   5. node verify-setup.js (re-vérifier)\n');
}

console.log('📖 Documentation complète :');
console.log('   • TEST_ADMIN_FEATURES.md (guide de test)');
console.log('   • FONCTIONNALITES_ADMIN.md (documentation technique)');
console.log('');

process.exit(errors > 0 ? 1 : 0);
