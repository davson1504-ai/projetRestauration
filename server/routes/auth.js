import express from 'express';
import bcrypt from 'bcrypt';
import db from '../database/db.js';
import { generateToken } from '../utils/jwt.js';
import { isValidMoroccanPhone, isValidPassword } from '../utils/validation.js';

const router = express.Router();

// Inscription
router.post('/register', async (req, res) => {
  try {
    const { phone, password, firstName, lastName, address } = req.body;
    
    // Validation
    if (!phone || !password || !firstName || !lastName) {
      return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis' });
    }
    
    if (!isValidMoroccanPhone(phone)) {
      return res.status(400).json({ error: 'Numéro de téléphone invalide. Format: +212XXXXXXXXX' });
    }
    
    if (!isValidPassword(password)) {
      return res.status(400).json({ 
        error: 'Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre' 
      });
    }
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);
    if (existingUser) {
      return res.status(409).json({ error: 'Ce numéro de téléphone est déjà utilisé' });
    }
    
    // Hasher le mot de passe
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Créer l'utilisateur
    const result = db.prepare(`
      INSERT INTO users (phone, password_hash, first_name, last_name, address, role)
      VALUES (?, ?, ?, ?, ?, 'client')
    `).run(phone, passwordHash, firstName, lastName, address || '');
    
    const userId = result.lastInsertRowid;
    
    // Générer le token JWT
    const token = generateToken({ userId, role: 'client' });
    
    // Récupérer l'utilisateur créé
    const user = db.prepare('SELECT id, phone, first_name, last_name, address, role FROM users WHERE id = ?').get(userId);
    
    res.status(201).json({
      message: 'Compte créé avec succès',
      token,
      user
    });
  } catch (error) {
    console.error('Erreur lors de l\'inscription:', error);
    res.status(500).json({ error: 'Erreur lors de la création du compte' });
  }
});

// Connexion
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    
    // Validation
    if (!phone || !password) {
      return res.status(400).json({ error: 'Téléphone et mot de passe requis' });
    }
    
    // Rechercher l'utilisateur
    const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
    
    if (!user) {
      return res.status(401).json({ error: 'Téléphone ou mot de passe incorrect' });
    }
    
    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Téléphone ou mot de passe incorrect' });
    }
    
    // Générer le token JWT
    const token = generateToken({ userId: user.id, role: user.role });
    
    // Retourner les infos utilisateur (sans le hash du mot de passe)
    const { password_hash, ...userWithoutPassword } = user;
    
    res.json({
      message: 'Connexion réussie',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Erreur lors de la connexion:', error);
    res.status(500).json({ error: 'Erreur lors de la connexion' });
  }
});

export default router;
