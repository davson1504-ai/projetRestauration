# 🧪 Guide de Test Complet - Application Darna Délices

**Objective** : Vérifier que l'application fonctionne correctement avec PostgreSQL et Prisma

---

## ✅ Checklist Pre-Test

Avant de commencer, s'assurer que :

- [ ] PostgreSQL est installé et en cours d'exécution
- [ ] BD `darna_delices` existe
- [ ] `.env` est configuré avec `DATABASE_URL`
- [ ] `npm install` a réussi dans le dossier `server/`
- [ ] Migrations Prisma ont été appliquées (`npx prisma migrate dev --name init`)
- [ ] Données de démo ont été initialisées (`npm run init-db`)

---

## 🚀 Étape 1 : Démarrer les Serveurs

### Terminal 1 : Backend

```powershell
cd c:\Users\david\Documents\projetLight\server
npm run dev
```

**Résultat attendu** :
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

**✅ Le backend est prêt !**

### Terminal 2 : Frontend

```powershell
cd c:\Users\david\Documents\projetLight\client
npm run dev
```

**Résultat attendu** :
```
VITE v5.4.21  ready in 869 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

**✅ Le frontend est prêt !**

---

## 🧪 Étape 2 : Tester l'API Health Check

Ouvrir un **nouveau terminal** :

```powershell
curl http://localhost:3000/api/health
```

**Réponse attendue** :
```json
{
  "status": "ok",
  "message": "Darna Délices API is running",
  "environment": "development",
  "database": "PostgreSQL",
  "timestamp": "2026-08-25T10:30:45.123Z"
}
```

✅ **API répond correctement**

---

## 🧪 Étape 3 : Tester l'Application dans le Navigateur

### Ouvrir l'Application

1. Aller sur **http://localhost:5173**
2. Vous devriez voir la page d'accueil "Chop & Spice"

### Page d'Accueil

- ✅ Header affiche le logo et le menu
- ✅ Navigation : "Nos Plats", "Snacks", "Boissons", "Menu du Jour", "Contact"
- ✅ Footer affiche les infos de contact

### Tester le Menu

1. Cliquer sur **"Nos Plats"**
2. Devrait afficher une liste de plats (6 plats marocains)

**Données attendues** :
- Couscous Royal (65 DH)
- Tajine aux Pruneaux (55 DH)
- Pastilla au Poulet (45 DH)
- Harira Marocaine (20 DH)
- Zaalouk (15 DH)
- Cornes de Gazelle (30 DH)

✅ **Plats chargés depuis PostgreSQL**

---

## 🧪 Étape 4 : Tester l'Authentification

### S'Inscrire

1. Cliquer sur **"Connexion"** (coin haut droit)
2. Cliquer sur **"S'inscrire"**
3. Remplir le formulaire :
   - Téléphone : `+212600001234`
   - Mot de passe : `MyPassword123`
   - Prénom : `Test`
   - Nom : `User`
4. Cliquer **"S'inscrire"**

**Résultat attendu** :
- ✅ Compte créé
- ✅ Redirection vers dashboard
- ✅ Token JWT sauvegardé en localStorage

### Se Connecter

1. Se déconnecter (si nécessaire)
2. Cliquer sur **"Connexion"**
3. Utiliser les identifiants de test :
   - Téléphone : `+212600000001` (Admin)
   - Mot de passe : `Admin123!`
4. Cliquer **"Se connecter"**

**Résultat attendu** :
- ✅ Connexion réussie
- ✅ Redirection vers page utilisateur
- ✅ Token JWT sauvegardé

✅ **Authentification fonctionne**

---

## 🧪 Étape 5 : Tester les Plats et Panier

### Ajouter un Plat au Panier

1. Aller sur **"Nos Plats"**
2. Cliquer sur un plat (ex: "Couscous Royal")
3. Cliquer **"Ajouter au panier"**
4. Le panier devrait afficher `1` article

### Vérifier le Panier

1. Cliquer sur l'icône panier (coin haut droit)
2. Devrait afficher :
   - Le plat ajouté
   - La quantité
   - Le prix

✅ **Panier fonctionne**

---

## 🧪 Étape 6 : Tester les Commandes

### Créer une Commande

1. Aller au panier
2. Cliquer **"Commander"**
3. Remplir l'adresse de livraison
4. Cliquer **"Confirmer la commande"**

**Résultat attendu** :
- ✅ Page de confirmation
- ✅ Numéro de commande généré
- ✅ Commande visible dans "Mes Commandes"

### Vérifier dans Mes Commandes

1. Cliquer sur **"Mes Commandes"** (profil)
2. Devrait afficher la commande créée

✅ **Commandes fonctionnent**

---

## 🧪 Étape 7 : Tester le Panel Admin

### Accès Admin

1. Se connecter avec : `+212600000001` / `Admin123!`
2. Cliquer sur **"Admin Portal"** (si visible) ou accéder directement :
   - URL : `http://localhost:5173/admin`

### Dashboard Admin

**Vérifier que le dashboard affiche** :
- ✅ Total Sales (total des ventes)
- ✅ Number of Orders (nombre de commandes)
- ✅ Number of Customers (nombre de clients)
- ✅ Graphique Sales Overview
- ✅ Live Orders

### Gestion des Plats (Dish Catalog)

1. Cliquer sur **"Dish Catalog"**
2. Voir la liste des plats avec :
   - Nom, description, prix
   - Image
   - Bouton "Ajouter"
   - Bouton "Modifier"
   - Bouton "Supprimer"
   - **Bouton 📢 "Notifier les clients"** (nouvelle feature !)

### Test : Ajouter un Nouveau Plat

1. Cliquer **"Ajouter un plat"**
2. Remplir le formulaire :
   - Nom : "Tagine de Poulet"
   - Description : "Tagine traditionnel"
   - Prix : "50 DH"
   - Image : sélectionner une image
3. **Cocher la checkbox** ✓ "Informer les clients par Email et WhatsApp"
4. Cliquer **"Créer"**

**Résultat attendu** :
- ✅ Plat créé et ajouté à la liste
- ✅ Notification Email envoyée (si configurée)
- ✅ Notification WhatsApp envoyée (si configurée)

### Test : Notifier les Clients Manuellement

1. Sur un plat existant, cliquer le bouton **📢 "Notifier les clients"**
2. Une fenêtre popup affiche :
   - Nombre d'emails envoyés ✅
   - Nombre d'SMS WhatsApp envoyés ✅
   - Erreurs (le cas échéant)

✅ **Admin Panel fonctionne**

---

## 🧪 Étape 8 : Tester avec Prisma Studio

### Ouvrir Prisma Studio

Dans le terminal backend, arrêter le serveur (Ctrl+C) et exécuter :

```powershell
npx prisma studio
```

Cela ouvre une interface graphique sur **http://localhost:5555**

### Vérifier les Données

**Tables à vérifier** :
- ✅ `users` - Admin + clients créés
- ✅ `dishes` - 6 plats + nouveau plat ajouté
- ✅ `orders` - Commandes créées
- ✅ `order_items` - Items de commandes
- ✅ `settings` - Paramètres de la boutique
- ✅ `menu_planning` - Menu du jour

**Ajouter manuellement une donnée** :
1. Cliquer sur une table
2. Cliquer **"Add record"**
3. Remplir les champs
4. Sauvegarder

✅ **Base de données PostgreSQL fonctionne**

---

## 📊 Tests Avancés

### Test : Vérifier les Relations Prisma

```powershell
# Dans le terminal, exécuter des requêtes Prisma
npx prisma db execute --stdin

# Exemples de requêtes
SELECT u.phone, COUNT(o.id) as order_count 
FROM users u 
LEFT JOIN orders o ON u.id = o.user_id 
GROUP BY u.id;
```

### Test : Vérifier les Migrations

```powershell
# Voir le status des migrations
npx prisma migrate status

# Voir l'historique
prisma/migrations/
```

### Test : Performances

1. Ajouter 100 plats (script test)
2. Vérifier que la liste se charge rapidement
3. Vérifier les logs Prisma pour les requêtes

---

## 🚨 Troubleshooting

### "Cannot GET /api/dishes"

**Cause** : API ne répond pas

**Solution** :
```powershell
# Vérifier que le serveur tourne
curl http://localhost:3000/api/health

# Redémarrer le serveur
npm run dev
```

### "Cannot connect to database"

**Cause** : PostgreSQL ne tourne pas ou DATABASE_URL incorrect

**Solution** :
```powershell
# Vérifier PostgreSQL
Get-Service | Where-Object { $_.Name -like "*postgres*" }

# Vérifier .env
cat .env | grep DATABASE_URL
```

### "Plats ne s'affichent pas"

**Cause** : Données de démo non initialisées

**Solution** :
```powershell
npm run init-db
```

### "Erreur lors de la création d'une commande"

**Cause** : Quelque chose ne va pas avec l'API orders

**Solution** :
```powershell
# Vérifier les logs dans le terminal backend
# Chercher les erreurs

# Essayer Prisma Studio
npx prisma studio
```

---

## ✅ Checklist de Test Finale

- [ ] Backend démarre sur `localhost:3000`
- [ ] Frontend démarre sur `localhost:5173`
- [ ] `/api/health` répond correctement
- [ ] Plats se chargent depuis la BD
- [ ] Authentification fonctionne (register + login)
- [ ] Panier fonctionne
- [ ] Commandes peuvent être créées
- [ ] Admin Panel accessible
- [ ] Nouveau plat peut être créé
- [ ] Notification peut être envoyée (bouton 📢)
- [ ] Prisma Studio fonctionne
- [ ] Toutes les tables PostgreSQL contiennent les données

---

## 📈 Résultats Attendus

**Après ces tests, vous devriez avoir** :

✅ Application entièrement fonctionnelle  
✅ PostgreSQL + Prisma en production  
✅ Authentification sécurisée (JWT)  
✅ Gestion des commandes complète  
✅ Admin Panel avec notifications  
✅ Pas de dépendances natives (meilleur déploiement)  

---

## 🎯 Prochaines Étapes

1. ✅ Tester l'application complète (ce guide)
2. ⏳ Configurer les emails (Gmail + Nodemailer)
3. ⏳ Configurer WhatsApp (Twilio)
4. ⏳ Déployer en production (Heroku, Railway, etc.)

---

**Vous avez réussi la migration complète ! 🎉**
