import db from './database/db.js';
import bcrypt from 'bcrypt';

console.log('🗄️  Initialisation de la base de données...');

// Création des tables
db.exec(`
  -- Table des utilisateurs
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    address TEXT,
    role TEXT CHECK(role IN ('client', 'admin')) DEFAULT 'client',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Index pour la recherche par téléphone
  CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

  -- Table des plats
  CREATE TABLE IF NOT EXISTS dishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price_cents INTEGER NOT NULL,
    image_path TEXT,
    category TEXT,
    is_available INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Table des options de plats (ex: épicé, portion double)
  CREATE TABLE IF NOT EXISTS dish_options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dish_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    price_cents INTEGER DEFAULT 0,
    FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE
  );

  -- Index pour les options par plat
  CREATE INDEX IF NOT EXISTS idx_dish_options_dish_id ON dish_options(dish_id);

  -- Table du menu du jour (planning)
  CREATE TABLE IF NOT EXISTS menu_planning (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dish_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE,
    UNIQUE(dish_id, date)
  );

  -- Index pour la recherche par date
  CREATE INDEX IF NOT EXISTS idx_menu_planning_date ON menu_planning(date);

  -- Table des commandes
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total_cents INTEGER NOT NULL,
    status TEXT CHECK(status IN ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled')) DEFAULT 'pending',
    delivery_address TEXT NOT NULL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- Index pour les commandes par utilisateur et statut
  CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

  -- Table des items de commande
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    dish_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price_cents INTEGER NOT NULL,
    options TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (dish_id) REFERENCES dishes(id)
  );

  -- Index pour les items par commande
  CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

  -- Table des paramètres de la boutique
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log('✅ Tables créées avec succès');

// Vérifier si des données existent déjà
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();

if (userCount.count === 0) {
  console.log('📦 Insertion des données de démonstration...');

  // Hash des mots de passe
  const adminPasswordHash = bcrypt.hashSync('Admin123!', 10);
  const clientPasswordHash = bcrypt.hashSync('Client123!', 10);

  // Insertion des utilisateurs de test
  db.prepare(`
    INSERT INTO users (phone, password_hash, first_name, last_name, address, role)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run('+212600000001', adminPasswordHash, 'Admin', 'Darna', 'Casablanca', 'admin');

  db.prepare(`
    INSERT INTO users (phone, password_hash, first_name, last_name, address, role)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run('+212600000002', clientPasswordHash, 'Fatima', 'Zahra', '123 Rue Mohammed V, Rabat', 'client');

  console.log('👥 Utilisateurs de test créés');

  // Insertion des plats marocains typiques
  const dishes = [
    {
      name: 'Couscous Royal',
      description: 'Couscous traditionnel aux sept légumes avec viande d\'agneau, poulet et merguez',
      price_cents: 6500,
      category: 'Plats principaux',
      image_path: '/uploads/couscous-royal.jpg'
    },
    {
      name: 'Tajine aux Pruneaux',
      description: 'Tajine d\'agneau mijoté aux pruneaux, amandes et miel',
      price_cents: 5500,
      category: 'Plats principaux',
      image_path: '/uploads/tajine-pruneaux.jpg'
    },
    {
      name: 'Pastilla au Poulet',
      description: 'Feuilleté traditionnel au poulet, amandes, œufs et cannelle',
      price_cents: 4500,
      category: 'Entrées',
      image_path: '/uploads/pastilla.jpg'
    },
    {
      name: 'Harira Marocaine',
      description: 'Soupe traditionnelle aux lentilles, pois chiches et viande',
      price_cents: 2000,
      category: 'Soupes',
      image_path: '/uploads/harira.jpg'
    },
    {
      name: 'Zaalouk',
      description: 'Salade d\'aubergines marinées aux tomates et épices',
      price_cents: 1500,
      category: 'Entrées',
      image_path: '/uploads/zaalouk.jpg'
    },
    {
      name: 'Cornes de Gazelle',
      description: 'Pâtisserie traditionnelle aux amandes et fleur d\'oranger (4 pièces)',
      price_cents: 3000,
      category: 'Desserts',
      image_path: '/uploads/cornes-gazelle.jpg'
    }
  ];

  const insertDish = db.prepare(`
    INSERT INTO dishes (name, description, price_cents, category, image_path, is_available)
    VALUES (?, ?, ?, ?, ?, 1)
  `);

  dishes.forEach(dish => {
    insertDish.run(dish.name, dish.description, dish.price_cents, dish.category, dish.image_path);
  });

  console.log('🍽️  6 plats marocains ajoutés');

  // Ajouter des options pour certains plats
  const dishIds = db.prepare('SELECT id, name FROM dishes').all();
  const couscousId = dishIds.find(d => d.name === 'Couscous Royal')?.id;
  const tajineId = dishIds.find(d => d.name === 'Tajine aux Pruneaux')?.id;
  const hariraId = dishIds.find(d => d.name === 'Harira Marocaine')?.id;

  if (couscousId) {
    db.prepare('INSERT INTO dish_options (dish_id, name, price_cents) VALUES (?, ?, ?)').run(couscousId, 'Portion supplémentaire de viande', 2000);
    db.prepare('INSERT INTO dish_options (dish_id, name, price_cents) VALUES (?, ?, ?)').run(couscousId, 'Sans merguez (végétarien)', 0);
  }

  if (tajineId) {
    db.prepare('INSERT INTO dish_options (dish_id, name, price_cents) VALUES (?, ?, ?)').run(tajineId, 'Extra épicé', 0);
    db.prepare('INSERT INTO dish_options (dish_id, name, price_cents) VALUES (?, ?, ?)').run(tajineId, 'Portion double', 3000);
  }

  if (hariraId) {
    db.prepare('INSERT INTO dish_options (dish_id, name, price_cents) VALUES (?, ?, ?)').run(hariraId, 'Grande portion', 500);
  }

  console.log('🔧 Options de plats ajoutées');

  // Ajouter le menu du jour (aujourd'hui)
  const today = new Date().toISOString().split('T')[0];
  
  if (couscousId) {
    db.prepare('INSERT INTO menu_planning (dish_id, date) VALUES (?, ?)').run(couscousId, today);
  }
  if (hariraId) {
    db.prepare('INSERT INTO menu_planning (dish_id, date) VALUES (?, ?)').run(hariraId, today);
  }
  if (tajineId) {
    db.prepare('INSERT INTO menu_planning (dish_id, date) VALUES (?, ?)').run(tajineId, today);
  }

  console.log('📅 Menu du jour programmé');

  // Paramètres de la boutique
  const settings = [
    { key: 'shop_name', value: 'Darna Délices' },
    { key: 'shop_description', value: 'Plats faits maison marocains authentiques' },
    { key: 'shop_phone', value: '+212600000001' },
    { key: 'shop_address', value: 'Casablanca, Maroc' },
    { key: 'whatsapp_number', value: '+212600000001' },
    { key: 'opening_time', value: '09:00' },
    { key: 'closing_time', value: '21:00' },
    { key: 'is_open_override', value: '' },
    { key: 'currency', value: 'DH' },
    { key: 'delivery_info', value: 'Livraison disponible dans un rayon de 5 km' },
    { key: 'min_order_cents', value: '5000' }
  ];

  const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
  settings.forEach(setting => {
    insertSetting.run(setting.key, setting.value);
  });

  console.log('⚙️  Paramètres de la boutique configurés');
}

console.log('✨ Base de données initialisée avec succès !');
console.log('');
console.log('🔑 Comptes de test :');
console.log('   Admin   : +212600000001 / Admin123!');
console.log('   Client  : +212600000002 / Client123!');
console.log('');

// NE PAS fermer la connexion ici car elle est réutilisée ailleurs
// db.close();

export default db;
