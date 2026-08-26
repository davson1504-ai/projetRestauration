# 📝 Commandes Utiles - Développement & Production

Référence rapide des commandes essentielles.

---

## 🚀 Démarrage Rapide

```powershell
# 1. Setup complet (RECOMMANDÉ)
cd server
.\setup.ps1

# 2. Lancer le backend
npm run dev

# 3. Lancer le frontend (nouveau terminal)
cd ../client
npm run dev

# 4. Ouvrir l'app
http://localhost:5173
```

---

## 🗄️ PostgreSQL

### Installation

```powershell
# Windows - Chocolatey
choco install postgresql

# Windows - Direct Download
# https://www.postgresql.org/download/windows/

# Docker (si Docker est installé)
docker run -d --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16
```

### Créer la BD

```powershell
# Via pgAdmin (Interface graphique)
# Right-click Databases → Create → Database

# Via psql (Terminal)
psql -U postgres
CREATE DATABASE darna_delices;
\q

# Vérifier
psql -U postgres -l
```

### Vérifier la Connexion

```powershell
# Tester la connexion
psql -U postgres -d darna_delices -c "SELECT 1;"

# Lister les tables
psql -U postgres -d darna_delices -c "\dt"
```

---

## 📦 NPM & Dépendances

### Installation

```powershell
# Installer toutes les dépendances
npm install

# Installer une dépendance spécifique
npm install <package-name>

# Installer une dev dependency
npm install --save-dev <package-name>

# Nettoyer et réinstaller
npm ci
```

### Cache

```powershell
# Nettoyer le cache npm
npm cache clean --force

# Vérifier le cache
npm cache verify
```

---

## 🔄 Prisma ORM

### Migrations

```powershell
# Créer une nouvelle migration ET l'appliquer
npx prisma migrate dev --name <name>

# Créer une migration sans l'appliquer
npx prisma migrate create --name <name>

# Appliquer les migrations en production
npx prisma migrate deploy

# Voir le status des migrations
npx prisma migrate status

# Réinitialiser la BD complètement (ATTENTION : data perdue !)
npx prisma migrate reset

# Voir l'historique
npx prisma migrate history
```

### Outils Prisma

```powershell
# Ouvrir Prisma Studio (interface graphique)
npx prisma studio

# Voir les logs des queries
npx prisma generate

# Push le schema (sans créer de migration)
npx prisma db push

# Tirer le schema depuis la BD
npx prisma db pull

# Exécuter des requêtes SQL
npx prisma db execute --stdin
```

### Format & Validation

```powershell
# Formater le schema
npx prisma format

# Valider le schema
npx prisma validate
```

---

## 🗂️ Base de Données

### Initialisation

```powershell
# Créer les données de démo
npm run init-db

# Ou custom
node init-db-prisma.js
```

### Requêtes Utiles

```powershell
# Voir tous les utilisateurs
npx prisma db execute --stdin
SELECT * FROM users;

# Voir tous les plats
SELECT * FROM dishes;

# Voir les commandes d'un utilisateur
SELECT * FROM orders WHERE user_id = 1;

# Compter les records
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM orders;
```

---

## 🚀 Scripts NPM

```powershell
# Development
npm run dev                # Lancer le serveur avec watch mode

# Production
npm start                  # Lancer le serveur

# Base de données
npm run init-db            # Initialiser les données de démo

# Migrations
npx prisma migrate dev --name init

# Verification
npm run verify             # Vérifier la configuration
```

---

## 🛠️ Troubleshooting

### Erreur : "Cannot connect to database"

```powershell
# Vérifier PostgreSQL tourne
Get-Service | Where-Object { $_.Name -like "*postgres*" }

# Vérifier le .env
cat .env | grep DATABASE_URL

# Tester la connexion
psql -U postgres -d darna_delices -c "SELECT 1;"
```

### Erreur : "database does not exist"

```powershell
# Créer la BD
psql -U postgres -c "CREATE DATABASE darna_delices;"
```

### Erreur : "Port 3000 already in use"

```powershell
# Trouver le processus
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess

# Tuer le processus
Stop-Process -Id <PID> -Force

# Ou changer le port dans .env
PORT=3001
```

### Erreur : "Module not found"

```powershell
# Réinstaller les dépendances
Remove-Item node_modules -Recurse -Force
npm install
```

---

## 📊 Monitoring & Logs

### Logs Backend

```powershell
# Voir les logs en real-time
# Ils s'affichent dans le terminal npm run dev

# Chercher les erreurs
# Grep sur les logs (si sauvegardés dans un fichier)
Select-String "ERROR" logs.txt
```

### Vérifier la Santé de l'API

```powershell
# Health check
curl http://localhost:3000/api/health

# Avec format JSON lisible
curl http://localhost:3000/api/health | jq .
```

---

## 🔐 Sécurité & Production

### Variables d'Environnement Production

```env
NODE_ENV=production
JWT_SECRET=use-a-strong-random-string-here
DATABASE_URL="postgresql://prod_user:STRONG_PASSWORD@prod-db.com:5432/darna_delices?schema=public&sslmode=require"
```

### Générer une Clé Secrète Forte

```powershell
# Générer une clé aléatoire
[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
```

### Backups PostgreSQL

```powershell
# Créer un backup
pg_dump -U postgres darna_delices > backup.sql

# Restaurer un backup
psql -U postgres darna_delices < backup.sql

# Backup avec gzip
pg_dump -U postgres darna_delices | gzip > backup.sql.gz

# Restaurer depuis gzip
gunzip -c backup.sql.gz | psql -U postgres darna_delices
```

---

## 🐳 Docker

### Lancer PostgreSQL avec Docker

```powershell
# Démarrer
docker run -d `
  --name postgres_darna `
  -e POSTGRES_PASSWORD=postgres `
  -e POSTGRES_DB=darna_delices `
  -p 5432:5432 `
  postgres:16

# Arrêter
docker stop postgres_darna

# Redémarrer
docker start postgres_darna

# Voir les logs
docker logs postgres_darna

# Se connecter
docker exec -it postgres_darna psql -U postgres
```

---

## 🚀 Déploiement

### Heroku

```powershell
# Login
heroku login

# Créer l'app
heroku create your-app-name

# Ajouter PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Deployer
git push heroku main

# Exécuter les migrations
heroku run npx prisma migrate deploy

# Initialiser les données
heroku run npm run init-db

# Voir les logs
heroku logs --tail
```

### Railway

```powershell
# 1. Connecter votre repo GitHub
# 2. Railway crée automatiquement :
#    - PostgreSQL
#    - App Node.js
# 3. Les migrations s'exécutent automatiquement
```

### Docker Deployment

```powershell
# Créer l'image
docker build -t darna-delices:latest .

# Lancer le conteneur
docker run -d `
  -e DATABASE_URL="postgresql://..." `
  -e JWT_SECRET="..." `
  -p 3000:3000 `
  darna-delices:latest
```

---

## 📚 Références Utiles

```powershell
# Documentation Prisma
# https://www.prisma.io/docs/

# Documentation PostgreSQL
# https://www.postgresql.org/docs/

# Railway Docs
# https://docs.railway.app/

# Heroku Docs
# https://devcenter.heroku.com/
```

---

## 🎯 Workflow Développement Typique

```powershell
# 1. Modifier le schema Prisma
# Éditer : server/prisma/schema.prisma

# 2. Créer une migration
npx prisma migrate dev --name <description>

# 3. Mettre à jour les routes
# Éditer : server/routes/*.js

# 4. Tester localement
npm run dev

# 5. Commit
git add .
git commit -m "feat: ..."

# 6. Push
git push origin main

# 7. Production s'applique automatiquement
# (si Heroku/Railway configuré)
```

---

## 📋 Quick Reference Card

```powershell
# Setup
.\setup.ps1

# Dev
npm run dev

# Admin
npx prisma studio

# Test
curl http://localhost:3000/api/health

# Clean
npx prisma migrate reset

# Deploy
git push heroku main
```

---

**Sauvegardez ce fichier pour référence rapide ! 📌**
