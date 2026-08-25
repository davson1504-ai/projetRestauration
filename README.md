# 🏡 Darna Délices

Application web de vente de plats faits maison marocains avec commandes via WhatsApp.

## 📋 Fonctionnalités

### Pour les clients
- 🍽️ Consultation du menu et menu du jour
- 👤 Inscription et connexion sécurisées
- 🛒 Commande de plats avec options personnalisables
- 📱 Envoi automatique de commande via WhatsApp
- 📦 Suivi de l'état des commandes

### Pour l'administration
- ➕ Gestion complète des plats (CRUD avec images)
- 📅 Programmation du menu par jour
- 📋 Gestion des commandes (statuts, contact clients)
- ⚙️ Configuration de la boutique (nom, horaires, coordonnées)

## 🛠️ Stack technique

- **Frontend** : React 18 + Vite + React Router + Tailwind CSS
- **Backend** : Node.js + Express
- **Base de données** : SQLite (better-sqlite3) en mode WAL
- **Authentification** : JWT + bcrypt
- **Upload** : Multer
- **Prix** : Stockés en centimes (MAD) pour éviter les erreurs de virgule flottante

## 🚀 Installation

### Prérequis
- Node.js 18+ (recommandé : 24 LTS)
- npm

### Installation des dépendances

```powershell
# À la racine du projet
npm install

# Installation du client
cd client
npm install

# Installation du serveur
cd ..\server
npm install
```

### Configuration

1. Créer le fichier `.env` dans le dossier `server` :

```env
PORT=3000
JWT_SECRET=votre_secret_jwt_tres_securise_changez_moi
NODE_ENV=development
```

### Initialisation de la base de données

La base de données SQLite sera créée automatiquement au premier démarrage avec des données de démonstration :
- 6 plats marocains typiques
- 1 compte admin (téléphone: +212600000001, mot de passe: Admin123!)
- 1 compte client test (téléphone: +212600000002, mot de passe: Client123!)
- Menu du jour pré-programmé pour aujourd'hui

## 🎯 Démarrage

### En développement

**Terminal 1 - Backend** :
```powershell
cd server
npm run dev
```
Le serveur démarre sur `http://localhost:3000`

**Terminal 2 - Frontend** :
```powershell
cd client
npm run dev
```
Le client démarre sur `http://localhost:5173`

### En production

```powershell
# Build du frontend
cd client
npm run build

# Démarrage du serveur
cd ..\server
npm start
```

Le serveur sert automatiquement le frontend buildé.

## 📱 Comptes de test

### Admin
- **Téléphone** : +212600000001
- **Mot de passe** : Admin123!

### Client
- **Téléphone** : +212600000002
- **Mot de passe** : Client123!

## 🏗️ Structure du projet

```
projetLight/
├── client/                 # Application React
│   ├── src/
│   │   ├── components/    # Composants réutilisables
│   │   ├── pages/         # Pages de l'application
│   │   ├── context/       # Contextes React (Auth, etc.)
│   │   ├── services/      # Appels API
│   │   └── utils/         # Utilitaires
│   └── package.json
│
├── server/                # API Express
│   ├── database/          # Fichiers SQLite
│   ├── uploads/           # Images uploadées
│   ├── routes/            # Routes API
│   ├── controllers/       # Logique métier
│   ├── middleware/        # Middlewares (auth, etc.)
│   ├── utils/             # Utilitaires serveur
│   ├── init-db.js         # Initialisation DB + seed
│   └── package.json
│
└── README.md
```

## 📝 API Endpoints

### Publics
- `GET /api/dishes` - Liste des plats
- `GET /api/menu-of-the-day` - Menu du jour
- `GET /api/settings` - Paramètres de la boutique

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion

### Client (authentifié)
- `POST /api/orders` - Créer une commande
- `GET /api/orders/my-orders` - Mes commandes

### Admin (authentifié)
- `GET /api/admin/orders` - Toutes les commandes
- `PATCH /api/admin/orders/:id/status` - Modifier le statut
- `POST /api/admin/dishes` - Créer un plat
- `PATCH /api/admin/dishes/:id` - Modifier un plat
- `DELETE /api/admin/dishes/:id` - Supprimer un plat
- `POST /api/admin/menu-planning` - Programmer le menu
- `GET /api/admin/menu-planning` - Planning du menu
- `PATCH /api/admin/settings` - Modifier les paramètres

## 🎨 Branding

**Darna Délices** signifie "Notre Maison de Délices" en darija marocaine.

**Palette de couleurs** :
- Terracotta : `#E07A5F`
- Doré épice : `#F2A950`
- Blanc crème : `#F4F1DE`
- Vert olive : `#81B29A`
- Bleu nuit : `#3D5A80`

## 🔐 Sécurité

- Mots de passe hashés avec bcrypt (10 rounds)
- Authentification JWT avec expiration 7 jours
- Protection CORS configurée
- Validation des téléphones au format marocain +212

## 📞 Intégration WhatsApp

Les commandes génèrent automatiquement un lien WhatsApp vers l'administrateur avec :
- Liste des plats commandés
- Quantités et options
- Montant total en DH
- Coordonnées du client

## 🚧 Limitations connues (V1)

- Pas de paiement en ligne (commandes via WhatsApp)
- Pas de notifications temps réel
- Une seule zone de livraison
- Images stockées localement (migration CDN prévue V2)

## 📄 Licence

Propriétaire - Tous droits réservés

## 🤝 Support

Pour toute question ou problème, contactez l'équipe de développement.
