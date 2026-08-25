/**
 * Script de migration pour ajouter les nouveaux paramètres
 * is_open_override et currency aux bases de données existantes
 * 
 * Usage: node migrate-settings.js
 */

import db from './database/db.js';

console.log('🔄 Migration des paramètres de settings...\n');

try {
  // Vérifier si is_open_override existe déjà
  const hasOverride = db.prepare("SELECT COUNT(*) as count FROM settings WHERE key = 'is_open_override'").get();
  
  if (hasOverride.count === 0) {
    console.log('➕ Ajout du paramètre is_open_override...');
    db.prepare("INSERT INTO settings (key, value) VALUES ('is_open_override', '')").run();
    console.log('   ✅ is_open_override ajouté (valeur par défaut: vide = automatique)');
  } else {
    console.log('   ℹ️  is_open_override existe déjà');
  }

  // Vérifier si currency existe déjà
  const hasCurrency = db.prepare("SELECT COUNT(*) as count FROM settings WHERE key = 'currency'").get();
  
  if (hasCurrency.count === 0) {
    console.log('➕ Ajout du paramètre currency...');
    db.prepare("INSERT INTO settings (key, value) VALUES ('currency', 'DH')").run();
    console.log('   ✅ currency ajouté (valeur par défaut: DH)');
  } else {
    console.log('   ℹ️  currency existe déjà');
  }

  console.log('\n✨ Migration terminée avec succès !');
  console.log('\n📋 Paramètres actuels dans la base :');
  
  const allSettings = db.prepare('SELECT key, value FROM settings ORDER BY key').all();
  allSettings.forEach(setting => {
    console.log(`   • ${setting.key}: ${setting.value || '(vide)'}`);
  });

} catch (error) {
  console.error('❌ Erreur lors de la migration:', error);
  process.exit(1);
}

// Ne pas fermer la connexion car elle est gérée par le module db
console.log('\n✅ Script terminé.');
