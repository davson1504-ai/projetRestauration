# 🔄 Migration SQLite → PostgreSQL

Guide complet pour migrer le projet de SQLite à PostgreSQL avec Prisma ORM.

---

## 📋 Vue d'ensemble de la Migration

**Avant** : SQLite (fichier `darna.db`) + `better-sqlite3` (problèmes de compilation)  
**Après** : PostgreSQL + Prisma ORM (production-ready, facile à déployer)

### Avantages de PostgreSQL

- ✅ **Pas de compilation** - Aucune dépendance native (pas de `better-sqlite3`)
- ✅ **Production-ready** - Utilisé par Netflix, Spotify, etc.
- ✅ **ORM moderne** - Prisma simplifie les migrations et les requêtes
- ✅ **Migrations faciles** - Historique des changements de schéma
- ✅ **Déploiement simplifié** - Fonctionne sur tous les platforms (Heroku, Railway, etc.)
- ✅ **Performance** - Meilleures performances qu'SQLite à grande échelle
- ✅ **Concurrence** - Supporte mieux les accès simultanés

---

## 🚀 Installation et Setup (5-10 minutes)

### Étape 1 : Installer PostgreSQL Localement

#### Option A : PostgreSQL via Chocolatey (Recommandé pour Windows)

```powershell
# En tant qu'administrateur
choco install postgresql

# Vérifier l'installation
psql --version
```

#### Option B : Télécharger directement

1. Aller sur https://www.postgresql.org/download/windows/
2. Télécharger PostgreSQL 15 ou 16
3. Installer avec les paramètres par défaut
4. **Mémoriser le mot de passe `postgres`** (demandé pendant l'installation)

#### Option C : PostgreSQL via Docker (Si Docker est installé)

```powershell
# Lancer PostgreSQL dans Docker
docker run -d `
  --name postgres_darna `
  -e POSTGRES_PASSWORD=postgres `
  -e POSTGRES_DB=darna_delices `
  -p 5432:5432 `
  postgres:16
```

### Étape 2 : Créer la Base de Données

```powershell
# Se connecter à PostgreSQL (paramètre: postgres / password: postgres)
psql -U postgres

# Dans le terminal PostgreSQL
CREATE DATABASE darna_delices;
\q
```

Ou avec pgAdmin (interface graphique fournie avec PostgreSQL) :
- Ouvrir pgAdmin
- Right-click "Databases" → "Create" → "Database"
- Nom : `darna_delices`
- Cliquer "Save"

### Étape 3 : Mettre à Jour le Projet

```powershell
# 1. Aller dans le dossier server
cd c:\Users\david\Documents\projetLight\server

# 2. Installer les nouvelles dépendances
npm install

# 3. Générer les migrations Prisma
npx prisma migrate dev --name init

# 4. Initialiser les données de démonstration
npm run init-db

# 5. Vérifier que Prisma Studio fonctionne
npx prisma studio
```

### Étape 4 : Lancer le Serveur

```powershell
# Terminal 1 : Serveur backend
npm run dev

# Terminal 2 : Frontend client
cd c:\Users\david\Documents\projetLight\client
npm run dev
```

L'application est maintenant accessible sur http://localhost:5173 !

---

## 🔧 Configuration Détaillée

### .env - Fichier de Configuration

```env
# Port du serveur
PORT=3000

# Variables de sécurité
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# ===== PostgreSQL =====
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/darna_delices?schema=public"

# ===== Email (Nodemailer) =====
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@darna-delices.com

# ===== WhatsApp (Twilio) =====
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=+14155238886
BASE_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

**Important** : Remplacer les valeurs par défaut en production !

### Prisma Schema

Le schema définit la structure de la base de données. Location : `server/prisma/schema.prisma`

Modèles principaux :
- **User** - Utilisateurs (clients + admin)
- **Dish** - Plats du menu
- **DishOption** - Options des plats (épicé, portion double, etc.)
- **MenuPlanning** - Menu du jour
- **Order** - Commandes
- **OrderItem** - Items dans une commande
- **Setting** - Paramètres de la boutique

---

## 📊 Commandes Prisma Utiles

```powershell
# Créer une nouvelle migration
npx prisma migrate dev --name <nom_migration>

# Afficher l'interface graphique Prisma Studio
npx prisma studio

# Appliquer les migrations en production
npx prisma migrate deploy

# Voir l'historique des migrations
npx prisma migrate status

# Réinitialiser complètement la BD (DEV ONLY !)
npx prisma migrate reset
```

---

## 🔄 Différences SQLite → Prisma

### Avant (SQLite)

```javascript
import db from './database/db.js';

// Requête brute SQL
const dishes = db.prepare('SELECT * FROM dishes WHERE is_available = 1').all();
```

### Après (Prisma)

```javascript
import prisma from './database/prisma.js';

// Requête type-safe avec autocomplétion
const dishes = await prisma.dish.findMany({
  where: { isAvailable: true }
});
```

### Avantages de Prisma

- ✅ **Type-safe** - Autocomplétion et détection d'erreurs
- ✅ **Lisible** - Code plus intuitif
- ✅ **Maintenable** - Refactoring facile
- ✅ **Migrations** - Historique des changements
- ✅ **Relations** - Gestion facile des relations (one-to-many, many-to-many)

---

## 🚨 Troubleshooting

### "Cannot find module '@prisma/client'"

```powershell
npm install
npm install @prisma/client
```

### "Unable to establish secure connection with the database"

Vérifier les identifiants dans `DATABASE_URL` :
- Utilisateur par défaut : `postgres`
- Mot de passe : celui défini pendant l'installation
- Hôte : `localhost`
- Port : `5432`
- BD : `darna_delices`

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/darna_delices?schema=public"
```

### "Error: P1001: Can't reach database server"

PostgreSQL ne tourne pas. Vérifier :

```powershell
# Windows - Vérifier le service PostgreSQL
Get-Service | Where-Object { $_.Name -like "*postgres*" }

# Ou utiliser pgAdmin pour vérifier la connexion
```

### "Migrations are out of sync with the database"

```powershell
# Réinitialiser (attention : données perdues !)
npx prisma migrate reset
```

---

## 📦 Déploiement en Production

### Sur Heroku

```powershell
# 1. Créer une app Heroku
heroku create your-app-name

# 2. Ajouter PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# 3. Deployer
git push heroku main

# 4. Exécuter les migrations
heroku run npx prisma migrate deploy

# 5. Initialiser les données
heroku run npm run init-db
```

### Sur Railway

1. Connecter votre repo GitHub
2. Ajouter un service PostgreSQL
3. Railway applique les migrations automatiquement

### Sur un serveur Ubuntu/Debian

```bash
# 1. Installer PostgreSQL
sudo apt install postgresql postgresql-contrib

# 2. Déployer l'app Node
npm run build
npm start

# 3. Appliquer les migrations
npx prisma migrate deploy
```

---

## 🔐 Sécurité en Production

### Variables d'Environnement

```env
# Production - Changer absolument !
JWT_SECRET=use-a-strong-random-string-here
DATABASE_URL="postgresql://prod_user:STRONG_PASSWORD@prod-db.example.com:5432/darna_delices?schema=public"
NODE_ENV=production
```

### Bonnes Pratiques

- ✅ Utiliser des variables d'environnement (jamais les hardcoder)
- ✅ Activer SSL sur la connexion PostgreSQL (`sslmode=require`)
- ✅ Utiliser des mots de passe forts
- ✅ Sauvegarder régulièrement (PostgreSQL : `pg_dump`)
- ✅ Monitorer les performances (Prisma peut générer des rapports)

---

## 📈 Performance et Optimisation

### Index Prisma

Prisma crée automatiquement les index définis dans le schema. À modifier dans `prisma/schema.prisma` :

```prisma
model Order {
  id Int @id @default(autoincrement())
  userId Int
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([createdAt])
}
```

### Monitoring Queries

```javascript
// Activer les logs Prisma
const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
});
```

---

## ✅ Checklist de Migration

- [ ] PostgreSQL installé et en cours d'exécution
- [ ] Base de données `darna_delices` créée
- [ ] `.env` configuré avec `DATABASE_URL`
- [ ] `npm install` exécuté
- [ ] `npx prisma migrate dev --name init` réussi
- [ ] `npm run init-db` exécuté (données de démo)
- [ ] `npm run dev` démarre sans erreur
- [ ] API répond sur `/api/health`
- [ ] Frontend se charge sur `localhost:5173`
- [ ] Boutons fonctionnent (GET /api/dishes, etc.)

---

## 📞 Support

**Documentation Prisma** : https://www.prisma.io/docs/  
**PostgreSQL Docs** : https://www.postgresql.org/docs/  
**Prisma Studio** : `npx prisma studio`

---

**Version** : 1.0  
**Date** : 2026  
**Status** : Production-Ready ✅
