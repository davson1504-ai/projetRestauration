# 🧪 Tests End-to-End - Darna Délices

## Objectif

Ce document décrit les scénarios de test pour valider le fonctionnement complet de l'application, du frontend au backend, en passant par l'intégration WhatsApp.

## ✅ Checklist de validation

### Phase 1 : Démarrage et Configuration

- [ ] **Installation**
  - [ ] `npm install` réussit dans `/server`
  - [ ] `npm install` réussit dans `/client`
  - [ ] Aucune erreur de dépendances

- [ ] **Démarrage Backend**
  - [ ] `npm run dev` dans `/server` démarre sans erreur
  - [ ] La base de données `darna.db` est créée automatiquement
  - [ ] Le serveur écoute sur le port 3000
  - [ ] Message de confirmation s'affiche dans la console
  - [ ] Les 6 plats de démo sont insérés
  - [ ] Les 2 comptes test sont créés

- [ ] **Démarrage Frontend**
  - [ ] `npm run dev` dans `/client` démarre sans erreur
  - [ ] Le client écoute sur le port 5173
  - [ ] Aucune erreur dans la console du navigateur

---

### Phase 2 : Tests Publics (Non authentifié)

#### 2.1 Page d'accueil
- [ ] La page d'accueil s'affiche correctement
- [ ] Le logo Darna Délices est visible
- [ ] La palette de couleurs (terracotta/doré/crème) s'applique
- [ ] Les 4 sections sont présentes :
  - [ ] Hero avec CTA
  - [ ] Aperçu menu du jour
  - [ ] Pourquoi Darna Délices
  - [ ] Comment commander (4 étapes)
- [ ] Les horaires d'ouverture s'affichent

#### 2.2 Navigation
- [ ] Le header est sticky en haut de page
- [ ] Le menu hamburger fonctionne sur mobile
- [ ] Tous les liens de navigation fonctionnent :
  - [ ] Accueil
  - [ ] Notre Menu
  - [ ] Menu du Jour
  - [ ] Contact
  - [ ] Connexion
  - [ ] S'inscrire

#### 2.3 Page Menu
- [ ] Les 6 plats de démo s'affichent
- [ ] Les images par défaut s'affichent (ou placeholders)
- [ ] Les prix sont formatés en DH
- [ ] Les catégories sont affichées
- [ ] Les filtres par catégorie fonctionnent
- [ ] Le CTA "Créer un compte" redirige vers /register

#### 2.4 Page Contact
- [ ] Les coordonnées s'affichent :
  - [ ] Téléphone
  - [ ] Adresse
  - [ ] Horaires
  - [ ] Infos livraison
- [ ] Le bouton WhatsApp ouvre le bon lien
- [ ] La FAQ s'affiche correctement

#### 2.5 Footer
- [ ] Le footer s'affiche sur toutes les pages
- [ ] Les liens fonctionnent
- [ ] L'année actuelle s'affiche

---

### Phase 3 : Tests Authentification

#### 3.1 Inscription Client
- [ ] Accéder à `/register`
- [ ] Le formulaire s'affiche correctement
- [ ] Remplir tous les champs :
  - [ ] Prénom : `Test`
  - [ ] Nom : `Client`
  - [ ] Téléphone : `+212600000099`
  - [ ] Adresse : `123 Rue Test, Casablanca`
  - [ ] Mot de passe : `Test1234!`
  - [ ] Confirmation : `Test1234!`
- [ ] **Validations** :
  - [ ] Téléphone invalide (sans +212) → erreur affichée
  - [ ] Mot de passe < 8 caractères → erreur
  - [ ] Mot de passe sans majuscule → erreur
  - [ ] Mot de passe sans chiffre → erreur
  - [ ] Mots de passe différents → erreur
- [ ] Soumission réussie :
  - [ ] Token JWT reçu et stocké
  - [ ] Redirection vers `/menu-du-jour`
  - [ ] Header affiche le prénom
  - [ ] Bouton "Déconnexion" visible

#### 3.2 Connexion Client
- [ ] Se déconnecter
- [ ] Accéder à `/login`
- [ ] Le formulaire s'affiche
- [ ] **Test avec compte de démo** :
  - [ ] Téléphone : `+212600000002`
  - [ ] Mot de passe : `Client123!`
- [ ] Connexion réussie :
  - [ ] Redirection vers `/menu-du-jour`
  - [ ] Header affiche "Fatima"
- [ ] **Test échec** :
  - [ ] Mauvais mot de passe → erreur affichée
  - [ ] Téléphone inexistant → erreur

#### 3.3 Connexion Admin
- [ ] Accéder à `/login`
- [ ] **Compte admin** :
  - [ ] Téléphone : `+212600000001`
  - [ ] Mot de passe : `Admin123!`
- [ ] Connexion réussie :
  - [ ] Redirection possible vers `/admin`
  - [ ] Lien "Admin" visible dans le header

---

### Phase 4 : Tests Client (Authentifié)

#### 4.1 Menu du Jour
- [ ] Accéder à `/menu-du-jour` (connecté)
- [ ] Les plats du menu du jour s'affichent (3 plats pré-programmés)
- [ ] Date du jour affichée en français
- [ ] Chaque plat affiche :
  - [ ] Image
  - [ ] Nom
  - [ ] Description
  - [ ] Prix
  - [ ] Catégorie
  - [ ] Nombre d'options
  - [ ] Bouton "Ajouter au panier"

#### 4.2 Ajout au Panier
- [ ] Cliquer sur "Ajouter au panier" pour le Couscous Royal
- [ ] Modal s'ouvre avec :
  - [ ] Nom du plat
  - [ ] Options disponibles (portion viande, sans merguez)
  - [ ] Sélecteur de quantité
- [ ] **Tests options** :
  - [ ] Cocher "Portion supplémentaire de viande" (+20.00 DH)
  - [ ] Le prix se met à jour
- [ ] **Tests quantité** :
  - [ ] Augmenter à 2
  - [ ] Diminuer à 1
  - [ ] Ne peut pas descendre sous 1
- [ ] Cliquer "Ajouter"
- [ ] Modal se ferme
- [ ] Panier flottant apparaît en bas à droite avec badge "1"

#### 4.3 Mini Panier
- [ ] Cliquer sur l'icône panier flottant
- [ ] Mini-panier s'ouvre avec :
  - [ ] Nom du plat
  - [ ] Options sélectionnées
  - [ ] Quantité modifiable (+/-)
  - [ ] Prix unitaire et total
  - [ ] Bouton supprimer
  - [ ] Total général
  - [ ] Bouton "Commander"
- [ ] **Tests manipulation** :
  - [ ] Augmenter la quantité → total se met à jour
  - [ ] Supprimer l'item → panier vide
- [ ] Ajouter 2-3 plats différents avec options

#### 4.4 Page Checkout
- [ ] Avoir des items dans le panier
- [ ] Cliquer "Commander" dans le mini-panier
- [ ] Redirection vers `/commander`
- [ ] **Vérifications** :
  - [ ] Nom/téléphone pré-remplis (disabled)
  - [ ] Adresse pré-remplie (modifiable)
  - [ ] Champ notes (optionnel)
  - [ ] Récapitulatif commande à droite :
    - [ ] Tous les items
    - [ ] Quantités
    - [ ] Options
    - [ ] Prix unitaires
    - [ ] Total
- [ ] **Test validation** :
  - [ ] Adresse vide → erreur
- [ ] Remplir adresse et notes
- [ ] Cliquer "Envoyer via WhatsApp"

#### 4.5 Génération WhatsApp
- [ ] **Vérifications** :
  - [ ] Commande enregistrée en base de données
  - [ ] Onglet WhatsApp s'ouvre dans le navigateur
  - [ ] URL contient `wa.me/212600000001`
  - [ ] Message pré-rempli contient :
    - [ ] Titre "Nouvelle commande Darna Délices"
    - [ ] Nom et téléphone du client
    - [ ] Adresse de livraison
    - [ ] Liste des plats avec quantités
    - [ ] Options sélectionnées
    - [ ] Total en DH
    - [ ] Notes (si renseignées)
  - [ ] Panier vidé
  - [ ] Redirection vers `/commande-confirmee`

#### 4.6 Page Confirmation
- [ ] Page `/commande-confirmee` s'affiche
- [ ] Numéro de commande visible
- [ ] 4 étapes affichées
- [ ] Boutons présents :
  - [ ] Rouvrir WhatsApp (même lien)
  - [ ] Voir mes commandes
  - [ ] Retour au menu

#### 4.7 Mes Commandes
- [ ] Accéder à `/mes-commandes`
- [ ] La commande récente s'affiche avec :
  - [ ] Numéro
  - [ ] Date et heure
  - [ ] Statut (badge coloré "En attente")
  - [ ] Adresse de livraison
  - [ ] Notes
  - [ ] Liste des articles avec détails
  - [ ] Total
  - [ ] Message de statut contextuel
- [ ] Si aucune commande : message + CTA menu du jour

---

### Phase 5 : Tests Admin (Authentifié Admin)

#### 5.1 Accès Admin
- [ ] Se connecter avec compte admin
- [ ] Accéder à `/admin`
- [ ] **Protection** :
  - [ ] Si connecté comme client → erreur "Accès refusé"
  - [ ] Si non connecté → redirect `/login`

#### 5.2 Dashboard Admin
- [ ] URL : `/admin`
- [ ] **Cartes statistiques** :
  - [ ] Commandes totales (compte correct)
  - [ ] En attente (compte correct)
  - [ ] Plats au menu (6)
  - [ ] Menu du jour (3)
- [ ] **Infos boutique** :
  - [ ] Nom
  - [ ] Téléphone
  - [ ] Adresse
  - [ ] Horaires
- [ ] **Commandes récentes** :
  - [ ] 5 dernières commandes
  - [ ] Numéro, statut, client, total
  - [ ] Lien "Voir tout"
- [ ] **Actions rapides** :
  - [ ] 3 cartes cliquables
  - [ ] Redirections correctes

#### 5.3 Gestion des Plats
- [ ] Accéder à `/admin/plats`
- [ ] Les 6 plats de démo s'affichent
- [ ] Chaque carte affiche :
  - [ ] Image
  - [ ] Nom, prix, catégorie
  - [ ] Options (si présentes)
  - [ ] Boutons : Modifier, Masquer/Activer, Supprimer

##### 5.3.1 Créer un Plat
- [ ] Cliquer "➕ Ajouter un plat"
- [ ] Modal s'ouvre
- [ ] Remplir le formulaire :
  - [ ] Nom : `Tajine de Légumes`
  - [ ] Description : `Tajine végétarien aux légumes de saison`
  - [ ] Prix : `4500` (45.00 DH)
  - [ ] Catégorie : `Plats principaux`
  - [ ] Image : uploader une image (ou laisser vide)
- [ ] Cliquer "Créer"
- [ ] Modal se ferme
- [ ] Nouveau plat apparaît dans la liste
- [ ] **Test validation** :
  - [ ] Nom vide → erreur
  - [ ] Prix vide → erreur

##### 5.3.2 Modifier un Plat
- [ ] Cliquer "✏️ Modifier" sur un plat existant
- [ ] Modal s'ouvre avec les données pré-remplies
- [ ] Modifier le prix : `5000`
- [ ] Cliquer "Modifier"
- [ ] Modal se ferme
- [ ] Prix mis à jour dans la liste

##### 5.3.3 Masquer/Activer un Plat
- [ ] Cliquer "👁️ Masquer" sur un plat
- [ ] Carte devient semi-transparente
- [ ] Badge "Indisponible" s'affiche
- [ ] Bouton devient "✅ Activer"
- [ ] Cliquer "✅ Activer"
- [ ] Plat redevient normal

##### 5.3.4 Supprimer un Plat
- [ ] Cliquer "🗑️" sur un plat
- [ ] Confirmation demandée
- [ ] Confirmer
- [ ] Plat disparaît de la liste

#### 5.4 Planning du Menu
- [ ] Accéder à `/admin/menu-planning`
- [ ] Sélecteur de date affiché
- [ ] Date du jour sélectionnée par défaut
- [ ] Menu du jour s'affiche (3 plats programmés)

##### 5.4.1 Ajouter un Plat au Menu
- [ ] Cliquer "➕ Ajouter un plat"
- [ ] Modal s'ouvre avec les plats disponibles
- [ ] Cliquer "✓ Ajouter" sur un plat
- [ ] Modal se ferme
- [ ] Plat apparaît dans le menu du jour

##### 5.4.2 Retirer un Plat du Menu
- [ ] Cliquer "✕" sur un plat du menu
- [ ] Confirmation demandée
- [ ] Confirmer
- [ ] Plat disparaît du menu

##### 5.4.3 Planifier pour Demain
- [ ] Changer la date à demain
- [ ] Menu vide s'affiche
- [ ] Ajouter 2-3 plats
- [ ] Revenir à aujourd'hui
- [ ] Menu du jour initial toujours présent

#### 5.5 Gestion des Commandes
- [ ] Accéder à `/admin/commandes`
- [ ] Toutes les commandes s'affichent
- [ ] Filtre par statut fonctionne :
  - [ ] Toutes
  - [ ] En attente
  - [ ] Confirmées
  - [ ] etc.

##### 5.5.1 Voir Détails Commande
- [ ] Une commande affiche :
  - [ ] Numéro, date, statut
  - [ ] Client (nom, téléphone)
  - [ ] Adresse de livraison
  - [ ] Notes
  - [ ] Articles avec options
  - [ ] Total
  - [ ] Boutons de changement de statut
  - [ ] Bouton WhatsApp client

##### 5.5.2 Changer le Statut
- [ ] Cliquer sur "✅ Confirmée"
- [ ] Statut se met à jour immédiatement
- [ ] Badge change de couleur
- [ ] Bouton devient disabled
- [ ] Tester tous les statuts :
  - [ ] En attente
  - [ ] Confirmée
  - [ ] En préparation
  - [ ] Prête
  - [ ] Livrée
  - [ ] Annulée

##### 5.5.3 Contacter le Client
- [ ] Cliquer "📱 Contacter"
- [ ] Onglet WhatsApp s'ouvre
- [ ] URL contient le numéro du client
- [ ] Message vide (admin peut écrire librement)

##### 5.5.4 Statistiques
- [ ] En bas de page : cartes stats par statut
- [ ] Comptes corrects pour chaque statut

#### 5.6 Paramètres
- [ ] Accéder à `/admin/parametres`
- [ ] Tous les champs pré-remplis avec les valeurs actuelles

##### 5.6.1 Modifier les Paramètres
- [ ] **Infos générales** :
  - [ ] Changer le nom : `Darna Délices Premium`
  - [ ] Modifier la description
  - [ ] Changer l'adresse
- [ ] **Contact** :
  - [ ] Modifier le téléphone
  - [ ] Changer le WhatsApp
- [ ] **Horaires** :
  - [ ] Ouverture : `08:00`
  - [ ] Fermeture : `22:00`
- [ ] **Livraison** :
  - [ ] Modifier les infos
  - [ ] Changer commande min : `3000` (30.00 DH)
- [ ] Cliquer "💾 Enregistrer"
- [ ] Message succès s'affiche
- [ ] Vérifier sur la page d'accueil publique → changements appliqués

---

### Phase 6 : Tests de Bout en Bout

#### 6.1 Scénario Complet Client
1. [ ] Créer un nouveau compte client
2. [ ] Consulter le menu du jour
3. [ ] Ajouter 3 plats avec options au panier
4. [ ] Modifier les quantités dans le mini-panier
5. [ ] Passer commande via WhatsApp
6. [ ] Vérifier la commande dans "Mes commandes"

#### 6.2 Scénario Complet Admin
1. [ ] Se connecter en admin
2. [ ] Créer 2 nouveaux plats avec images
3. [ ] Programmer le menu de demain
4. [ ] Voir la nouvelle commande du client
5. [ ] Changer son statut à "Confirmée"
6. [ ] Contacter le client via WhatsApp
7. [ ] Modifier les horaires de la boutique

#### 6.3 Flux Cross-Utilisateur
1. [ ] **Admin** : Créer un plat "Plat du Chef"
2. [ ] **Admin** : L'ajouter au menu du jour
3. [ ] **Client** : Se déconnecter et se reconnecter
4. [ ] **Client** : Voir le nouveau plat dans le menu du jour
5. [ ] **Client** : Commander ce plat
6. [ ] **Admin** : Voir la commande arriver
7. [ ] **Admin** : Marquer comme "Prête"
8. [ ] **Client** : Rafraîchir "Mes commandes" → statut mis à jour

---

### Phase 7 : Tests de Robustesse

#### 7.1 Tests d'Erreurs
- [ ] **Backend arrêté** :
  - [ ] Frontend affiche erreurs réseau
  - [ ] Pas de crash de l'app
- [ ] **Token expiré/invalide** :
  - [ ] Redirection auto vers /login
  - [ ] Message approprié
- [ ] **Tentative accès admin sans droits** :
  - [ ] Accès refusé affiché
  - [ ] Pas de crash

#### 7.2 Tests Données Vides
- [ ] **Aucun plat en base** :
  - [ ] Message "Aucun plat"
  - [ ] CTA créer plat (admin)
- [ ] **Menu du jour vide** :
  - [ ] Message approprié
  - [ ] CTA ajouter plats
- [ ] **Aucune commande** :
  - [ ] Messages dans dashboard et liste
  - [ ] Pas d'erreur JavaScript

#### 7.3 Tests Navigateur
- [ ] **Chrome** : Tout fonctionne
- [ ] **Firefox** : Tout fonctionne
- [ ] **Edge** : Tout fonctionne
- [ ] **Mobile** :
  - [ ] Menu hamburger fonctionne
  - [ ] Formulaires utilisables
  - [ ] Boutons WhatsApp ouvrent l'app

---

## 📊 Résultat des Tests

**Date** : _________________
**Testeur** : _________________

### Récapitulatif

- ✅ **Réussis** : _____ / _____
- ❌ **Échoués** : _____
- ⚠️ **Bloquants** : _____

### Problèmes Identifiés

1. ___________________________________________
2. ___________________________________________
3. ___________________________________________

### Recommandations

1. ___________________________________________
2. ___________________________________________

---

## ✨ Validation Finale

- [ ] **Tous les tests critiques passent**
- [ ] **Aucun bug bloquant**
- [ ] **Performance acceptable** (chargement < 3s)
- [ ] **Responsive sur mobile**
- [ ] **WhatsApp fonctionne correctement**

**Application prête pour la production : OUI ☐ NON ☐**

Signature : ___________________ Date : ___________
