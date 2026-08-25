# 🎯 Fonctionnalités Admin - Darna Délices

Documentation complète des fonctionnalités d'administration ajoutées pour gérer dynamiquement la carte, les images et les paramètres du restaurant.

---

## 📑 Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Gestion des Plats avec Images](#1-gestion-des-plats-avec-images)
3. [Gestion des Horaires & Paramètres](#2-gestion-des-horaires--paramètres)
4. [Badge Ouvert/Fermé Dynamique](#3-badge-ouvertfermé-dynamique)
5. [Architecture Technique](#architecture-technique)
6. [Installation & Migration](#installation--migration)

---

## Vue d'ensemble

Ces nouvelles fonctionnalités permettent à l'administrateur de :
- ✅ **Uploader des images** de plats avec prévisualisation en temps réel
- ✅ **Gérer les horaires** d'ouverture/fermeture du restaurant
- ✅ **Forcer le statut** ouvert/fermé manuellement
- ✅ **Configurer la devise** (DH, FCFA, €, $)
- ✅ **Afficher le statut** en temps réel sur le site client

---

## 1. Gestion des Plats avec Images

### 🎨 Fonctionnalités

#### Upload d'Images
- **Formats supportés** : JPG, JPEG, PNG, WebP, GIF
- **Taille maximale** : 5 MB
- **Prévisualisation** : Affichage instantané avant envoi
- **Stockage** : Fichiers sauvegardés dans `server/uploads/`
- **Nommage** : Automatique avec timestamp (`dish-1234567890-123456789.jpg`)

#### Interface Admin (`/admin/plats`)

**Créer un plat** :
```
➕ Ajouter un plat → Modal avec formulaire
├── Nom (requis)
├── Description
├── Prix en centimes (requis) → Conversion automatique affichée
├── Catégorie (dropdown) : Entrées, Soupes, Plats principaux, etc.
└── Image (upload) → Prévisualisation immédiate
```

**Modifier un plat** :
- Cliquer sur ✏️ Modifier
- L'image existante s'affiche en prévisualisation
- Possibilité de changer l'image ou de garder l'existante

**Activer/Désactiver** :
- Toggle rapide "👁️ Masquer" / "✅ Activer"
- Les plats désactivés ont un badge "Indisponible"

**Supprimer** :
- Icône 🗑️ avec confirmation
- Suppression en cascade (options + planning)

### 🔧 Implémentation Technique

#### Backend (`server/routes/admin.js`)
```javascript
// POST /api/admin/dishes
router.post('/dishes', upload.single('image'), (req, res) => {
  // FormData parsing
  const { name, description, priceCents, category } = req.body;
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
  
  // Insertion en DB avec chemin relatif
  db.prepare('INSERT INTO dishes ... VALUES (?, ?, ?, ?, ?)')
    .run(name, description, priceCents, category, imagePath);
});
```

#### Frontend (`client/src/pages/admin/Dishes.jsx`)
```javascript
// Prévisualisation avec FileReader API
const handleChange = (e) => {
  if (e.target.name === 'image') {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  }
};
```

#### Utilitaire Images (`client/src/utils/images.js`)
```javascript
export function getDishImageUrl(imagePath) {
  if (!imagePath) return getPlaceholderImageUrl();
  if (imagePath.startsWith('/uploads/')) {
    return `${apiUrl}${imagePath}`;
  }
  return imagePath;
}
```

---

## 2. Gestion des Horaires & Paramètres

### ⚙️ Fonctionnalités

#### Horaires d'Ouverture
- **Champs** : Heure d'ouverture, Heure de fermeture
- **Format** : Input HTML `type="time"` (HH:MM)
- **Stockage** : Table `settings` clés `opening_time`, `closing_time`

#### Override Manuel du Statut
Permet de forcer le statut indépendamment des horaires :

| Mode | Valeur DB | Comportement |
|------|-----------|--------------|
| ⚙️ **Automatique** | `''` (vide) | Calcul basé sur l'heure actuelle et les horaires |
| ✅ **Forcer Ouvert** | `'open'` | Toujours affiché comme ouvert |
| ❌ **Forcer Fermé** | `'closed'` | Toujours affiché comme fermé |

**Cas d'usage** :
- Fermeture exceptionnelle (vacances, jour férié)
- Ouverture exceptionnelle (événement spécial)
- Test/maintenance

#### Configuration de la Devise
- **Options** : DH (Dirham marocain), FCFA, €, $
- **Impact** : Affichage sur tout le site (menu, panier, commandes)
- **Stockage** : Table `settings` clé `currency`

#### Autres Paramètres
- **Nom de la boutique** : Affiché dans le header
- **Numéro WhatsApp** : Pour les commandes clients
- **Adresse** : Affichée sur la page d'accueil
- **Commande minimum** : En centimes, avec conversion affichée

### 🔧 Implémentation Technique

#### Backend (`server/routes/admin.js`)
```javascript
// PATCH /api/admin/settings
router.patch('/settings', (req, res) => {
  const updateSettings = db.transaction(() => {
    const upsertSetting = db.prepare(`
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `);
    
    for (const [key, value] of Object.entries(req.body)) {
      upsertSetting.run(key, String(value));
    }
  });
  
  updateSettings();
});
```

#### Frontend (`client/src/pages/admin/Settings.jsx`)
```javascript
// Toggle pour is_open_override
<button onClick={() => setSettings({...settings, is_open_override: 'open'})}>
  ✅ Forcer Ouvert
</button>

// Selector de devise
<select name="currency" value={settings.currency}>
  <option value="DH">Dirham marocain (DH)</option>
  <option value="FCFA">Franc CFA (FCFA)</option>
  <option value="€">Euro (€)</option>
  <option value="$">Dollar ($)</option>
</select>
```

---

## 3. Badge Ouvert/Fermé Dynamique

### 🟢 Affichage Client

#### Header (Desktop & Mobile)
**Desktop** : Badge entre le logo et le menu de navigation
```
[Logo] [Badge Ouvert/Fermé] [Accueil] [Menu] [Contact]...
```

**Mobile** : Badge en haut du menu hamburger
```
☰ Menu
  [Badge Ouvert/Fermé]
  Accueil
  Menu
  ...
```

#### Page d'Accueil
Section "Horaires d'ouverture" avec :
- Badge en temps réel avec animation
- Horaires configurés
- Si fermé : Heure de prochaine ouverture

### 🎨 Design

**Ouvert** :
- Couleur : Vert (`bg-green-50 border-green-500`)
- Icône : Point vert avec animation ping
- Texte : "🟢 Ouvert maintenant"

**Fermé** :
- Couleur : Rouge (`bg-red-50 border-red-500`)
- Icône : Point rouge statique
- Texte : "🔴 Fermé actuellement"

### 🔧 Implémentation Technique

#### Utilitaire de Calcul (`client/src/utils/restaurantStatus.js`)
```javascript
export function isRestaurantOpen(settings) {
  // Override manuel
  if (settings.is_open_override === 'open') return { isOpen: true };
  if (settings.is_open_override === 'closed') return { isOpen: false };
  
  // Calcul automatique
  const now = new Date();
  const currentTime = `${now.getHours()}:${now.getMinutes()}`;
  
  if (opening_time <= closing_time) {
    // Horaires normales (ex: 09:00 - 21:00)
    return currentTime >= opening_time && currentTime <= closing_time;
  } else {
    // Service de nuit (ex: 22:00 - 02:00)
    return currentTime >= opening_time || currentTime <= closing_time;
  }
}
```

#### Header avec Badge (`client/src/components/Header.jsx`)
```javascript
useEffect(() => {
  const fetchSettings = async () => {
    const response = await settingsAPI.getAll();
    setSettings(response.data);
    setRestaurantStatus(isRestaurantOpen(response.data));
  };
  
  fetchSettings();
  
  // Refresh toutes les 60 secondes
  const interval = setInterval(() => {
    if (settings) {
      setRestaurantStatus(isRestaurantOpen(settings));
    }
  }, 60000);
  
  return () => clearInterval(interval);
}, [settings]);
```

---

## Architecture Technique

### 📂 Structure des Fichiers

#### Backend
```
server/
├── middleware/
│   └── upload.js          # Configuration multer
├── routes/
│   ├── admin.js           # Routes admin (dishes, settings)
│   └── settings.js        # Routes publiques settings
├── uploads/               # Dossier images uploadées
├── database/
│   └── db.js              # Singleton SQLite
├── init-db.js             # Seed initial avec nouveaux champs
└── migrate-settings.js    # Script de migration
```

#### Frontend
```
client/src/
├── pages/
│   └── admin/
│       ├── Dishes.jsx     # Gestion plats + upload
│       └── Settings.jsx   # Gestion paramètres + horaires
├── components/
│   ├── Header.jsx         # Badge ouvert/fermé
│   └── DishCard.jsx       # Affichage plat avec image
├── utils/
│   ├── images.js          # Gestion URLs images
│   ├── restaurantStatus.js # Calcul statut ouvert/fermé
│   └── format.js          # Formatage prix avec devise
└── services/
    └── api.js             # API calls
```

### 🗄️ Base de Données

#### Table `settings` (Nouveaux Champs)
```sql
INSERT INTO settings (key, value) VALUES
  ('is_open_override', ''),        -- '' | 'open' | 'closed'
  ('currency', 'DH'),               -- 'DH' | 'FCFA' | '€' | '$'
  ('opening_time', '09:00'),
  ('closing_time', '21:00');
```

#### Table `dishes` (Champ Image)
```sql
CREATE TABLE dishes (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL,
  category TEXT,
  image_path TEXT,                 -- '/uploads/dish-xxx.jpg'
  is_available INTEGER DEFAULT 1
);
```

### 🔄 Flux de Données

#### Upload d'Image
```
Admin Form → FormData → POST /api/admin/dishes
                         ↓
                    Multer middleware
                         ↓
                  Sauvegarde fichier (uploads/)
                         ↓
              Insertion DB avec chemin relatif
                         ↓
          Réponse JSON avec dish complet
                         ↓
              Frontend met à jour la liste
```

#### Calcul du Statut
```
Client charge → GET /api/settings → Récupère horaires + override
                         ↓
               isRestaurantOpen(settings)
                         ↓
          Affiche badge + rafraîchit toutes les 60s
```

---

## Installation & Migration

### 🆕 Nouvelle Installation

```bash
# 1. Installer les dépendances
cd server && npm install
cd ../client && npm install

# 2. Initialiser la DB (inclut les nouveaux champs)
cd server
npm run init-db

# 3. Démarrer les serveurs
npm run dev              # Backend (terminal 1)
cd ../client && npm run dev  # Frontend (terminal 2)
```

### 🔄 Migration Base Existante

```bash
# 1. Sauvegarder la DB actuelle
cp server/database/darna.db server/database/darna.db.backup

# 2. Exécuter le script de migration
cd server
node migrate-settings.js

# 3. Vérifier les nouveaux champs
# Le script affiche tous les paramètres actuels

# 4. Redémarrer le serveur
npm run dev
```

### ✅ Vérification Post-Migration

```bash
# Tester l'API settings
curl http://localhost:3000/api/settings

# Résultat attendu :
{
  "shop_name": "Darna Délices",
  "opening_time": "09:00",
  "closing_time": "21:00",
  "is_open_override": "",        # ← Nouveau
  "currency": "DH",              # ← Nouveau
  ...
}
```

---

## 📊 Résumé des Améliorations

| Fonctionnalité | Avant | Après |
|----------------|-------|-------|
| **Images des plats** | Chemins statiques | Upload dynamique avec preview |
| **Horaires** | Codés en dur | Configurables par admin |
| **Statut ouvert/fermé** | Aucun | Badge dynamique + override manuel |
| **Devise** | DH fixe | Configurable (DH/FCFA/€/$) |
| **Catégories plats** | Champ texte libre | Dropdown avec valeurs prédéfinies |
| **Gestion images** | URLs en dur | Helper avec fallback SVG |

---

## 🎯 Prochaines Évolutions Possibles

- [ ] Compression automatique des images uploadées
- [ ] Support multi-langues (FR/AR)
- [ ] Planification des overrides (fermeture le jour J)
- [ ] Historique des changements de paramètres
- [ ] Upload multiple d'images (galerie)
- [ ] Crop d'image avant upload
- [ ] Migration vers CDN (Cloudinary, S3)

---

## 📞 Support

**Documentation complète** : `TEST_ADMIN_FEATURES.md`  
**Migration** : `server/migrate-settings.js`  
**Issues** : Vérifier les logs serveur et console navigateur

---

**Version** : 1.1.0  
**Dernière mise à jour** : $(date)  
**Compatibilité** : Node.js 18+, SQLite 3, React 18
