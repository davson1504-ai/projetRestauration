# 📧 Guide de Test - Système de Notifications

Guide complet pour tester le système de notifications Email + WhatsApp pour les nouveaux plats.

---

## 🎯 Vue d'Ensemble

Le système permet d'informer automatiquement tous les clients par **Email** et **WhatsApp** lorsqu'un nouveau plat est ajouté au menu.

### Fonctionnalités
- ✅ Envoi automatique lors de la création d'un plat (optionnel)
- ✅ Envoi manuel pour n'importe quel plat existant
- ✅ Traitement par lots (10 clients par batch)
- ✅ Gestion robuste des erreurs
- ✅ Template HTML responsive pour emails
- ✅ Messages WhatsApp formatés avec emojis

---

## 🔧 Configuration Préalable

### 1. Installation des Dépendances

```bash
cd server
npm install
```

Les packages `nodemailer` et `twilio` sont maintenant dans `package.json`.

### 2. Configuration Email (Gmail)

#### A. Créer un mot de passe d'application Gmail

1. Aller sur https://myaccount.google.com/security
2. Activer **Validation en 2 étapes** (si pas déjà fait)
3. Aller dans **Mots de passe des applications**
4. Créer un nouveau mot de passe d'application :
   - Application : Autre (nom personnalisé)
   - Nom : "Darna Délices Notifications"
   - Copier le mot de passe généré (16 caractères)

#### B. Configurer `.env`

```bash
cd server
copy .env.example .env
```

Éditer `.env` :

```env
# Configuration Email (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx
EMAIL_FROM=votre-email@gmail.com

# URLs
BASE_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

### 3. Configuration WhatsApp (Twilio)

#### A. Créer un compte Twilio

1. S'inscrire sur https://www.twilio.com/try-twilio
2. Vérifier votre numéro de téléphone
3. Aller dans Console → Account → Account SID & Auth Token
4. Copier **Account SID** et **Auth Token**

#### B. Activer WhatsApp Sandbox

1. Console → Messaging → Try it out → Try WhatsApp
2. Suivre les instructions pour rejoindre le sandbox
3. Envoyer le code depuis votre WhatsApp vers le numéro Twilio
4. Copier le numéro WhatsApp du sandbox (ex: +1 415 523 8886)

#### C. Configurer `.env`

Ajouter dans `.env` :

```env
# Configuration Twilio WhatsApp
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_WHATSAPP_NUMBER=+14155238886
```

---

## 🧪 Tests à Effectuer

### ✅ Test 1 : Configuration Email

**Objectif** : Vérifier que la configuration SMTP fonctionne

#### Test avec Nodemailer (optionnel)

Créer `server/test-email.js` :

```javascript
import { sendNewDishEmail, verifySMTPConfig } from './utils/mailer.js';

console.log('🧪 Test de la configuration Email\n');

// Vérifier la config SMTP
await verifySMTPConfig();

// Test d'envoi
const testDish = {
  name: 'Couscous Royal (Test)',
  description: 'Ceci est un email de test',
  price_cents: 6500,
  category: 'Test',
  image_path: '/uploads/placeholder.jpg'
};

const result = await sendNewDishEmail(
  'votre-email-test@gmail.com',
  testDish,
  { shop_name: 'Darna Délices', currency: 'DH' }
);

console.log('\nRésultat:', result);
```

Exécuter :
```bash
node test-email.js
```

**Résultat attendu** :
- ✅ "Configuration SMTP valide"
- ✅ Email reçu dans la boîte de réception
- ✅ Template bien formaté avec couleurs Darna Délices

---

### ✅ Test 2 : Configuration WhatsApp

**Objectif** : Vérifier que Twilio WhatsApp fonctionne

#### A. Rejoindre le Sandbox

Depuis votre WhatsApp, envoyer le message au numéro sandbox :
```
join <code-fourni-par-twilio>
```

#### B. Test avec Twilio

Créer `server/test-whatsapp.js` :

```javascript
import { sendTestWhatsApp, verifyTwilioConfig } from './utils/whatsappNotifier.js';

console.log('🧪 Test de la configuration WhatsApp\n');

// Vérifier la config
verifyTwilioConfig();

// Test d'envoi
const result = await sendTestWhatsApp('+212600000001'); // Votre numéro

console.log('\nRésultat:', result);
```

Exécuter :
```bash
node test-whatsapp.js
```

**Résultat attendu** :
- ✅ "Configuration Twilio valide"
- ✅ Message WhatsApp reçu sur votre téléphone
- ✅ Message formaté avec emojis

---

### ✅ Test 3 : Création de Plat avec Notification

**Objectif** : Tester l'envoi automatique lors de la création d'un plat

#### Étapes

1. **Démarrer les serveurs**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev

   # Terminal 2 - Frontend
   cd client
   npm run dev
   ```

2. **Se connecter en tant qu'admin**
   - URL : http://localhost:5173/admin
   - Login : `+212600000001`
   - Password : `Admin123!`

3. **Créer un plat avec notification**
   - Aller sur "Plats" → "➕ Ajouter un plat"
   - Remplir le formulaire :
     - Nom : `Tajine aux Pruneaux`
     - Description : `Délicieux tajine mijoté`
     - Prix : `5500` (55,00 DH)
     - Catégorie : `Plats principaux`
     - Image : Uploader une photo
     - ✅ **Cocher "Informer les clients par E-mail et WhatsApp"**
   - Cliquer sur "Créer"

4. **Vérifier la console backend**
   ```
   📢 Début de l'envoi des notifications pour: Tajine aux Pruneaux
      Options: Email=true, WhatsApp=true
      📋 2 client(s) à notifier
      📦 1 lot(s) de 10 clients max

      🔄 Traitement du lot 1/1 (2 clients)...
         📧 Envoi des emails...
         ✅ Email envoyé à Fatima Zahra (...)
         ✅ Email envoyé à ...
         📱 Envoi des WhatsApp...
         ✅ WhatsApp envoyé à Fatima Zahra (...)

   ✨ Envoi des notifications terminé !
      📧 Emails: 2 succès, 0 échecs
      📱 WhatsApp: 2 succès, 0 échecs
      ⏱️  Durée: 2.34s
   ```

5. **Vérifier la réception**
   - ✅ Emails reçus dans les boîtes des clients
   - ✅ Messages WhatsApp reçus
   - ✅ Template HTML correct (couleurs, image, prix, bouton)
   - ✅ Message WhatsApp formaté avec emojis

**Résultat attendu** :
- ✅ Plat créé en base de données
- ✅ Notifications envoyées en arrière-plan
- ✅ Message de confirmation dans l'UI
- ✅ Pas d'erreur bloquante

---

### ✅ Test 4 : Envoi Manuel de Notification

**Objectif** : Tester le bouton "📢 Notifier les clients" sur un plat existant

#### Étapes

1. **Aller sur la liste des plats** (`/admin/plats`)

2. **Cliquer sur "📢 Notifier les clients"** sur n'importe quel plat

3. **Confirmer l'envoi** dans la popup

4. **Observer le bouton**
   - État "Envoi en cours..." avec spinner
   - Bouton désactivé pendant l'envoi

5. **Vérifier l'alerte de résultats**
   ```
   ✅ Notification envoyée à 2 client(s) !

   📧 Emails: 2 succès, 0 échecs
   📱 WhatsApp: 2 succès, 0 échecs
   ```

6. **Vérifier la console backend**
   - Logs détaillés de l'envoi
   - Erreurs affichées si présentes

**Résultat attendu** :
- ✅ Bouton passe en état loading
- ✅ Envoi synchrone (résultats affichés immédiatement)
- ✅ Alerte avec statistiques détaillées
- ✅ Notifications reçues par les clients

---

### ✅ Test 5 : Gestion des Erreurs

**Objectif** : Vérifier que les erreurs n'empêchent pas le plat d'être créé

#### Scénarios à Tester

**A. Email invalide dans la DB**

1. Ajouter un client avec email invalide :
   ```sql
   INSERT INTO users (phone, password_hash, first_name, last_name, role)
   VALUES ('invalide@', 'hash', 'Test', 'Erreur', 'client');
   ```

2. Créer un plat avec notifications

3. **Résultat attendu** :
   - ✅ Plat créé sans problème
   - ✅ Erreur logged dans la console :
     ```
     ❌ Email échoué pour invalide@: Invalid email
     ```
   - ⚠️ Email ignoré, autres clients notifiés

**B. Numéro WhatsApp invalide**

1. Client avec numéro sans `+` → Ignoré silencieusement

2. **Résultat attendu** :
   - ✅ Plat créé
   - ✅ Seuls les numéros valides sont notifiés

**C. Configuration SMTP absente**

1. Retirer `SMTP_HOST` du `.env`

2. Créer un plat avec notifications

3. **Résultat attendu** :
   - ✅ Plat créé sans erreur
   - ⚠️ Warning dans la console :
     ```
     ⚠️  Configuration SMTP incomplète. Les emails ne seront pas envoyés.
     ```
   - ✅ Seuls les WhatsApp sont envoyés (si Twilio configuré)

**D. Configuration Twilio absente**

1. Retirer `TWILIO_ACCOUNT_SID` du `.env`

2. **Résultat attendu** :
   - ✅ Plat créé
   - ⚠️ Warning : Configuration Twilio incomplète
   - ✅ Seuls les emails sont envoyés

---

### ✅ Test 6 : Traitement par Lots (Batch)

**Objectif** : Vérifier que l'envoi se fait par lots pour ne pas surcharger

#### Préparation

1. Ajouter 25 clients de test en base (script SQL) :
   ```sql
   INSERT INTO users (phone, password_hash, first_name, last_name, role)
   VALUES 
     ('test1@example.com', 'hash', 'Client', '1', 'client'),
     ('test2@example.com', 'hash', 'Client', '2', 'client'),
     ... (25 clients)
   ```

#### Test

1. Créer un plat avec notifications

2. **Observer la console backend** :
   ```
   📋 25 client(s) à notifier
   📦 3 lot(s) de 10 clients max

   🔄 Traitement du lot 1/3 (10 clients)...
      ✅ Emails envoyés...
      ⏳ Attente de 1000ms avant le prochain lot...

   🔄 Traitement du lot 2/3 (10 clients)...
      ✅ Emails envoyés...
      ⏳ Attente de 1000ms avant le prochain lot...

   🔄 Traitement du lot 3/3 (5 clients)...
      ✅ Emails envoyés...
   ```

**Résultat attendu** :
- ✅ 3 lots traités (10 + 10 + 5)
- ✅ Délai de 1 seconde entre chaque lot
- ✅ Durée totale ~6-8 secondes
- ✅ Tous les clients notifiés

---

## 🐛 Résolution de Problèmes

### Erreur : "Invalid login: 535 5.7.8 Username and Password not accepted"

**Cause** : Mauvais mot de passe ou validation 2 étapes non activée

**Solution** :
1. Vérifier que la validation 2 étapes est activée sur Gmail
2. Générer un nouveau mot de passe d'application
3. Copier exactement le mot de passe (16 caractères avec espaces)

---

### Erreur : "Unable to find the To phone number in the sandbox"

**Cause** : Le numéro WhatsApp n'est pas dans le sandbox Twilio

**Solution** :
1. Depuis votre WhatsApp, envoyer `join <code>` au numéro sandbox
2. Attendre la confirmation
3. Réessayer

---

### Erreur : "SMTP connection timeout"

**Cause** : Port bloqué par le pare-feu ou antivirus

**Solution** :
1. Essayer le port 465 (SSL) :
   ```env
   SMTP_PORT=465
   ```
2. Désactiver temporairement l'antivirus
3. Vérifier les paramètres du pare-feu

---

### Les notifications ne s'envoient pas

**Diagnostic** :

1. **Vérifier les logs backend** :
   ```bash
   cd server
   npm run dev
   ```
   Chercher les messages d'erreur

2. **Tester la configuration** :
   ```bash
   node test-email.js
   node test-whatsapp.js
   ```

3. **Vérifier le .env** :
   - Toutes les variables sont présentes
   - Pas d'espaces avant/après les valeurs
   - Pas de guillemets autour des valeurs

---

## 📊 Résultats Attendus

### Performance
- ⏱️ **Création de plat** : < 500ms (envoi asynchrone)
- ⏱️ **Envoi notifications** : ~2-3s pour 10 clients
- ⏱️ **Envoi manuel** : Synchrone, attend les résultats

### Fiabilité
- ✅ Plat créé même si notifications échouent
- ✅ Erreurs logged mais pas bloquantes
- ✅ Chaque client traité individuellement
- ✅ Échec d'un client n'affecte pas les autres

### UX
- ✅ Checkbox claire dans le formulaire
- ✅ Message de confirmation après création
- ✅ Bouton manual avec état loading
- ✅ Statistiques détaillées après envoi manuel

---

## ✅ Checklist de Validation

### Configuration
- [ ] Dépendances installées (`nodemailer`, `twilio`)
- [ ] `.env` configuré avec SMTP
- [ ] `.env` configuré avec Twilio
- [ ] Gmail : Validation 2 étapes activée
- [ ] Gmail : Mot de passe d'application créé
- [ ] Twilio : Compte créé et vérifié
- [ ] Twilio : Sandbox WhatsApp activé

### Tests Backend
- [ ] Test email fonctionne
- [ ] Test WhatsApp fonctionne
- [ ] Configuration SMTP vérifiée
- [ ] Configuration Twilio vérifiée
- [ ] Logs backend affichés correctement

### Tests Frontend
- [ ] Checkbox "Informer clients" visible
- [ ] Création avec notification fonctionne
- [ ] Bouton "Notifier" visible sur chaque plat
- [ ] Envoi manuel fonctionne
- [ ] Statistiques affichées correctement
- [ ] Loading states fonctionnent

### Tests Réception
- [ ] Emails reçus par les clients
- [ ] Template HTML correct (couleurs, image, prix)
- [ ] Bouton CTA fonctionne
- [ ] WhatsApp reçus par les clients
- [ ] Message WhatsApp formaté avec emojis
- [ ] Lien menu fonctionne

### Tests Erreurs
- [ ] Email invalide géré correctement
- [ ] Numéro WhatsApp invalide ignoré
- [ ] SMTP absent n'empêche pas la création
- [ ] Twilio absent n'empêche pas la création
- [ ] Plat créé même si notifications échouent

---

## 📞 Support

**Logs Backend** : Terminal où `npm run dev` tourne  
**Logs Frontend** : Console navigateur (F12)  
**Test Email** : `node test-email.js`  
**Test WhatsApp** : `node test-whatsapp.js`

**Documentation Twilio** : https://www.twilio.com/docs/whatsapp  
**Documentation Nodemailer** : https://nodemailer.com/

---

**Version** : 1.2.0  
**Date** : 2026  
**Feature** : Notifications Email + WhatsApp nouveaux plats
