# ⚙️ Setup PostgreSQL - Instructions Rapides

**Temps total : 5-10 minutes**

---

## 1️⃣ Installer PostgreSQL

### Windows - Option A : Installer Directement

1. Télécharger depuis https://www.postgresql.org/download/windows/
2. Exécuter l'installateur
3. **Mémoriser le mot de passe `postgres`** (demandé à l'installation)
4. Port par défaut : `5432`

### Windows - Option B : Chocolatey

```powershell
choco install postgresql
```

### Vérifier l'Installation

```powershell
psql --version
```

---

## 2️⃣ Créer la Base de Données

### Méthode 1 : Avec pgAdmin (Interface Graphique)

1. Ouvrir **pgAdmin** (lancé automatiquement avec PostgreSQL)
2. Login : `postgres` / `postgres`
3. Right-click "Databases" → "Create" → "Database"
4. Nom : `darna_delices`
5. Cliquer "Save"

### Méthode 2 : Avec psql (Terminal)

```powershell
# Se connecter à PostgreSQL
psql -U postgres

# Dans le terminal psql, exécuter :
CREATE DATABASE darna_delices;

# Vérifier :
\l

# Quitter :
\q
```

---

## 3️⃣ Configurer le Projet

### Étape 1 : Vérifier le .env

```powershell
# Vérifier que le fichier .env existe
cat c:\Users\david\Documents\projetLight\server\.env
```

Le fichier doit contenir :

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/darna_delices?schema=public"
```

**Important** : Remplacer `postgres` (le mot de passe) par celui que vous avez défini à l'installation !

### Étape 2 : Installer les Dépendances Node

```powershell
cd c:\Users\david\Documents\projetLight\server
npm install
```

### Étape 3 : Générer les Migrations Prisma

```powershell
# Créer la première migration et appliquer le schema
npx prisma migrate dev --name init
```

Cela va :
- ✅ Créer la migration `prisma/migrations/[timestamp]_init/`
- ✅ Appliquer le schéma à PostgreSQL
- ✅ Générer le client Prisma

### Étape 4 : Initialiser les Données de Démo

```powershell
npm run init-db
```

Cela va :
- ✅ Créer l'utilisateur admin (+212600000001 / Admin123!)
- ✅ Créer un client de test (+212600000002 / Client123!)
- ✅ Ajouter 6 plats marocains
- ✅ Configurer le menu du jour
- ✅ Ajouter les paramètres de la boutique

---

## 4️⃣ Démarrer l'Application

### Terminal 1 : Backend

```powershell
cd c:\Users\david\Documents\projetLight\server
npm run dev
```

Vous devriez voir :
```
🏡 ═══════════════════════════════════════════
   Darna Délices API Server
═══════════════════════════════════════════
🚀 Serveur démarré sur http://localhost:3000
📊 Base de données : PostgreSQL (Prisma ORM)
🌍 Environnement : development
🔒 Sécurité : Helmet + Rate Limiting activés
═══════════════════════════════════════════
```

### Terminal 2 : Frontend

```powershell
cd c:\Users\david\Documents\projetLight\client
npm run dev
```

L'application est maintenant accessible sur **http://localhost:5173** ! 🎉

---

## ✅ Vérification

### Vérifier que l'API fonctionne

```powershell
# Dans un nouveau terminal
curl http://localhost:3000/api/health
```

Vous devriez voir :
```json
{
  "status": "ok",
  "message": "Darna Délices API is running",
  "environment": "development",
  "database": "PostgreSQL",
  "timestamp": "2026-08-25T..."
}
```

### Vérifier Prisma Studio

```powershell
npx prisma studio
```

Cela ouvre une interface graphique pour explorer la base de données.

---

## 🚨 Problèmes Courants

### "Cannot connect to database"

**Cause** : PostgreSQL ne tourne pas ou les identifiants sont incorrects

**Solution** :

```powershell
# Vérifier que PostgreSQL tourne
Get-Service | Where-Object { $_.Name -like "*postgres*" }

# Si arrêté, le redémarrer
Start-Service postgresql-x64-16
```

### "FATAL: password authentication failed for user "postgres""

**Cause** : Mauvais mot de passe dans `DATABASE_URL`

**Solution** : Mettre à jour `.env` avec le bon mot de passe

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/darna_delices?schema=public"
```

### "database "darna_delices" does not exist"

**Cause** : La base de données n'a pas été créée

**Solution** : Créer la BD via pgAdmin ou psql (voir étape 2)

---

## 📊 Prisma Commands Utiles

```powershell
# Voir l'interface graphique Prisma Studio
npx prisma studio

# Voir le status des migrations
npx prisma migrate status

# Réinitialiser complètement (ATTENTION : données perdues !)
npx prisma migrate reset

# Voir le schéma
npx prisma db pull
```

---

## 🎯 Checklist Final

- [ ] PostgreSQL installé et en cours d'exécution
- [ ] BD `darna_delices` créée
- [ ] `.env` contient `DATABASE_URL` correct
- [ ] `npm install` dans `server/` réussi
- [ ] `npx prisma migrate dev --name init` réussi
- [ ] `npm run init-db` exécuté
- [ ] `npm run dev` démarre sans erreur
- [ ] `/api/health` répond correctement
- [ ] Frontend se charge sur `localhost:5173`
- [ ] Boutons sont cliquables (API fonctionne)

---

**C'est tout ! L'application fonctionne maintenant avec PostgreSQL et Prisma.** ✅
