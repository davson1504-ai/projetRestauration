# 🧪 Tests des Correctifs Backend

## Validation des 8 Correctifs Majeurs

Ce document permet de valider que tous les correctifs ont été correctement appliqués.

---

## ✅ Correctif 1 : Singleton DB & Suppression Imports Circulaires

### Test 1.1 : Singleton fonctionne

```powershell
cd server
npm run dev
```

**✅ Succès attendu** :
```
🗄️  Base de données connectée : ...database\darna.db
📊 Mode WAL activé
🚀 Serveur démarré sur http://localhost:3000
```

**❌ Échec si** : Erreur "Cannot find module" ou import circulaire

### Test 1.2 : Pas d'imports circulaires

Vérifiez manuellement :

```javascript
// ✅ Correct dans tous les fichiers routes/
import db from '../database/db.js';

// ❌ Incorrect (ancien code)
import { db } from '../server.js';
```

**Fichiers à vérifier** :
- [ ] `routes/auth.js`
- [ ] `routes/dishes.js`
- [ ] `routes/menu.js`
- [ ] `routes/orders.js`
- [ ] `routes/settings.js`
- [ ] `routes/admin.js`
- [ ] `middleware/auth.js`

---

## ✅ Correctif 2 : Transaction SQL dans Commandes

### Test 2.1 : Transaction fonctionne

**Cas nominal** :
```bash
POST http://localhost:3000/api/orders
Authorization: Bearer {token_client}
Content-Type: application/json

{
  "items": [
    { "dishId": 1, "quantity": 2, "selectedOptions": [] }
  ],
  "deliveryAddress": "123 Test St"
}
```

**✅ Succès attendu** : Commande créée + items insérés

**Vérification DB** :
```sql
SELECT COUNT(*) FROM orders WHERE id = ?;  -- 1
SELECT COUNT(*) FROM order_items WHERE order_id = ?;  -- 1
```

### Test 2.2 : Rollback en cas d'erreur

**Forcer une erreur** (plat inexistant) :
```json
{
  "items": [
    { "dishId": 99999, "quantity": 1, "selectedOptions": [] }
  ],
  "deliveryAddress": "Test"
}
```

**✅ Succès attendu** : Erreur 400 + **AUCUNE** ligne insérée

**Vérification** :
```sql
-- Aucune commande orpheline
SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 1;
```

---

## ✅ Correctif 3 : Validation Minimum Commande

### Test 3.1 : Paramètre min_order_cents respecté

1. **Configurer le minimum** :
   ```sql
   UPDATE settings SET value = '5000' WHERE key = 'min_order_cents';
   ```
   Ou via l'admin : `/admin/parametres` → `min_order_cents = 5000`

2. **Commander moins que 50 DH** :
   ```json
   {
     "items": [
       { "dishId": 5, "quantity": 1, "selectedOptions": [] }
     ],
     "deliveryAddress": "Test"
   }
   ```
   *(Zaalouk = 15 DH)*

**✅ Succès attendu** :
```json
{
  "error": "Montant minimum de commande non atteint",
  "details": "Minimum requis : 50.00 DH (actuellement : 15.00 DH)"
}
```

### Test 3.2 : Commande au-dessus du minimum

**Commander 65 DH** :
```json
{
  "items": [
    { "dishId": 1, "quantity": 1, "selectedOptions": [] }
  ],
  "deliveryAddress": "Test"
}
```
*(Couscous Royal = 65 DH)*

**✅ Succès attendu** : Commande créée (201)

---

## ✅ Correctif 4 : Vérification Disponibilité Plats

### Test 4.1 : Plat indisponible rejeté

1. **Rendre un plat indisponible** :
   ```sql
   UPDATE dishes SET is_available = 0 WHERE id = 1;
   ```
   Ou via admin : Cliquer "👁️ Masquer" sur un plat

2. **Essayer de le commander** :
   ```json
   {
     "items": [
       { "dishId": 1, "quantity": 1, "selectedOptions": [] }
     ],
     "deliveryAddress": "Test"
   }
   ```

**✅ Succès attendu** :
```json
{
  "error": "Le plat \"Couscous Royal\" n'est plus disponible"
}
```

### Test 4.2 : Plat disponible accepté

1. **Réactiver le plat** :
   ```sql
   UPDATE dishes SET is_available = 1 WHERE id = 1;
   ```

2. **Commander** : Doit réussir

---

## ✅ Correctif 5 : Fix Booléen `isAvailable`

### Test 5.1 : Masquer un plat

Via admin ou API :
```bash
PATCH http://localhost:3000/api/admin/dishes/1
Authorization: Bearer {token_admin}
Content-Type: multipart/form-data

isAvailable=0
```

**✅ Succès attendu** :
```sql
SELECT is_available FROM dishes WHERE id = 1;
-- Résultat : 0
```

### Test 5.2 : Activer un plat

```bash
PATCH http://localhost:3000/api/admin/dishes/1

isAvailable=1
```

**✅ Succès attendu** :
```sql
SELECT is_available FROM dishes WHERE id = 1;
-- Résultat : 1
```

### Test 5.3 : Valeurs variées

Tester avec :
- `isAvailable="0"` → doit donner `0` ✅
- `isAvailable="1"` → doit donner `1` ✅
- `isAvailable=false` → doit donner `0` ✅
- `isAvailable=true` → doit donner `1` ✅
- `isAvailable="false"` → doit donner `0` ✅
- `isAvailable="true"` → doit donner `1` ✅

**Vérification** :
```javascript
// Dans le code admin.js
const availableVal = (
  isAvailable === '1' || 
  isAvailable === 1 || 
  isAvailable === true || 
  isAvailable === 'true'
) ? 1 : 0;
```

---

## ✅ Correctif 6 : Résolution N+1

### Test 6.1 : Liste des plats optimisée

**Activer le logging SQL** (temporaire) :
```javascript
// Dans database/db.js (pour le test)
db.prepare = new Proxy(db.prepare, {
  apply(target, thisArg, args) {
    console.log('SQL:', args[0]);
    return Reflect.apply(target, thisArg, args);
  }
});
```

**Requête** :
```bash
GET http://localhost:3000/api/dishes
```

**✅ Succès attendu** : **1 seule requête SQL** (avec JOIN)

**❌ Échec si** : Plusieurs requêtes `SELECT * FROM dish_options WHERE dish_id = ?`

### Test 6.2 : Menu du jour optimisé

```bash
GET http://localhost:3000/api/menu-of-the-day
```

**✅ Succès attendu** : **1 seule requête SQL**

### Test 6.3 : Mes commandes optimisées

```bash
GET http://localhost:3000/api/orders/my-orders
Authorization: Bearer {token}
```

**✅ Succès attendu** : **2 requêtes SQL max** (orders + items bulk)

**❌ Échec si** : 1 + N requêtes (N = nombre de commandes)

### Test 6.4 : Admin commandes optimisées

```bash
GET http://localhost:3000/api/admin/orders
Authorization: Bearer {token_admin}
```

**✅ Succès attendu** : **2 requêtes SQL max**

---

## ✅ Correctif 7 : Sécurité (Helmet + Rate Limiting)

### Test 7.1 : Helmet actif

```bash
curl -I http://localhost:3000/api/health
```

**✅ Succès attendu** - En-têtes présents :
```
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-Download-Options: noopen
...
```

### Test 7.2 : Rate Limiting Auth

**Script de test** :
```bash
# Boucle 12 tentatives de connexion
for i in {1..12}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"phone":"+212600000001","password":"mauvais"}'
  echo "Tentative $i"
done
```

**✅ Succès attendu** :
- Tentatives 1-10 : Erreur 401 "mot de passe incorrect"
- Tentatives 11-12 : Erreur 429 "Trop de tentatives"

### Test 7.3 : JWT_SECRET validation

**Test en production** :
```powershell
$env:NODE_ENV="production"
$env:JWT_SECRET=""
npm start
```

**✅ Succès attendu** : Serveur refuse de démarrer
```
❌ ERREUR FATALE : JWT_SECRET non défini en production !
```

---

## ✅ Correctif 8 : Gestion Erreurs Globale

### Test 8.1 : Erreur capturée

**Forcer une erreur** :
```bash
GET http://localhost:3000/api/dishes/abc
```

**✅ Succès attendu** :
- Statut HTTP : 500
- JSON : `{ "error": "..." }`
- **Pas de crash du serveur**

### Test 8.2 : Erreur non capturée

**Ajouter temporairement une erreur** :
```javascript
// Dans une route
router.get('/test-error', (req, res) => {
  throw new Error('Test erreur');
});
```

**✅ Succès attendu** :
- Erreur interceptée par le middleware global
- Serveur continue de fonctionner
- Log dans la console

---

## 📊 Récapitulatif des Tests

| # | Correctif | Test | Résultat |
|---|-----------|------|----------|
| 1 | Singleton DB | Démarrage | [ ] |
| 1 | Imports circulaires | Vérification manuelle | [ ] |
| 2 | Transaction SQL | Commande normale | [ ] |
| 2 | Transaction SQL | Rollback erreur | [ ] |
| 3 | Minimum commande | Rejet si < min | [ ] |
| 3 | Minimum commande | Acceptation si >= min | [ ] |
| 4 | Disponibilité plat | Rejet si indisponible | [ ] |
| 4 | Disponibilité plat | Acceptation si disponible | [ ] |
| 5 | Booléen isAvailable | isAvailable="0" → 0 | [ ] |
| 5 | Booléen isAvailable | isAvailable="1" → 1 | [ ] |
| 6 | Résolution N+1 | Liste plats (1 requête) | [ ] |
| 6 | Résolution N+1 | Menu jour (1 requête) | [ ] |
| 6 | Résolution N+1 | Mes commandes (2 requêtes) | [ ] |
| 6 | Résolution N+1 | Admin commandes (2 requêtes) | [ ] |
| 7 | Helmet | En-têtes sécurisés | [ ] |
| 7 | Rate Limiting | Blocage après 10 tentatives | [ ] |
| 7 | JWT_SECRET | Validation en prod | [ ] |
| 8 | Gestion erreurs | Erreur capturée | [ ] |
| 8 | Gestion erreurs | Pas de crash | [ ] |

---

## 🎯 Validation Finale

**Tous les tests passent** : ✅ Backend Production Ready

**Au moins 1 échec** : ⚠️ Vérifier les fichiers modifiés

---

## 🔧 Outils de Test Recommandés

- **Postman** : Tests API complets
- **curl** : Tests rapides en ligne de commande
- **DB Browser for SQLite** : Vérification données
- **VS Code + REST Client** : Tests intégrés

---

**Tests effectués le** : _______________  
**Par** : _______________  
**Statut** : ☐ Réussi ☐ Échoué
