# Guide de Test - Fonctionnalités Admin

Ce document décrit comment tester toutes les nouvelles fonctionnalités d'administration de Darna Délices.

## 🚀 Prérequis

### 1. Installation des dépendances
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Migration de la base de données (si existante)
Si vous avez déjà une base de données, exécutez le script de migration :
```bash
cd server
node migrate-settings.js
```

### 3. Démarrage des serveurs

**Terminal 1 - Backend :**
```bash
cd server
npm run dev
```
Le serveur démarre sur http://localhost:3000

**Terminal 2 - Frontend :**
```bash
cd client
npm run dev
```
L'application démarre sur http://localhost:5173

---

## 📋 Tests à Effectuer

### ✅ Test 1 : Gestion des Plats avec Upload d'Images

#### Backend
1. **Créer un plat avec image**
   - Connexion admin : `+212600000001` / `Admin123!`
   - Aller sur `/admin/plats`
   - Cliquer sur "➕ Ajouter un plat"
   - Remplir le formulaire :
     - Nom : `Tajine de Poulet`
     - Description : `Délicieux tajine mijoté avec citron confit`
     - Prix : `4500` (= 45,00 DH)
     - Catégorie : Sélectionner "Plats principaux"
     - Image : Télécharger une photo de plat
   - **Vérification** : L'aperçu de l'image s'affiche immédiatement
   - Cliquer sur "Créer"
   - **Résultat attendu** : Plat créé avec succès, image visible dans la liste

2. **Modifier un plat existant**
   - Cliquer sur "✏️ Modifier" sur un plat
   - **Vérification** : L'image existante est prévisualisée
   - Changer l'image ou modifier le prix
   - Cliquer sur "Modifier"
   - **Résultat attendu** : Modifications sauvegardées

3. **Activer/Désactiver un plat**
   - Cliquer sur "👁️ Masquer" ou "✅ Activer"
   - **Résultat attendu** : Le badge "Indisponible" apparaît/disparaît

4. **Supprimer un plat**
   - Cliquer sur l'icône 🗑️
   - Confirmer la suppression
   - **Résultat attendu** : Plat supprimé de la liste

#### Frontend Client
1. Aller sur `/menu`
2. **Vérification** : Les plats avec images uploadées s'affichent correctement
3. En cas d'image manquante : Un placeholder SVG avec emoji 🍽️ s'affiche

---

### ✅ Test 2 : Gestion des Horaires & Paramètres

#### Configuration des Horaires
1. Aller sur `/admin/parametres`
2. Section **🕒 Horaires** :
   - Modifier "Heure d'ouverture" : `08:00`
   - Modifier "Heure de fermeture" : `22:00`
   - Cliquer sur "💾 Enregistrer les modifications"
   - **Résultat attendu** : Message de succès "✅ Paramètres enregistrés avec succès !"

#### Override Manuel du Statut
3. Section **🎛️ Statut d'ouverture manuel** :
   - **Test A - Automatique** :
     - Cliquer sur "⚙️ Automatique"
     - Enregistrer
     - Aller sur la page d'accueil `/`
     - **Vérification** : Le badge affiche "Ouvert" si l'heure actuelle est entre 08:00-22:00, sinon "Fermé"
   
   - **Test B - Forcer Ouvert** :
     - Retourner sur `/admin/parametres`
     - Cliquer sur "✅ Forcer Ouvert"
     - Enregistrer
     - Aller sur `/`
     - **Vérification** : Le badge affiche toujours "🟢 Ouvert maintenant" (même en dehors des horaires)
   
   - **Test C - Forcer Fermé** :
     - Retourner sur `/admin/parametres`
     - Cliquer sur "❌ Forcer Fermé"
     - Enregistrer
     - Aller sur `/`
     - **Vérification** : Le badge affiche toujours "🔴 Fermé actuellement" (même pendant les horaires)

#### Configuration de la Devise
4. Section **🚚 Livraison & Commandes** :
   - Changer "Devise" de "DH" vers "FCFA"
   - Modifier "Commande minimum" : `10000` (= 100,00 FCFA)
   - Enregistrer
   - Aller sur `/menu`
   - **Vérification** : Les prix s'affichent maintenant avec "FCFA" au lieu de "DH"

#### Configuration WhatsApp
5. Section **📱 Contact** :
   - Modifier "Numéro WhatsApp" : Votre numéro réel de test
   - Enregistrer
   - Tester une commande client
   - **Vérification** : Le lien WhatsApp pointe vers le bon numéro

---

### ✅ Test 3 : Badge Ouvert/Fermé Dynamique

#### Header (Desktop & Mobile)
1. **Vérification Desktop** :
   - Sur n'importe quelle page, regarder en haut entre le logo et le menu
   - **Si ouvert** : Badge vert avec animation ping "Ouvert"
   - **Si fermé** : Badge rouge statique "Fermé"

2. **Vérification Mobile** :
   - Réduire la fenêtre ou utiliser le mode responsive
   - Ouvrir le menu hamburger
   - **Vérification** : Le badge apparaît en haut du menu mobile

#### Page d'Accueil
3. Aller sur `/`
4. Scroller jusqu'à la section "Horaires d'ouverture"
5. **Vérifications** :
   - Badge en temps réel ("🟢 Ouvert maintenant" ou "🔴 Fermé actuellement")
   - Affichage des horaires configurés
   - Si fermé : Message "💡 Nous ouvrons à XX:XX"

#### Rafraîchissement Automatique
6. Laisser la page ouverte pendant 1-2 minutes
7. **Vérification** : Le statut se met à jour automatiquement (refresh toutes les 60 secondes)

---

### ✅ Test 4 : Images Dynamiques sur Menu Client

#### Menu Complet
1. Aller sur `/menu`
2. **Vérifications** :
   - ✅ Les plats avec images uploadées s'affichent
   - ✅ Les plats sans image affichent un placeholder SVG propre
   - ✅ Le filtre par catégorie fonctionne
   - ✅ Les badges de catégorie s'affichent sur les images

#### Menu du Jour
2. Aller sur `/menu-du-jour`
3. **Vérifications** :
   - ✅ Les plats programmés s'affichent avec leurs images
   - ✅ Les prix utilisent la devise configurée
   - ✅ Les options de plats sont visibles

#### Test de Robustesse
4. **Simuler une image cassée** :
   - Ouvrir DevTools (F12)
   - Network → Bloquer les requêtes vers `/uploads/`
   - Recharger la page
   - **Résultat attendu** : Les placeholders SVG s'affichent proprement

---

## 🔍 Vérifications Backend

### API Endpoints

#### 1. Upload d'Image
```bash
# Tester l'upload (depuis Postman ou curl)
curl -X POST http://localhost:3000/api/admin/dishes \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "name=Test Dish" \
  -F "priceCents=3000" \
  -F "category=Entrées" \
  -F "image=@/path/to/image.jpg"
```

**Résultat attendu** : 
- Code 201
- Fichier créé dans `server/uploads/dish-XXXXXXX.jpg`
- Champ `image_path` dans la réponse : `/uploads/dish-XXXXXXX.jpg`

#### 2. Récupération des Paramètres
```bash
curl http://localhost:3000/api/settings
```

**Résultat attendu** :
```json
{
  "shop_name": "Darna Délices",
  "opening_time": "08:00",
  "closing_time": "22:00",
  "is_open_override": "",
  "currency": "DH",
  "min_order_cents": "5000",
  ...
}
```

#### 3. Mise à Jour des Paramètres
```bash
curl -X PATCH http://localhost:3000/api/admin/settings \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"is_open_override":"open","currency":"FCFA"}'
```

**Résultat attendu** :
- Code 200
- Message : `"Paramètres mis à jour avec succès"`

---

## 🐛 Tests d'Erreurs

### 1. Upload de Fichier Invalide
- Essayer d'uploader un `.txt` ou `.pdf`
- **Résultat attendu** : Erreur "Type de fichier non supporté"

### 2. Fichier Trop Grand
- Essayer d'uploader une image > 5MB
- **Résultat attendu** : Erreur de taille de fichier

### 3. Paramètres Invalides
- Envoyer un prix négatif
- **Résultat attendu** : Erreur "Prix invalide"

### 4. Accès Non Autorisé
- Se connecter comme client (non admin)
- Essayer d'accéder à `/admin`
- **Résultat attendu** : Redirection ou erreur 403

---

## ✅ Checklist Complète

### Backend
- [ ] Multer accepte jpg/jpeg/png/webp/gif
- [ ] Fichiers sauvegardés dans `server/uploads/`
- [ ] Noms de fichiers uniques (timestamp)
- [ ] POST /api/admin/dishes avec FormData fonctionne
- [ ] PATCH /api/admin/dishes/:id avec image fonctionne
- [ ] Boolean isAvailable correctement converti
- [ ] GET /api/settings retourne tous les champs
- [ ] PATCH /api/admin/settings met à jour la DB
- [ ] is_open_override et currency dans la DB

### Frontend Admin
- [ ] Page Dishes : upload avec prévisualisation
- [ ] Page Dishes : dropdown catégories
- [ ] Page Dishes : toggle disponibilité
- [ ] Page Settings : inputs horaires (time)
- [ ] Page Settings : toggle override (auto/open/closed)
- [ ] Page Settings : selector devise
- [ ] Notifications de succès/erreur
- [ ] Responsive mobile

### Frontend Client
- [ ] Badge ouvert/fermé dans Header (desktop)
- [ ] Badge ouvert/fermé dans Header (mobile)
- [ ] Badge ouvert/fermé sur page Home
- [ ] Calcul automatique du statut
- [ ] Refresh automatique toutes les 60s
- [ ] Images dynamiques sur /menu
- [ ] Images dynamiques sur /menu-du-jour
- [ ] Placeholder SVG pour images manquantes
- [ ] Prix affichent la bonne devise

---

## 📊 Résultats Attendus

### Performance
- ✅ Temps de chargement des images < 2s
- ✅ Prévisualisation instantanée (FileReader)
- ✅ Pas de clignotement lors du refresh du statut

### UX
- ✅ Formulaires intuitifs et clairs
- ✅ Feedback visuel pour toutes les actions
- ✅ Messages d'erreur explicites
- ✅ Design cohérent avec la charte graphique

### Sécurité
- ✅ Routes admin protégées (JWT + role admin)
- ✅ Validation des types de fichiers
- ✅ Limite de taille de fichier
- ✅ Validation des paramètres côté backend

---

## 🆘 Résolution de Problèmes

### Les images ne s'affichent pas
1. Vérifier que le dossier `server/uploads/` existe
2. Vérifier les permissions du dossier
3. Vérifier les logs du serveur backend
4. Vérifier que l'URL de l'image est correcte dans la DB

### Le statut ouvert/fermé ne se met pas à jour
1. Vérifier que `is_open_override` est bien dans la table settings
2. Vérifier les horaires configurés
3. Ouvrir la console navigateur pour voir les erreurs
4. Vérifier que l'API `/api/settings` retourne les bons champs

### Erreur 413 lors de l'upload
1. Augmenter la limite dans `server.js` :
   ```javascript
   app.use(express.json({ limit: '10mb' }));
   ```

### Erreur CORS
1. Vérifier la configuration CORS dans `server.js`
2. S'assurer que le frontend appelle le bon port (3000 pour le backend)

---

## 📞 Support

En cas de problème persistant :
1. Vérifier les logs du serveur backend (`npm run dev`)
2. Vérifier la console navigateur (F12)
3. Vérifier que la base de données a bien les nouveaux champs :
   ```bash
   cd server
   node migrate-settings.js
   ```

---

**Date de création** : $(date)
**Version** : 1.0.0
**Auteur** : Équipe Darna Délices
