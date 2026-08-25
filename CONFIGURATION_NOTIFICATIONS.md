# ⚙️ Configuration Notifications - Guide Rapide

Guide de configuration en 10 minutes pour activer les notifications Email + WhatsApp.

---

## 📋 Prérequis

- ✅ Node.js 18+ installé
- ✅ Compte Gmail (pour emails)
- ✅ Compte Twilio (pour WhatsApp) - **Gratuit avec crédits de test**

---

## 🚀 Installation (5 minutes)

### Étape 1 : Installer les Dépendances

```bash
cd server
npm install
```

Les packages `nodemailer` (v6.9.7) et `twilio` (v4.19.0) sont automatiquement installés.

---

## 📧 Configuration Email avec Gmail (3 minutes)

### Étape 1 : Activer la Validation en 2 Étapes

1. Aller sur https://myaccount.google.com/security
2. Scroller jusqu'à "Validation en 2 étapes"
3. Cliquer sur "Activer" et suivre les instructions

### Étape 2 : Créer un Mot de Passe d'Application

1. Sur la même page, cliquer sur "Mots de passe des applications"
2. Sélectionner :
   - Application : **Autre (nom personnalisé)**
   - Nom : `Darna Délices Notifications`
3. Cliquer sur "Générer"
4. **Copier le mot de passe** (16 caractères, ex: `abcd efgh ijkl mnop`)

### Étape 3 : Configurer le `.env`

```bash
cd server
copy .env.example .env
```

Éditer `server/.env` et ajouter :

```env
# ============ EMAIL (Gmail) ============
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=abcd efgh ijkl mnop
EMAIL_FROM=votre-email@gmail.com

# ============ URLS ============
BASE_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

**⚠️ Important** : 
- Utiliser l'email et le mot de passe d'application (pas le mot de passe Gmail normal)
- Ne pas mettre de guillemets autour des valeurs
- Copier le mot de passe exactement (avec espaces)

---

## 📱 Configuration WhatsApp avec Twilio (5 minutes)

### Étape 1 : Créer un Compte Twilio (Gratuit)

1. Aller sur https://www.twilio.com/try-twilio
2. S'inscrire avec email, nom, mot de passe
3. Vérifier votre numéro de téléphone (SMS)
4. Sélectionner "WhatsApp" comme produit
5. Passer le tutoriel

### Étape 2 : Récupérer les Identifiants

1. Aller dans **Console** → **Account Info**
2. Noter :
   - **Account SID** : `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx`
   - **Auth Token** : Cliquer sur "Show" et copier

### Étape 3 : Activer le Sandbox WhatsApp

1. Menu de gauche → **Messaging** → **Try it out** → **Send a WhatsApp message**
2. Vous verrez un numéro (ex: `+1 415 523 8886`)
3. Depuis **votre WhatsApp**, envoyer le message indiqué :
   ```
   join <code-unique>
   ```
   Au numéro affiché
4. Attendre la confirmation : "You are now connected to the Sandbox"

### Étape 4 : Configurer le `.env`

Ajouter dans `server/.env` :

```env
# ============ WHATSAPP (Twilio) ============
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_WHATSAPP_NUMBER=+14155238886
```

**⚠️ Notes** :
- Le numéro WhatsApp commence par `+` (format international)
- Le sandbox est GRATUIT mais limité aux numéros qui ont envoyé `join`
- Pour la production, il faut un compte Twilio payant + approuver un template

---

## ✅ Vérification de la Configuration

### Test Rapide

1. **Démarrer le serveur** :
   ```bash
   cd server
   npm run dev
   ```

2. **Créer un fichier de test** `server/test-config.js` :
   ```javascript
   import { verifySMTPConfig } from './utils/mailer.js';
   import { verifyTwilioConfig } from './utils/whatsappNotifier.js';

   console.log('🧪 Vérification de la configuration\n');

   // Tester Email
   console.log('📧 Email...');
   await verifySMTPConfig();

   // Tester WhatsApp
   console.log('\n📱 WhatsApp...');
   verifyTwilioConfig();

   console.log('\n✅ Configuration terminée !');
   ```

3. **Exécuter** :
   ```bash
   node test-config.js
   ```

4. **Résultat attendu** :
   ```
   🧪 Vérification de la configuration

   📧 Email...
   ✅ Configuration SMTP valide

   📱 WhatsApp...
   ✅ Configuration Twilio valide

   ✅ Configuration terminée !
   ```

---

## 🎯 Utilisation

### Créer un Plat avec Notification

1. Se connecter en admin : http://localhost:5173/admin
2. Aller sur "Plats" → "➕ Ajouter un plat"
3. Remplir le formulaire
4. **Cocher la case** "📢 Informer les clients par E-mail et WhatsApp"
5. Cliquer sur "Créer"

→ Les notifications sont envoyées en arrière-plan automatiquement !

### Envoyer une Notification Manuelle

1. Sur la liste des plats
2. Cliquer sur "📢 Notifier les clients" sur n'importe quel plat
3. Confirmer l'envoi
4. Les statistiques s'affichent (succès/échecs)

---

## 🔄 Configuration Alternative : Autres Services

### Utiliser un Autre Service Email

**Exemples supportés** :

#### SendGrid
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=votre_api_key_sendgrid
```

#### Mailgun
```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=postmaster@votre-domaine.mailgun.org
SMTP_PASS=votre_mot_de_passe_mailgun
```

#### Office 365
```env
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=votre-email@outlook.com
SMTP_PASS=votre_mot_de_passe
```

---

## 🚨 Problèmes Fréquents

### Email : "Invalid login"

**Solution** :
- Vérifier que la validation 2 étapes est activée
- Utiliser le **mot de passe d'application** (pas le mot de passe Gmail)
- Copier le mot de passe exactement (avec espaces)

### Email : "Connection timeout"

**Solution** :
- Essayer le port 465 : `SMTP_PORT=465`
- Vérifier le pare-feu / antivirus
- Tester depuis un autre réseau

### WhatsApp : "Unable to find phone number"

**Solution** :
- Le numéro doit avoir envoyé `join <code>` au sandbox
- Format : `+212600000001` (avec + et indicatif pays)
- Chaque client doit rejoindre le sandbox individuellement

### WhatsApp : "Unverified phone number"

**Solution** :
- En mode sandbox, seuls les numéros ayant envoyé `join` reçoivent les messages
- Pour la production, passer à un compte Twilio payant

---

## 💰 Coûts

### Gmail (Email)
- **Gratuit** jusqu'à 500 emails/jour
- Parfait pour un petit restaurant

### Twilio (WhatsApp)

#### Mode Sandbox (Gratuit)
- ✅ Gratuit avec crédits de test ($15)
- ⚠️ Limité aux numéros qui ont rejoint le sandbox
- ⚠️ Préfixe "Sandbox:" dans les messages

#### Mode Production
- 💰 ~$0.005 par message WhatsApp
- ✅ Pas de limite de numéros
- ✅ Pas de préfixe "Sandbox"
- ⚠️ Nécessite approbation du template de message

**Estimation** :
- 100 clients × 1 message/semaine = 400 messages/mois
- Coût : ~$2/mois

---

## 📊 Limites et Recommandations

### Email (Gmail)
- **Limite** : 500 emails/jour
- **Recommandation** : OK jusqu'à ~100 clients
- **Alternative** : SendGrid (100 emails/jour gratuits, puis payant)

### WhatsApp (Twilio Sandbox)
- **Limite** : Crédits de test uniquement
- **Recommandation** : Tests et développement
- **Production** : Passer à un compte payant Twilio

### Traitement par Lots
- **Taille du lot** : 10 clients
- **Délai entre lots** : 1 seconde
- **Modifiable** : `server/services/notificationService.js`

---

## 🔒 Sécurité

### Variables d'Environnement

**✅ À FAIRE** :
- Ajouter `.env` au `.gitignore`
- Ne jamais commit le `.env`
- Utiliser `.env.example` pour la doc

**❌ À NE PAS FAIRE** :
- Commit les identifiants dans le code
- Partager le `.env` sur GitHub/email
- Utiliser les mêmes identifiants en dev et prod

### Production

```env
NODE_ENV=production
SMTP_HOST=smtp.sendgrid.net
SMTP_USER=apikey
SMTP_PASS=SG.xxxxxxxxxxxxxx
TWILIO_ACCOUNT_SID=ACprodxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=prodxxxxxxxxxxxxx
```

---

## ✅ Checklist de Configuration

- [ ] `npm install` exécuté
- [ ] `.env` créé depuis `.env.example`
- [ ] Gmail : Validation 2 étapes activée
- [ ] Gmail : Mot de passe d'application créé
- [ ] Gmail : Variables SMTP configurées dans `.env`
- [ ] Twilio : Compte créé
- [ ] Twilio : Account SID et Auth Token copiés
- [ ] Twilio : Sandbox WhatsApp activé
- [ ] Twilio : Numéro personnel ajouté au sandbox (`join`)
- [ ] Test de configuration exécuté (`node test-config.js`)
- [ ] Serveur démarré sans erreur (`npm run dev`)

---

## 📞 Support

**Documentation complète** : `TEST_NOTIFICATIONS.md`  
**Twilio Support** : https://support.twilio.com  
**Gmail Support** : https://support.google.com/mail

**En cas de problème** :
1. Vérifier les logs backend (terminal `npm run dev`)
2. Tester avec `node test-config.js`
3. Consulter la section Problèmes Fréquents ci-dessus

---

**Version** : 1.2.0  
**Temps de configuration** : ~10 minutes  
**Difficulté** : ⭐⭐☆☆☆ (Facile)
