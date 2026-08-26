# ⚡ Quick Start - 5 minutes

**Lancez l'application en 5 minutes**

---

## 1️⃣ Installer PostgreSQL (2 min)

### Windows
```powershell
# Télécharger depuis :
# https://www.postgresql.org/download/windows/

# Ou avec Chocolatey :
choco install postgresql

# Ou avec Docker :
docker run -d --name postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16
```

---

## 2️⃣ Setup Automatisé (3 min)

```powershell
cd c:\Users\david\Documents\projetLight\server

# Exécuter le script
.\setup.ps1

# ✅ Cela fait tout :
# - Installe les dépendances
# - Génère les migrations Prisma
# - Crée les données de démo
```

---

## 3️⃣ Lancer l'Application

### Terminal 1 : Backend
```powershell
npm run dev
```

### Terminal 2 : Frontend
```powershell
cd ../client
npm run dev
```

---

## 4️⃣ Ouvrir dans le Navigateur

```
http://localhost:5173
```

✅ **C'est tout ! L'application fonctionne !**

---

## 📊 Comptes de Test

| Rôle | Téléphone | Mot de passe |
|------|-----------|-------------|
| Admin | `+212600000001` | `Admin123!` |
| Client | `+212600000002` | `Client123!` |

---

## 🔍 Vérifier que tout Fonctionne

### Option 1 : Via le Navigateur
- Allez sur http://localhost:5173
- Essayez de vous connecter avec un compte test

### Option 2 : Via l'API
```powershell
curl http://localhost:3000/api/health
```

**Réponse attendue** :
```json
{
  "status": "ok",
  "message": "Darna Délices API is running",
  "database": "PostgreSQL"
}
```

---

## 🛠️ Outils Utiles

### Voir la Base de Données
```powershell
npx prisma studio
```
Ouvre http://localhost:5555 (interface graphique)

### Réinitialiser les Données
```powershell
npx prisma migrate reset
```

---

## 🚀 Vous Êtes Prêt !

| Étape | Action | Temps |
|-------|--------|-------|
| 1 | Installer PostgreSQL | 2 min |
| 2 | Exécuter `.\setup.ps1` | 3 min |
| 3 | Lancer les serveurs | 1 min |
| **Total** | | **6 min** |

---

## 📚 Besoin de Plus d'Info ?

- **Setup Détaillé** : [`server/SETUP_POSTGRESQL.md`](server/SETUP_POSTGRESQL.md)
- **Guide Complet** : [`MIGRATION_POSTGRESQL.md`](MIGRATION_POSTGRESQL.md)
- **Guide de Test** : [`TEST_COMPLETE_APP.md`](TEST_COMPLETE_APP.md)
- **Commandes Utiles** : [`COMMANDES_UTILES.md`](COMMANDES_UTILES.md)
- **Index Complet** : [`📚_INDEX_DOCUMENTATION.md`](📚_INDEX_DOCUMENTATION.md)

---

**C'est tout ! 🎉 Profitez de l'application !**
