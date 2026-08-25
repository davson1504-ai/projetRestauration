# 👋 Bienvenue sur Darna Délices !

## 🎉 Félicitations !

Votre application web de vente de plats faits maison est **prête à être utilisée** !

## 📦 Ce qui a été créé pour vous

### ✅ Application complète
- 🏠 **Site public** avec landing page, menu et contact
- 👤 **Espace client** avec inscription, commandes et WhatsApp
- ⚙️ **Interface admin** pour gérer plats, menu et commandes
- 📱 **Intégration WhatsApp** automatique pour les commandes
- 🎨 **Branding "Darna Délices"** avec logo et palette de couleurs

### ✅ Données de démonstration
- 6 plats marocains authentiques
- Menu du jour pré-programmé
- 2 comptes utilisateurs de test
- Paramètres boutique configurés

## 🚀 Prochaines Étapes

### 1️⃣ Installer et Démarrer (5 minutes)

Suivez le guide : **[DEMARRAGE_RAPIDE.md](./DEMARRAGE_RAPIDE.md)**

Résumé rapide :
```powershell
# Terminal 1 - Backend
cd server
npm install
npm run dev

# Terminal 2 - Frontend
cd client
npm install
npm run dev
```

Puis ouvrez : **http://localhost:5173**

### 2️⃣ Tester l'Application (15 minutes)

Suivez la checklist : **[TESTS_E2E.md](./TESTS_E2E.md)**

Testez au minimum :
- ✅ Connexion avec les comptes de test
- ✅ Navigation dans le site public
- ✅ Commande via WhatsApp (côté client)
- ✅ Gestion des commandes (côté admin)

### 3️⃣ Personnaliser pour Votre Cliente (30 minutes)

#### A. Modifier les paramètres de la boutique

1. Connectez-vous en admin : http://localhost:5173/login
   - Téléphone : `+212600000001`
   - Mot de passe : `Admin123!`

2. Allez dans **Paramètres** : http://localhost:5173/admin/parametres

3. Modifiez :
   - ✏️ Nom de la boutique (remplacer "Darna Délices")
   - ✏️ Description
   - ✏️ Adresse complète
   - ✏️ Téléphone et WhatsApp (numéro de votre cliente)
   - ✏️ Horaires d'ouverture
   - ✏️ Infos de livraison

4. Cliquez **💾 Enregistrer**

#### B. Ajouter les vrais plats

1. Allez dans **Gestion des Plats** : http://localhost:5173/admin/plats

2. Supprimez les plats de démonstration (ou laissez-les temporairement)

3. Cliquez **➕ Ajouter un plat** et créez les plats réels :
   - Nom du plat
   - Description appétissante
   - Prix en centimes (ex: `3500` pour 35,00 DH)
   - Catégorie
   - Photo du plat (recommandé)

4. Ajoutez des options si besoin (portion double, épicé, etc.)

#### C. Programmer le menu du jour

1. Allez dans **Planning Menu** : http://localhost:5173/admin/menu-planning

2. Sélectionnez la date d'aujourd'hui

3. Cliquez **➕ Ajouter un plat** et sélectionnez les plats disponibles aujourd'hui

4. Répétez pour les prochains jours si vous planifiez à l'avance

#### D. Créer le compte admin de votre cliente

1. **Option recommandée** : Modifiez le compte admin existant dans la base de données
   - Ouvrez `server/database/darna.db` avec un outil SQLite
   - Ou créez un script pour changer le téléphone/mot de passe

2. **Option alternative** : Votre cliente utilise le compte de test
   - Téléphone : `+212600000001`
   - **Changez le mot de passe** en modifiant la table `users`

### 4️⃣ Déployer en Ligne (Optionnel)

Si vous souhaitez mettre l'application en ligne :

#### Options d'hébergement recommandées :

**Pour débutants (tout-en-un) :**
- [Heroku](https://heroku.com) : gratuit pour commencer
- [Render](https://render.com) : gratuit, facile
- [Railway](https://railway.app) : moderne, simple

**Pour plus de contrôle :**
- VPS (DigitalOcean, Linode, OVH)
- Serveur dédié

#### Étapes générales :

1. **Build du frontend** :
   ```powershell
   cd client
   npm run build
   ```

2. **Configurer les variables d'environnement** :
   - `JWT_SECRET` : un secret fort aléatoire
   - `NODE_ENV=production`
   - `CLIENT_URL` : votre domaine

3. **Déployer le serveur** :
   - Upload dossier `server/`
   - Upload dossier `client/dist/`
   - Installer les dépendances
   - Démarrer avec `npm start`

4. **Configurer un nom de domaine** (optionnel)

## 📚 Documentation Disponible

- **[README.md](./README.md)** : Documentation complète du projet
- **[DEMARRAGE_RAPIDE.md](./DEMARRAGE_RAPIDE.md)** : Guide d'installation et démarrage
- **[TESTS_E2E.md](./TESTS_E2E.md)** : Checklist complète de tests
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** : Architecture technique détaillée

## 💡 Conseils pour Votre Cliente

### Communication avec les clients

1. **Partagez le lien du site** : `http://votre-domaine.com`

2. **Encouragez l'inscription** :
   - "Créez votre compte en 30 secondes"
   - "Commandez en 3 clics via WhatsApp"

3. **Mettez à jour le menu régulièrement** :
   - Programmez le menu du jour chaque matin
   - Variez les plats pour fidéliser

### Gestion des commandes

1. **Workflow recommandé** :
   - Client envoie commande via WhatsApp → statut "En attente"
   - Vous confirmez par WhatsApp → statut "Confirmée"
   - Vous préparez → statut "En préparation"
   - Plat prêt → statut "Prête"
   - Après livraison → statut "Livrée"

2. **Utilisez les filtres** dans l'admin pour voir uniquement les commandes en cours

3. **Contactez directement** via le bouton WhatsApp dans chaque commande

### Fidélisation

1. **Photos professionnelles** : investissez dans de belles photos de plats
2. **Descriptions appétissantes** : décrivez bien chaque plat
3. **Horaires clairs** : indiquez les heures de commande et de livraison
4. **Service rapide** : répondez vite sur WhatsApp

## ⚠️ Important à Savoir

### Limitations de cette version (MVP)

- ❌ **Pas de paiement en ligne** : tout se passe via WhatsApp + espèces
- ❌ **Pas de notifications automatiques** : vous devez consulter l'admin
- ❌ **Images en local** : stockées sur le serveur (pas de CDN)

### Ces limitations sont volontaires pour :
- ✅ Démarrer rapidement
- ✅ Rester simple à utiliser
- ✅ Éviter les coûts initiaux
- ✅ Valider le concept avant d'investir

**Ces fonctionnalités peuvent être ajoutées plus tard si besoin !**

## 🆘 Besoin d'Aide ?

### Problèmes courants

1. **"npm n'est pas reconnu"**
   - Solution : Installez Node.js depuis https://nodejs.org

2. **"Port 3000 déjà utilisé"**
   - Solution : Changez le port dans `server/.env`

3. **"Base de données verrouillée"**
   - Solution : Arrêtez le serveur (Ctrl+C) et redémarrez

4. **Images ne s'affichent pas**
   - Vérifiez que le dossier `server/uploads/` existe
   - Les images de démo sont des placeholders SVG

### Ressources

- Documentation React : https://react.dev
- Documentation Express : https://expressjs.com
- Documentation Tailwind : https://tailwindcss.com
- WhatsApp Business : https://business.whatsapp.com

## 🎯 Checklist de Lancement

Avant de partager l'app avec votre cliente :

- [ ] Application démarre sans erreur
- [ ] Tous les paramètres sont personnalisés
- [ ] Au moins 3 vrais plats ajoutés
- [ ] Menu du jour programmé
- [ ] Numéro WhatsApp configuré et testé
- [ ] Une commande test réussie (bout en bout)
- [ ] Compte admin de votre cliente créé
- [ ] Instructions d'utilisation préparées

## 🌟 Bravo !

Vous avez maintenant une application professionnelle pour votre cliente !

**Points forts de Darna Délices :**
- ✨ Interface moderne et attractive
- 📱 Intégration WhatsApp fluide
- 👨‍💼 Administration complète et intuitive
- 🚀 Démarrage immédiat sans configuration complexe
- 🎨 Branding professionnel avec palette cohérente
- 📊 Gestion complète des commandes

**Bonne chance pour votre lancement ! 🚀**

---

*Développé avec ❤️ par Kiro AI*  
*Version 1.0.0 - MVP complet et fonctionnel*
