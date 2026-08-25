# 🏗️ Architecture Technique - Darna Délices

## Vue d'ensemble

Darna Délices est une application web full-stack pour la vente de plats faits maison avec intégration WhatsApp.

```
┌─────────────────────────────────────────────────────────┐
│                    NAVIGATEUR                           │
│  ┌──────────────────────────────────────────────────┐  │
│  │   React 18 + Vite + Tailwind CSS + Axios        │  │
│  │   (Port 5173 en dev)                              │  │
│  └────────────────┬─────────────────────────────────┘  │
└───────────────────┼─────────────────────────────────────┘
                    │ HTTP/REST
                    │
┌───────────────────▼─────────────────────────────────────┐
│              EXPRESS SERVER                              │
│  ┌──────────────────────────────────────────────────┐  │
│  │   Node.js + Express + JWT + Multer              │  │
│  │   (Port 3000)                                     │  │
│  └────────────────┬─────────────────────────────────┘  │
│                   │                                      │
│  ┌────────────────▼─────────────────────────────────┐  │
│  │        SQLite (better-sqlite3)                   │  │
│  │        Mode WAL, fichier local                    │  │
│  └──────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
                    │
                    │ Génération lien
                    ▼
              ┌────────────┐
              │  WhatsApp  │
              │  Business  │
              └────────────┘
```

## Stack Technique

### Frontend
- **Framework** : React 18.2
- **Build Tool** : Vite 5.0
- **Styling** : Tailwind CSS 3.4
- **Routing** : React Router DOM 6.20
- **HTTP Client** : Axios 1.6
- **State Management** : React Context API (Auth, Cart)

### Backend
- **Runtime** : Node.js 18+ (recommandé 24 LTS)
- **Framework** : Express 4.18
- **Base de données** : SQLite (better-sqlite3 9.2)
- **Authentification** : JWT (jsonwebtoken 9.0)
- **Hashing** : bcrypt 5.1
- **Upload** : Multer 1.4
- **CORS** : cors 2.8
- **Config** : dotenv 16.3

## Architecture de la Base de Données

### Schéma SQLite (Mode WAL)

```sql
users
├── id (PK, autoincrement)
├── phone (unique, index)
├── password_hash
├── first_name
├── last_name
├── address
├── role (client|admin)
└── created_at

dishes
├── id (PK)
├── name
├── description
├── price_cents (integer)
├── image_path
├── category
├── is_available (boolean)
└── created_at

dish_options
├── id (PK)
├── dish_id (FK → dishes.id)
├── name
└── price_cents

menu_planning
├── id (PK)
├── dish_id (FK → dishes.id)
├── date (YYYY-MM-DD)
└── UNIQUE(dish_id, date)

orders
├── id (PK)
├── user_id (FK → users.id)
├── total_cents
├── status (pending|confirmed|preparing|ready|delivered|cancelled)
├── delivery_address
├── notes
└── created_at

order_items
├── id (PK)
├── order_id (FK → orders.id)
├── dish_id (FK → dishes.id)
├── quantity
├── unit_price_cents
└── options (JSON string)

settings
├── key (PK)
├── value
└── updated_at
```

### Index Optimisés
- `users.phone` : recherche connexion
- `menu_planning.date` : requêtes menu du jour
- `orders.user_id, orders.status, orders.created_at` : filtrage commandes

## Architecture Frontend

### Structure des Dossiers

```
client/src/
├── components/          # Composants réutilisables
│   ├── Layout.jsx      # Layout général (Header + Footer)
│   ├── AdminLayout.jsx # Layout admin avec navigation tabs
│   ├── Header.jsx      # Header avec navigation responsive
│   ├── Footer.jsx      # Footer avec liens
│   ├── DishCard.jsx    # Carte plat réutilisable
│   └── ProtectedRoute.jsx  # HOC protection routes
│
├── context/            # Contextes React
│   ├── AuthContext.jsx     # État auth + login/register/logout
│   └── CartContext.jsx     # Panier + add/remove/clear
│
├── pages/              # Pages de l'application
│   ├── Home.jsx            # Landing page
│   ├── Menu.jsx            # Menu complet
│   ├── Contact.jsx         # Page contact
│   ├── Login.jsx           # Connexion
│   ├── Register.jsx        # Inscription
│   ├── MenuOfTheDay.jsx    # Menu du jour + panier
│   ├── Checkout.jsx        # Finaliser commande
│   ├── OrderConfirmation.jsx  # Confirmation post-commande
│   ├── MyOrders.jsx        # Historique commandes client
│   └── admin/              # Pages admin
│       ├── Dashboard.jsx       # Stats et vue d'ensemble
│       ├── Dishes.jsx          # CRUD plats
│       ├── MenuPlanning.jsx    # Planning menu
│       ├── Orders.jsx          # Gestion commandes
│       └── Settings.jsx        # Paramètres boutique
│
├── services/           # Couche API
│   └── api.js         # Axios instance + tous les endpoints
│
├── utils/             # Utilitaires
│   └── format.js      # Formatage prix, dates, statuts
│
├── App.jsx            # Router principal
├── main.jsx           # Point d'entrée React
└── index.css          # Tailwind + classes custom
```

### Flux de Données

```
┌─────────────┐
│  Component  │
└──────┬──────┘
       │
       │ useAuth() / useCart()
       ▼
┌─────────────┐
│   Context   │
└──────┬──────┘
       │
       │ authAPI.login()
       ▼
┌─────────────┐
│  api.js     │ ← Interceptors JWT
└──────┬──────┘
       │
       │ axios.post('/api/auth/login')
       ▼
┌─────────────┐
│  Backend    │
└─────────────┘
```

## Architecture Backend

### Structure des Dossiers

```
server/
├── database/           # Base SQLite
│   └── darna.db       # Créée automatiquement
│
├── uploads/           # Images uploadées
│   └── .gitkeep
│
├── middleware/        # Middlewares Express
│   ├── auth.js       # authenticate, requireAdmin
│   └── upload.js     # Multer config
│
├── routes/           # Routes API
│   ├── auth.js      # POST /register, /login
│   ├── dishes.js    # GET /dishes, /dishes/:id
│   ├── menu.js      # GET /menu-of-the-day, /:date
│   ├── orders.js    # POST /, GET /my-orders, /:id
│   ├── settings.js  # GET /settings, /:key
│   └── admin.js     # Routes admin (CRUD, planning, etc.)
│
├── utils/            # Utilitaires
│   ├── jwt.js       # generateToken, verifyToken
│   ├── validation.js # Validateurs (phone, password, etc.)
│   ├── whatsapp.js  # Génération liens WhatsApp
│   └── price.js     # Conversions centimes/DH
│
├── init-db.js       # Initialisation DB + seed
├── server.js        # Point d'entrée Express
├── .env             # Variables d'environnement
└── package.json
```

### Middleware Pipeline

```
Requête HTTP
    │
    ▼
┌─────────────┐
│    CORS     │
└──────┬──────┘
       ▼
┌─────────────┐
│ express.json│
└──────┬──────┘
       ▼
┌─────────────┐
│   Routes    │
└──────┬──────┘
       ▼
┌─────────────┐
│ authenticate│ (si protégé)
└──────┬──────┘
       ▼
┌─────────────┐
│ Controller  │
└──────┬──────┘
       ▼
┌─────────────┐
│  Database   │
└──────┬──────┘
       ▼
  Réponse JSON
```

## Sécurité

### Authentification
- **JWT** : Token signé avec secret, expiration 7 jours
- **Bcrypt** : Hash mot de passe avec 10 rounds
- **Validation** : Téléphone format +212, mot de passe fort

### Autorisations
- Routes publiques : dishes, menu, settings
- Routes client : orders (avec JWT)
- Routes admin : /admin/* (JWT + role admin)

### Upload Fichiers
- Filtrage type MIME (jpg, png, gif, webp)
- Taille max : 5 MB
- Nom unique généré (timestamp + random)

### CORS
- Origin autorisé : `http://localhost:5173` (dev)
- Credentials: true

## Intégration WhatsApp

### Flux de Commande

```
1. Client remplit panier
2. Client clique "Commander"
3. Backend crée commande en DB
4. Backend génère lien WhatsApp avec message pré-rempli
5. Frontend ouvre lien dans nouvel onglet
6. Client envoie message WhatsApp
7. Admin reçoit commande via WhatsApp
8. Admin gère commande dans interface admin
```

### Format du Lien

```
https://wa.me/212600000001?text=MESSAGE_ENCODE
```

**Message contient** :
- Titre "Nouvelle commande Darna Délices"
- Nom + téléphone client
- Adresse de livraison
- Liste plats avec quantités et options
- Total en DH
- Notes éventuelles

### Limites
- Longueur URL limitée (wa.me)
- Message résumé pour rester sous la limite
- Commande conservée en DB même si WhatsApp non envoyé

## Gestion des Prix

### Stockage en Centimes

Tous les prix sont stockés en **centimes** (integer) pour éviter les erreurs de virgule flottante.

```javascript
// Exemple
price_cents = 3500  // 35,00 DH
price_cents = 12050 // 120,50 DH
```

### Conversions

```javascript
// Backend
function dhToCents(dh) {
  return Math.round(dh * 100);
}

function centsToDh(cents) {
  return cents / 100;
}

// Frontend
function formatPrice(cents) {
  return `${(cents / 100).toFixed(2)} DH`;
}
```

## Optimisations

### Base de Données
- **Mode WAL** : meilleures performances concurrentes
- **Index** : sur colonnes fréquemment requêtées
- **Prepared statements** : protection SQL injection

### Frontend
- **Code splitting** : React Router lazy loading possible
- **Vite** : build optimisé, tree-shaking automatique
- **Images** : placeholders SVG inline si image manquante

### Backend
- **Connexion DB unique** : réutilisée pour toutes les requêtes
- **Static files** : Express serve uploads/ directement

## Déploiement

### Développement

**Deux terminaux** :
```powershell
# Terminal 1
cd server
npm run dev  # Port 3000

# Terminal 2
cd client
npm run dev  # Port 5173
```

### Production

**Un seul serveur** :
```powershell
cd client
npm run build  # Génère dist/

cd ../server
npm start      # Serve API + frontend buildé
```

Le serveur Express sert le frontend buildé et l'API sur le même port.

## Évolutions Futures (Hors MVP)

### V2 Prévues
- [ ] Paiement en ligne (Stripe/PayPal)
- [ ] Notifications temps réel (WebSocket/SSE)
- [ ] Upload images vers CDN (Cloudinary)
- [ ] PWA (Progressive Web App)
- [ ] Multi-zones de livraison
- [ ] Système de points fidélité
- [ ] Avis et notes clients

### Migration Possible
- **SQLite → PostgreSQL** : si volume > 10k commandes/mois
- **Local Storage → Redis** : cache sessions
- **Monorepo → Microservices** : si équipe grandit

## Limitations Connues (V1)

### Backend
- Pas de rate limiting
- Pas de logs centralisés
- Pas de monitoring (uptime, erreurs)
- Pas de backup automatique DB

### Frontend
- Pas de tests unitaires
- Pas d'i18n (français uniquement)
- Pas de mode offline
- Pas de compression images

### WhatsApp
- Dépend de wa.me (service tiers)
- Pas de confirmation automatique de réception
- Limite de longueur du message

## Performance

### Métriques Cibles
- Time to First Byte : < 200ms
- First Contentful Paint : < 1s
- Time to Interactive : < 3s
- Taille bundle JS : < 500KB

### Base de Données
- SQLite gère jusqu'à 100k transactions/jour
- Mode WAL permet lectures pendant écritures
- Fichier DB < 100MB pour 10k commandes

## Support Navigateurs

### Desktop
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+

### Mobile
- ✅ Chrome Mobile
- ✅ Safari iOS 14+
- ✅ Samsung Internet

## Licence et Propriété

- **Code** : Propriétaire - Tous droits réservés
- **Dépendances** : MIT et licences compatibles
- **Images de démo** : Placeholders générés (libres)

---

**Version** : 1.0.0 (MVP)  
**Dernière mise à jour** : 2026-08-24  
**Architecture par** : Kiro AI
