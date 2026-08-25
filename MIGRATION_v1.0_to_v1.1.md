# 🔄 Migration Backend v1.0 → v1.1

Guide de migration en **5 minutes** depuis la version 1.0.0 vers 1.1.0.

---

## ⚡ Migration Express (Production Ready)

### Étape 1 : Sauvegarder la Base de Données (30 secondes)

```powershell
cd c:\Users\david\Documents\projetLight\server\database
Copy-Item darna.db darna.db.backup
```

✅ Backup créé : `darna.db.backup`

---

### Étape 2 : Installer les Nouvelles Dépendances (2 minutes)

```powershell
cd c:\Users\david\Documents\projetLight\server
npm install helmet express-rate-limit
```

**Sortie attendue** :
```
added 2 packages, and audited X packages in Xs
```

---

### Étape 3 : Vérifier les Variables d'Environnement (30 secondes)

Ouvrir `server/.env` et vérifier :

```env
PORT=3000
JWT_SECRET=darna_delices_super_secret_jwt_key_2024_changez_moi_en_prod
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

✅ **IMPORTANT** : Si vous déployez en production, changez `JWT_SECRET` !

---

### Étape 4 : Démarrer le Serveur (30 secondes)

```powershell
cd server
npm run dev
```

**Sortie attendue** :
```
🗄️  Base de données connectée : ...\database\darna.db
📊 Mode WAL activé
🏡 ═══════════════════════════════════════════
   Darna Délices API Server
═══════════════════════════════════════════
🚀 Serveur démarré sur http://localhost:3000
📊 Base de données : ...\darna.db
🌍 Environnement : development
🔒 Sécurité : Helmet + Rate Limiting activés
═══════════════════════════════════════════
```

✅ Si vous voyez ce message, la migration est **réussie** !

---

### Étape 5 : Tester Rapidement (1 minute)

#### Test 1 : API fonctionne

```powershell
curl http://localhost:3000/api/health
```

**Réponse attendue** :
```json
{
  "status": "ok",
  "message": "Darna Délices API is running",
  "environment": "development",
  "timestamp": "2024-08-24T..."
}
```

#### Test 2 : Helmet actif

```powershell
curl -I http://localhost:3000/api/health
```

**Chercher dans les en-têtes** :
```
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
```

✅ Si présents, Helmet fonctionne !

#### Test 3 : Frontend toujours compatible

Dans un nouveau terminal :

```powershell
cd c:\Users\david\Documents\projetLight\client
npm run dev
```

Ouvrir : http://localhost:5173

✅ L'application doit fonctionner normalement !

---

## 🎯 C'est Tout !

Votre backend est maintenant **v1.1.0** avec :

✅ Sécurité renforcée  
✅ Performance optimisée  
✅ Transactions atomiques  
✅ Gestion erreurs globale  

---

## ❓ Que Faire en Cas de Problème

### Problème 1 : Erreur `Cannot find module 'helmet'`

**Solution** :
```powershell
cd server
npm install
```

---

### Problème 2 : Le serveur ne démarre pas

**Vérifier** :
```powershell
# 1. Port disponible
netstat -ano | findstr :3000

# 2. Variables d'env
cat .env

# 3. Dépendances installées
npm list helmet express-rate-limit
```

**Solution** :
- Si port occupé : changer `PORT` dans `.env`
- Si dépendances manquantes : `npm install`

---

### Problème 3 : Base de données corrompue

**Restaurer le backup** :
```powershell
cd server\database
Copy-Item darna.db.backup darna.db -Force
```

Puis relancer : `npm run dev`

---

### Problème 4 : Frontend ne se connecte pas à l'API

**Vérifier CORS** dans `server/.env` :
```env
CLIENT_URL=http://localhost:5173
```

Redémarrer le serveur : `npm run dev`

---

## 🧪 Tests de Validation

Pour valider que tous les correctifs fonctionnent :

1. **Consulter** : [server/TEST_CORRECTIFS.md](./server/TEST_CORRECTIFS.md)
2. **Exécuter** les 19 tests de validation
3. **Vérifier** que tout est ✅

---

## 📊 Comparaison v1.0 vs v1.1

| Fonctionnalité | v1.0 | v1.1 |
|----------------|------|------|
| Imports circulaires | ❌ | ✅ Corrigé |
| Requêtes N+1 | ❌ | ✅ Optimisé |
| Transactions SQL | ❌ | ✅ Atomiques |
| Rate Limiting | ❌ | ✅ Activé |
| Helmet | ❌ | ✅ Activé |
| Validation minimum | ❌ | ✅ Implémenté |
| Bug `isAvailable` | ❌ | ✅ Corrigé |
| Gestion erreurs | Basique | ✅ Globale |
| Service prod | ❌ | ✅ Configuré |

---

## 🚀 Déploiement en Production

### Avant de déployer :

1. **Changer JWT_SECRET** dans `.env` :
   ```env
   JWT_SECRET=un_secret_tres_long_et_aleatoire_genere_avec_node_crypto
   ```

2. **Définir NODE_ENV** :
   ```env
   NODE_ENV=production
   ```

3. **Builder le frontend** :
   ```powershell
   cd client
   npm run build
   ```

4. **Démarrer en production** :
   ```powershell
   cd server
   npm start
   ```

Le serveur servira automatiquement le frontend buildé !

---

## 📚 Documentation Complète

- **[BACKEND_REFACTORING_SUMMARY.md](./BACKEND_REFACTORING_SUMMARY.md)** : Vue d'ensemble
- **[server/CHANGELOG_BACKEND.md](./server/CHANGELOG_BACKEND.md)** : Détails des correctifs
- **[server/TEST_CORRECTIFS.md](./server/TEST_CORRECTIFS.md)** : Tests de validation
- **[server/INSTALL_UPDATES.md](./server/INSTALL_UPDATES.md)** : Guide d'installation

---

## ✅ Checklist Post-Migration

- [ ] Backup DB créé
- [ ] Dépendances installées (`helmet`, `express-rate-limit`)
- [ ] Serveur démarre sans erreur
- [ ] `/api/health` retourne 200
- [ ] En-têtes Helmet présents
- [ ] Frontend fonctionne normalement
- [ ] Connexion/inscription testées
- [ ] Commande testée

**Tout est coché ?** 🎉 Migration réussie !

---

## 🎓 Apprendre les Nouveautés

### Transactions SQL

```javascript
// Maintenant toutes les commandes utilisent des transactions
const createOrder = db.transaction(() => {
  const orderId = insertOrder();
  insertItems(orderId);
});

createOrder();  // Atomique : tout ou rien
```

### Requêtes Optimisées

```javascript
// Plus de boucles pour récupérer les options
// Une seule requête avec json_group_array
const dishes = db.prepare(`
  SELECT d.*, json_group_array(...) as options
  FROM dishes d
  LEFT JOIN dish_options do ON d.id = do.dish_id
  GROUP BY d.id
`).all();
```

### Rate Limiting

```javascript
// Automatiquement appliqué
// Max 10 connexions / 15 min
POST /api/auth/login
```

---

## 🏆 Félicitations !

Votre backend **Darna Délices** est maintenant :

✅ **Plus sécurisé** (Helmet + Rate Limiting)  
✅ **Plus rapide** (N+1 éliminé)  
✅ **Plus fiable** (Transactions atomiques)  
✅ **Production Ready**  

---

**Migration v1.0 → v1.1 terminée avec succès ! 🚀**

Version : 1.1.0  
Date : 2024-08-24  
Temps de migration : ~5 minutes
