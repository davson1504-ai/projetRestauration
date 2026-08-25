# 🚀 Guide de Démarrage Rapide - Darna Délices

## 📋 Prérequis

- Node.js 18+ (recommandé : 24 LTS)
- npm (inclus avec Node.js)

## ⚡ Installation en 3 étapes

### 1️⃣ Installer les dépendances

```powershell
# Depuis la racine du projet
cd c:\Users\david\Documents\projetLight

# Installer les dépendances du serveur
cd server
npm install

# Installer les dépendances du client
cd ..\client
npm install
```

### 2️⃣ Démarrer le serveur backend

```powershell
# Terminal 1 - Backend (depuis le dossier server)
cd c:\Users\david\Documents\projetLight\server
npm run dev
```

Le serveur démarre sur **http://localhost:3000**

✅ La base de données SQLite sera créée automatiquement avec :
- 6 plats marocains de démonstration
- 2 comptes utilisateurs de test
- Menu du jour pré-programmé

### 3️⃣ Démarrer le client frontend

```powershell
# Terminal 2 - Frontend (depuis le dossier client)
cd c:\Users\david\Documents\projetLight\client
npm run dev
```

Le client démarre sur **http://localhost:5173**

## 🎯 Accéder à l'application

Ouvrez votre navigateur : **http://localhost:5173**

### 🔑 Comptes de test

**Admin** (gestion complète)
- Téléphone : `+212600000001`
- Mot de passe : `Admin123!`
- Accès : http://localhost:5173/admin

**Client** (commandes)
- Téléphone : `+212600000002`
- Mot de passe : `Client123!`

## 🧪 Tester le flux complet

### En tant que Client :

1. **Inscription** → http://localhost:5173/register
   - Créer un nouveau compte
   - Remplir tous les champs (téléphone format +212XXXXXXXXX)

2. **Menu du jour** → http://localhost:5173/menu-du-jour
   - Voir les plats du jour
   - Ajouter des plats au panier
   - Sélectionner des options

3. **Commander** → http://localhost:5173/commander
   - Vérifier le récapitulatif
   - Renseigner l'adresse de livraison
   - Cliquer sur "Envoyer via WhatsApp"
   - ✅ Un lien WhatsApp s'ouvre avec la commande pré-remplie

4. **Mes commandes** → http://localhost:5173/mes-commandes
   - Voir l'historique de vos commandes

### En tant qu'Admin :

1. **Connexion admin** → http://localhost:5173/login
   - Utiliser le compte admin
   - Accéder au dashboard

2. **Dashboard** → http://localhost:5173/admin
   - Vue d'ensemble des statistiques
   - Commandes récentes

3. **Gestion des plats** → http://localhost:5173/admin/plats
   - Ajouter un nouveau plat
   - Modifier un plat existant
   - Activer/désactiver un plat

4. **Planning du menu** → http://localhost:5173/admin/menu-planning
   - Sélectionner une date
   - Ajouter des plats au menu du jour

5. **Gestion des commandes** → http://localhost:5173/admin/commandes
   - Voir toutes les commandes
   - Changer le statut d'une commande
   - Contacter le client via WhatsApp

6. **Paramètres** → http://localhost:5173/admin/parametres
   - Modifier les infos de la boutique
   - Changer les horaires
   - Configurer le numéro WhatsApp

## 🛠️ Commandes utiles

```powershell
# Réinitialiser la base de données
cd server
Remove-Item database\darna.db
npm run dev  # Recrée la DB avec les données de test

# Build de production du client
cd client
npm run build

# Démarrer en production
cd server
npm start  # Sert aussi le frontend buildé
```

## 📂 Structure des fichiers importants

```
projetLight/
├── server/
│   ├── database/darna.db          # Base SQLite (créée auto)
│   ├── uploads/                   # Images uploadées
│   ├── .env                       # Configuration serveur
│   └── server.js                  # Point d'entrée
│
└── client/
    ├── src/
    │   ├── pages/                 # Pages de l'app
    │   ├── components/            # Composants réutilisables
    │   ├── context/               # Auth et Panier
    │   └── services/api.js        # Appels API
    └── public/logo.svg            # Logo Darna Délices
```

## ❗ Problèmes courants

### npm.ps1 bloqué par PowerShell
Si vous voyez une erreur "l'exécution de scripts est désactivée" :
```powershell
# Solution : utiliser npm.cmd au lieu de npm
npm.cmd install
npm.cmd run dev
```

### Port déjà utilisé
Si le port 3000 ou 5173 est déjà pris :
- Modifier `PORT` dans `server/.env`
- Modifier `server.port` dans `client/vite.config.js`

### Base de données verrouillée
```powershell
# Arrêter le serveur (Ctrl+C) et redémarrer
cd server
npm run dev
```

## 🎉 C'est prêt !

Votre application **Darna Délices** est maintenant opérationnelle !

**Prochaines étapes suggérées :**
- Personnaliser les paramètres de la boutique
- Ajouter vos propres plats avec images
- Tester une commande complète avec WhatsApp
- Inviter des utilisateurs à s'inscrire

## 📞 Support

Pour toute question, consultez le README.md principal ou la documentation technique.
