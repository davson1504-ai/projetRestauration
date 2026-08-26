# 🚀 Démarrage Rapide - Darna Délices

## Option 1 : Démarrage Automatique (Recommandé)

Ouvrez PowerShell dans le dossier `projetLight` et exécutez :

```powershell
.\start-all.ps1
```

Ce script va :
- ✅ Démarrer PostgreSQL avec Docker
- ✅ Créer et initialiser la base de données
- ✅ Démarrer le backend (port 3000)
- ✅ Démarrer le frontend (port 5173)

Ensuite, ouvrez votre navigateur sur **http://localhost:5173**

---

## Option 2 : Démarrage Manuel

### Étape 1 : Démarrer PostgreSQL

```powershell
.\start-postgres.ps1
```

### Étape 2 : Initialiser la base de données (première fois seulement)

```powershell
.\init-database.ps1
```

### Étape 3 : Démarrer le backend

Ouvrez un terminal PowerShell :

```powershell
cd server
npm run dev
```

### Étape 4 : Démarrer le frontend

Ouvrez un AUTRE terminal PowerShell :

```powershell
cd client
npm run dev
```

### Étape 5 : Ouvrir l'application

Ouvrez votre navigateur sur **http://localhost:5173**

---

## 🔍 Vérifications

### Vérifier que PostgreSQL tourne

```powershell
docker ps
```

Vous devez voir un conteneur `darna-postgres` avec le statut `Up`.

### Vérifier que le backend répond

```powershell
curl http://localhost:3000/api/health
```

Réponse attendue :
```json
{
  "status": "ok",
  "message": "Darna Délices API is running",
  "environment": "development",
  "database": "PostgreSQL"
}
```

### Vérifier que le frontend répond

Ouvrez http://localhost:5173 dans votre navigateur.

---

## ❌ Résolution des problèmes

### Problème : "ECONNREFUSED" ou "Database connection failed"

**Cause :** PostgreSQL n'est pas démarré

**Solution :**
```powershell
.\start-postgres.ps1
```

### Problème : "EADDRINUSE: address already in use :::3000"

**Cause :** Un ancien serveur Node.js tourne encore

**Solution :**
```powershell
# Tuer tous les processus Node.js
Get-Process node | Stop-Process -Force

# Redémarrer le backend
cd server
npm run dev
```

### Problème : "Port 5432 already in use"

**Cause :** PostgreSQL tourne déjà ou un autre service utilise le port

**Solution :**
```powershell
# Vérifier si le conteneur existe
docker ps -a | findstr darna-postgres

# Si oui, démarrer le conteneur existant
docker start darna-postgres

# Si un autre service utilise le port, trouvez-le et arrêtez-le
netstat -ano | findstr :5432
```

### Problème : Les pages sont vides (juste header + footer)

**Cause :** Le backend ne répond pas

**Solution :**
1. Vérifiez que PostgreSQL tourne : `docker ps`
2. Vérifiez que le backend tourne : `curl http://localhost:3000/api/health`
3. Si ça ne marche pas, consultez les logs du backend dans le terminal

---

## 🛑 Arrêter l'application

### Arrêter les serveurs Node.js

Appuyez sur `Ctrl+C` dans chaque terminal où `npm run dev` tourne.

### Arrêter PostgreSQL

```powershell
docker stop darna-postgres
```

### Tout arrêter en une commande

```powershell
Get-Process node | Stop-Process -Force; docker stop darna-postgres
```

---

## 📊 URLs de l'application

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:5173 | Interface utilisateur React |
| **Backend API** | http://localhost:3000 | API REST Node.js |
| **Health Check** | http://localhost:3000/api/health | Vérification du serveur |
| **PostgreSQL** | localhost:5432 | Base de données (user: postgres, pass: postgres) |

---

## 🧪 Données de test

Après l'initialisation, vous aurez :

**Admin :**
- Téléphone : `+212600000001`
- Mot de passe : `Admin@123`

**Client test :**
- Téléphone : `+212611111111`
- Mot de passe : `Client@123`

---

## 📝 Commandes utiles

```powershell
# Voir les logs PostgreSQL
docker logs darna-postgres

# Se connecter à PostgreSQL
docker exec -it darna-postgres psql -U postgres -d darna_delices

# Voir les tables
docker exec -it darna-postgres psql -U postgres -d darna_delices -c "\dt"

# Réinitialiser complètement la base de données
docker stop darna-postgres
docker rm darna-postgres
.\init-database.ps1
```

---

## 🎯 Prochaines étapes

1. **Tester l'application** - Parcourez toutes les pages
2. **Tester les commandes** - Créez une commande en tant que client
3. **Tester l'admin** - Ajoutez des plats, gérez les commandes
4. **Configurer les notifications** - Modifiez le `.env` avec vos vraies credentials (Email, WhatsApp)

---

**Bon développement ! 🚀**
