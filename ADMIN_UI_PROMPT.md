# 🎨 PROMPT - Maquette Interface Admin Darna Délices

## 📋 CONTEXTE

**Nom du projet :** Darna Délices - Restaurant Ouest-Africain
**Type d'interface :** Dashboard Admin & Gestion Boutique
**Design system :** Material Design 3
**Plateforme :** Web (responsive, desktop-first)
**Palette de couleurs :**
- Primary (Terracotta) : #E76F51
- Secondary (Spice) : #D4641B
- Tertiary (Seafoam) : #52B788
- Navy (Texte) : #2C3E50
- Surface : #F5F5F5
- Background : #FFFFFF

---

## 🎯 PAGES À CONCEVOIR

### PAGE 1 : DASHBOARD ADMIN (Vue d'ensemble)

**Layout :**
- Header avec logo + nom utilisateur + bouton déconnexion
- Sidebar navigation gauche (collapsible)
- Contenu principal

**Éléments :**

1. **Statistiques (4 cartes en grille 2x2 ou 1x4 responsive)**
   - Carte 1 : Commandes Totales
     - Icône 📦
     - Nombre gros (ex: 42)
     - Label "Commandes totales"
     - Tendance (+3 cette semaine)
   
   - Carte 2 : En Attente
     - Icône ⏳
     - Nombre gros (ex: 7)
     - Label "En attente de confirmation"
     - Couleur d'alerte (orange)
   
   - Carte 3 : Total Plats
     - Icône 🍽️
     - Nombre (ex: 24)
     - Label "Plats disponibles"
     - Bouton "Gérer plats"
   
   - Carte 4 : Menu Aujourd'hui
     - Icône 📅
     - Nombre (ex: 8)
     - Label "Plats au menu du jour"
     - Bouton "Programmer"

2. **Section Commandes Récentes**
   - Titre "Commandes Récentes"
   - Tableau avec colonnes :
     - # Commande
     - Client
     - Montant
     - Statut (badge avec couleur)
     - Date
     - Action (eye icon pour voir détails)
   - Max 5 commandes visibles
   - Bouton "Voir toutes les commandes"

3. **Section Notifications/Alertes**
   - Liste des tâches urgentes :
     - "3 commandes en attente"
     - "Plats à programmer pour demain"
     - "Dernier plat créé : il y a 2 heures"

---

### PAGE 2 : GESTION DES PLATS

**Layout :**
- Header + Sidebar + Main content

**Éléments :**

1. **Barre de contrôle**
   - Titre "Plats"
   - Barre de recherche (Rechercher un plat...)
   - Filtre par catégorie (Dropdown)
   - Bouton "+ Nouveau Plat" (prominent)

2. **Affichage des plats**
   
   **Option A : Vue Grille (par défaut)**
   - Cartes 3x3 (responsive)
   - Chaque carte affiche :
     - Image du plat
     - Nom
     - Prix (gros)
     - Catégorie (badge)
     - Status (Available/Indisponible)
     - Boutons d'action (Edit, Delete, Options)
   
   **Option B : Vue Liste (toggle)**
   - Tableau avec colonnes :
     - Image (petit thumbnail)
     - Nom
     - Prix
     - Catégorie
     - Disponibilité (toggle ON/OFF)
     - Actions (Edit, Delete, Options, Notify)

3. **Modal Créer/Modifier Plat**
   - Formulaire multicolonne :
     - **Colonne gauche (50%) :**
       - Upload image (drag & drop ou file input)
       - Aperçu image
     
     - **Colonne droite (50%) :**
       - Input "Nom du plat"
       - Textarea "Description"
       - Input "Prix (DH)" avec validations
       - Dropdown "Catégorie"
       - Toggle "Disponible"
       - Bouton "+ Ajouter une option"
   
   - **Section Options (dynamique)**
     - Champ pour chaque option :
       - Input "Nom option" (ex: "Piment extra")
       - Input "Prix additionnel (DH)"
       - Bouton X pour supprimer
   
   - **Boutons :**
     - "Annuler" (secondaire)
     - "Envoyer notification clients" (avec checkbox)
     - "Créer/Modifier" (primary)

4. **Confirmation suppression**
   - Modal simple avec warning
   - "Êtes-vous sûr ? Cette action est irréversible"
   - Boutons : Cancel | Supprimer (danger)

---

### PAGE 3 : PROGRAMMATION MENU

**Layout :**
- Header + Sidebar + Main content

**Éléments :**

1. **Sélecteur de date**
   - Calendrier (date picker)
   - Ou range de dates (cette semaine)
   - Bouton "Aujourd'hui"

2. **Grille Menu par Jour**
   - 7 colonnes (lun-dim) ou accordion par jour
   - Chaque jour affiche :
     - Date (ex: "Lundi 25 Août")
     - Liste des plats programmés
     - Chaque plat : [Image thumbnail] Nom - Prix
     - Bouton X pour retirer
   - Zone "Drop zone" pour ajouter plats

3. **Sélectionneur de Plats**
   - Affiche tous les plats disponibles
   - Permet de drag-drop sur un jour
   - Ou bouton "Ajouter à [jour]"
   - Recherche et filtres actifs

4. **Bulk Actions**
   - "Copier menu d'hier"
   - "Copier menu de la semaine précédente"
   - "Réinitialiser menu"

---

### PAGE 4 : GESTION DES COMMANDES

**Layout :**
- Header + Sidebar + Main content

**Éléments :**

1. **Filtres et contrôles**
   - Tabs par statut :
     - "Toutes" (nombre total)
     - "En attente" (7)
     - "Confirmées" (12)
     - "En préparation" (3)
     - "Prêtes" (2)
     - "Livrées" (18)
     - "Annulées" (1)
   - Search box (# commande, client, téléphone)
   - Date range picker (filtre par date)

2. **Tableau des commandes**
   - Colonnes :
     - # Commande
     - Client (nom + téléphone)
     - Montant
     - # Plats
     - Statut (dropdown modifiable)
     - Date
     - Actions (eye/voir détails, link WhatsApp)
   - Tri par colonne
   - Pagination (10-50 par page)

3. **Modal Détails Commande**
   - Infos client
   - Adresse livraison
   - Liste des plats avec options
   - Total et détail prix
   - Historique des changements de statut
   - Bouton "Envoyer message WhatsApp"
   - Dropdown pour changer statut
   - Notes (editable)

4. **Actions groupées**
   - Checkbox pour sélectionner commandes
   - Boutons : "Marquer comme prêtes", "Annuler", etc.

---

### PAGE 5 : PARAMÈTRES BOUTIQUE

**Layout :**
- Header + Sidebar + Main content

**Éléments :**

1. **Sections d'onglets**
   - "Général"
   - "Notifications"
   - "Commandes"
   - "Services de livraison"

2. **Onglet GÉNÉRAL**
   - Input "Nom boutique"
   - Input "Téléphone boutique"
   - Textarea "Description"
   - URL logo/image
   - Horaires (time picker début/fin)

3. **Onglet NOTIFICATIONS**
   - **Email (Nodemailer)**
     - Input "SMTP Host"
     - Input "SMTP Port"
     - Input "Email de départ"
     - Input "Mot de passe/App key"
     - Toggle "Notifications email activées"
     - Test button "Envoyer email de test"
   
   - **WhatsApp (Twilio)**
     - Input "Account SID"
     - Input "Auth Token"
     - Input "Numéro WhatsApp boutique"
     - Toggle "Notifications WhatsApp activées"
     - Test button "Envoyer WhatsApp de test"

4. **Onglet COMMANDES**
   - Input "Montant minimum commande (DH)"
   - Toggle "Commandes en ligne activées"
   - Textarea "Message personnalisé pour les clients"
   - Select "Délai de livraison estimé"

5. **Onglet SERVICES LIVRAISON**
   - Checkbox "Livraison à domicile"
   - Checkbox "Retrait sur place"
   - Input "Frais de livraison (DH)"
   - Input "Rayon de livraison (km)"

6. **Boutons**
   - "Annuler"
   - "Enregistrer les modifications" (primary)
   - Toast notification après save

---

## 🗂️ SIDEBAR NAVIGATION

**Structure :**
```
📊 Dashboard
   (Stats, commandes récentes)

🍽️  Plats
   ├─ Tous les plats
   └─ Gérer plats

📅 Planning Menu
   └─ Programmer plats

📦 Commandes
   └─ Voir commandes

⚙️ Paramètres
   ├─ Général
   ├─ Notifications
   ├─ Commandes
   └─ Services livraison

👤 [Nom Admin]
   ├─ Profil
   └─ Déconnexion
```

---

## 🎨 STYLE & COMPOSANTS

**Header Admin :**
- Background terracotta (#E76F51)
- Logo + "Administration Darna Délices"
- Dropdown utilisateur (nom + avatar)
- Bouton déconnexion
- Bell icon pour notifications

**Sidebar :**
- Width 260px (collapsible sur mobile)
- Background navy (#2C3E50)
- Icônes + texte (gris clair au repos, blanc actif)
- Item actif : background terracotta + indicateur gauche

**Cartes statistiques :**
- Background blanc
- Ombre douce
- Border-radius 12px
- Flex layout (icône gauche, contenu droite)
- Hover effect : ombre augmente

**Boutons :**
- Primary (terracotta)
- Secondary (outline)
- Danger (rouge)
- Icons + texte
- Tailles : small, medium, large

**Modals :**
- Overlay noir 40% transparent
- Carte blanche, border-radius 16px
- Ombre importante
- Responsive (90% mobile, max 600px desktop)

**Tableau :**
- Header sticky gris clair
- Alternating row colors
- Hover row : background gris
- Icons pour actions (edit, delete, eye)
- Status badges avec couleurs

**Badges statut commandes :**
- Pending : orange
- Confirmed : bleu
- Preparing : pourpre
- Ready : vert clair
- Delivered : vert foncé
- Cancelled : gris

---

## 📱 RESPONSIVE

- **Desktop (1920px):** Layout full avec sidebar
- **Tablet (768px):** Sidebar collapsible
- **Mobile (375px):** Sidebar drawer, stack vertical

---

## 🎬 INTERACTIONS

- Smooth transitions (200ms)
- Loading spinners sur actions async
- Toast notifications (success/error)
- Confirmations avant suppression
- Drag-drop pour menu planning
- Edit in-line certains champs
- Search avec debounce

---

## 📐 SPECIFICATIONS

**Font :**
- Titles: Display Bold
- Body: Body Regular
- Labels: Label Small

**Spacing :**
- Unit base: 8px
- Padding cartes: 24px
- Margin sections: 32px
- Gap grille: 16px

**Colors :**
- Success: #52B788
- Warning: #E8A87C
- Error: #E76B6B
- Info: #2B9FDB

---

## 🚀 PRIORISATION

**Phase 1 (Urgent) :**
- Dashboard
- Gestion plats (CRUD)
- Gestion commandes (voir + modifier statut)

**Phase 2 (Important) :**
- Planning menu
- Paramètres

**Phase 3 (Nice-to-have) :**
- Export commandes (CSV)
- Graphiques statistiques
- Analytics

---

## 💡 NOTES DE DESIGN

1. **Clarity First** : Les admins ont besoin de clarté, pas de fantaisie
2. **Dark Sidebar** : Réduit la fatigue oculaire pendant longues sessions
3. **Large Action Buttons** : Facile à cliquer (surtout sur mobile)
4. **Real-time Updates** : Websocket pour commandes en temps réel
5. **Keyboard Shortcuts** : Ajouter support clavier pour power users
6. **Undo Actions** : Toast avec "Annuler" après suppression

---

Voilà ! Utilise ce prompt avec :
- **Figma** (Wireframes + High-fidelity)
- **Adobe XD**
- **Sketch**
- **Un designer IA** (Cursor, Claude + image generation)
