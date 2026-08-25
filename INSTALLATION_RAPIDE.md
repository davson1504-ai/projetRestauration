# 🚀 Installation Rapide - Darna Délices

Guide d'installation en 5 minutes pour démarrer l'application avec toutes les fonctionnalités admin.

---

## ⚡ Installation Express

### Prérequis
- ✅ Node.js 18+ installé
- ✅ npm ou yarn installé

### Étape 1 : Cloner/Télécharger le projet
```bash
cd C:\Users\david\Documents\projetLight
```

### Étape 2 : Installer les dépendances

**Backend :**
```bash
cd server
npm install
```

**Frontend :**
```bash
cd ../client
npm install
```

### Étape 3 : Configurer l'environnement

**Créer le fichier `.env` :**
```bash
cd server
copy .env.example .env
```

**Modifier `.env` :**
```env
PORT=3000
JWT_SECRET=votre_secret_tres_securise_ici_changez_moi
NODE_ENV=development
```

### Étape 4 : Initialiser la base de données

**Nouvelle installation :**
```bash
cd server
npm run init-db
```

**Base existante (migration) :**
```bash
cd server
npm run migrate
```

### Étape 5 : Vérifier la configuration
```bash
cd server
npm run verify
```

Si tout est ✅ vert, passez à l'étape 6 !

### Étape 6 : Démarrer les serveurs

**Terminal 1 - Backend :**
```bash
cd server
npm run dev
```
→ Serveur sur http://localhost:3000

**Terminal 2 - Frontend :**
```bash
cd client
npm run dev
```
→ Application sur http://localhost:5173

---

## 🎯 Connexion Admin

Une fois l'application démarrée :

1. Ouvrir http://localhost:5173
2. Cliquer sur "Connexion"
3. Utiliser les identifiants admin :
   - **Téléphone** : `+212600000001`
   - **Mot de passe** : `Admin123!`
4. Accéder au panneau admin : http://localhost:5173/admin

---

## 📁 Structure des Dossiers

```
projetLight/
├── server/                    # Backend Node.js
│   ├── database/
│   │   ├── db.js             # Singleton SQLite
│   │   └── darna.db          # Base de données (créée automatiquement)
│   ├── middleware/
│   │   ├── auth.js           # Authentification JWT
│   │   └── upload.js         # Multer pour images
│   ├── routes/
│   │   ├── admin.js          # Routes admin (CRUD plats, settings)
│   │   ├── dishes.js         # Routes publiques plats
│   │   ├── menu.js           # Menu du jour
│   │   ├── orders.js         # Commandes
│   │   ├── settings.js       # Paramètres publics
│   │   └── auth.js           # Login/Register
│   ├── uploads/              # Images uploadées (créé auto)
│   ├── .env                  # Variables d'environnement
│   ├── package.json
│   ├── server.js             # Point d'entrée
│   ├── init-db.js            # Seed initial
│   ├── migrate-settings.js   # Migration
│   └── verify-setup.js       # Vérification
│
├── client/                    # Frontend React
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx            # Badge ouvert/fermé
│   │   │   └── DishCard.jsx          # Carte plat
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── Dishes.jsx        # Gestion plats + upload
│   │   │   │   ├── Settings.jsx      # Gestion paramètres
│   │   │   │   ├── Orders.jsx        # Gestion commandes
│   │   │   │   └── MenuPlanning.jsx  # Planning menu
│   │   │   ├── Home.jsx              # Page accueil
│   │   │   ├── Menu.jsx              # Menu complet
│   │   │   └── MenuOfTheDay.jsx      # Menu du jour
│   │   ├── utils/
│   │   │   ├── images.js             # Gestion images
│   │   │   ├── restaurantStatus.js   # Calcul statut
│   │   │   └── format.js             # Formatage (prix, dates)
│   │   └── services/
│   │       └── api.js                # Appels API
│   ├── package.json
│   └── vite.config.js
│
├── TEST_ADMIN_FEATURES.md     # Guide de test complet
├── FONCTIONNALITES_ADMIN.md   # Documentation technique
└── README.md                   # Documentation générale
```

---

## 🎨 Fonctionnalités Disponibles

### ✅ Panneau Admin (`/admin`)

#### 1. Gestion des Plats (`/admin/plats`)
- ➕ Créer un plat avec upload d'image
- ✏️ Modifier un plat
- 👁️ Activer/Désactiver
- 🗑️ Supprimer
- **Preview en temps réel** de l'image avant upload

#### 2. Programmation Menu (`/admin/planning`)
- Programmer les plats pour chaque jour
- Voir le calendrier
- Retirer du planning

#### 3. Gestion Commandes (`/admin/commandes`)
- Voir toutes les commandes
- Changer le statut
- Lien WhatsApp direct vers le client

#### 4. Paramètres (`/admin/parametres`)
- **Horaires** : Ouverture/Fermeture
- **Override statut** : Forcer Ouvert/Fermé
- **Devise** : DH, FCFA, €, $
- **WhatsApp** : Numéro de réception commandes
- **Commande minimum** : En centimes

### ✅ Site Client

#### Navigation Publique
- **Accueil** : Présentation + Menu du jour
- **Menu** : Tous les plats avec filtres catégories
- **Menu du Jour** : Plats programmés aujourd'hui
- **Contact** : Coordonnées

#### Badge Dynamique
- 🟢 **Ouvert** : Badge vert avec animation ping
- 🔴 **Fermé** : Badge rouge
- Calcul automatique ou forcé manuellement
- Rafraîchissement toutes les 60 secondes

#### Authentification
- Inscription client
- Connexion (client ou admin)
- Profil et commandes

---

## 🔧 Commandes Utiles

### Backend
```bash
cd server

# Développement (auto-reload)
npm run dev

# Production
npm start

# Initialiser/Réinitialiser la DB
npm run init-db

# Migrer une base existante
npm run migrate

# Vérifier la configuration
npm run verify
```

### Frontend
```bash
cd client

# Développement
npm run dev

# Build production
npm run build

# Preview build
npm run preview
```

---

## 🐛 Dépannage

### Erreur "Module not found"
```bash
cd server
npm install

cd ../client
npm install
```

### Port 3000 déjà utilisé
Modifier `server/.env` :
```env
PORT=3001
```

Puis modifier `client/vite.config.js` :
```javascript
proxy: {
  '/api': 'http://localhost:3001'  // Nouveau port
}
```

### Images ne s'affichent pas
1. Vérifier que `server/uploads/` existe
2. Vérifier les permissions du dossier
3. Voir les logs du serveur backend

### Base de données corrompue
```bash
cd server
rm database/darna.db
npm run init-db
```

### JWT_SECRET manquant
```bash
cd server
echo JWT_SECRET=votre_secret_ici_changez_moi >> .env
```

---

## 📚 Documentation Complète

- **[TEST_ADMIN_FEATURES.md](./TEST_ADMIN_FEATURES.md)** : Guide de test détaillé (70+ tests)
- **[FONCTIONNALITES_ADMIN.md](./FONCTIONNALITES_ADMIN.md)** : Documentation technique complète
- **[README.md](./README.md)** : Vue d'ensemble du projet
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** : Architecture technique

---

## 🎯 Prochaines Étapes

1. ✅ Tester l'upload d'images de plats
2. ✅ Configurer les horaires d'ouverture
3. ✅ Tester le badge Ouvert/Fermé
4. ✅ Personnaliser les paramètres (nom, adresse, devise)
5. ✅ Ajouter vos vrais plats marocains
6. ✅ Configurer votre numéro WhatsApp

---

## 🚀 Déploiement Production

### Variables d'environnement
```env
NODE_ENV=production
JWT_SECRET=secret_tres_securise_genere_aleatoirement
PORT=3000
```

### Build frontend
```bash
cd client
npm run build
```

Les fichiers sont dans `client/dist/` et seront servis automatiquement par le backend en production.

### Démarrer en production
```bash
cd server
npm start
```

---

## 📞 Support

**Problèmes courants** : Voir section Dépannage ci-dessus  
**Logs backend** : Terminal où `npm run dev` tourne  
**Logs frontend** : Console navigateur (F12)  

**Scripts de diagnostic** :
```bash
cd server
npm run verify    # Vérification complète
```

---

**Version** : 1.1.0  
**Date** : 2024  
**Compatibilité** : Windows 10+, Node.js 18+, Chrome/Firefox/Safari modernes
