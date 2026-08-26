import prisma from './database/prisma.js';
import bcrypt from 'bcrypt';

async function main() {
  console.log('🗄️  Initialisation de la base de données PostgreSQL...');

  try {
    // Vérifier si la BD est vide
    const userCount = await prisma.user.count();

    if (userCount === 0) {
      console.log('📦 Insertion des données de démonstration...');

      // Hash des mots de passe
      const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
      const clientPasswordHash = await bcrypt.hash('Client123!', 10);

      // Création des utilisateurs de test
      await prisma.user.create({
        data: {
          phone: '+212600000001',
          passwordHash: adminPasswordHash,
          firstName: 'Admin',
          lastName: 'Darna',
          address: 'Casablanca',
          role: 'ADMIN'
        }
      });

      await prisma.user.create({
        data: {
          phone: '+212600000002',
          passwordHash: clientPasswordHash,
          firstName: 'Fatima',
          lastName: 'Zahra',
          address: '123 Rue Mohammed V, Rabat',
          role: 'CLIENT'
        }
      });

      console.log('👥 Utilisateurs de test créés');

      // Création des plats marocains
      const dishes = [
        {
          name: 'Couscous Royal',
          description: 'Couscous traditionnel aux sept légumes avec viande d\'agneau, poulet et merguez',
          priceCents: 6500,
          category: 'Plats principaux',
          imagePath: '/uploads/couscous-royal.jpg',
          isAvailable: true
        },
        {
          name: 'Tajine aux Pruneaux',
          description: 'Tajine d\'agneau mijoté aux pruneaux, amandes et miel',
          priceCents: 5500,
          category: 'Plats principaux',
          imagePath: '/uploads/tajine-pruneaux.jpg',
          isAvailable: true
        },
        {
          name: 'Pastilla au Poulet',
          description: 'Feuilleté traditionnel au poulet, amandes, œufs et cannelle',
          priceCents: 4500,
          category: 'Entrées',
          imagePath: '/uploads/pastilla.jpg',
          isAvailable: true
        },
        {
          name: 'Harira Marocaine',
          description: 'Soupe traditionnelle aux lentilles, pois chiches et viande',
          priceCents: 2000,
          category: 'Soupes',
          imagePath: '/uploads/harira.jpg',
          isAvailable: true
        },
        {
          name: 'Zaalouk',
          description: 'Salade d\'aubergines marinées aux tomates et épices',
          priceCents: 1500,
          category: 'Entrées',
          imagePath: '/uploads/zaalouk.jpg',
          isAvailable: true
        },
        {
          name: 'Cornes de Gazelle',
          description: 'Pâtisserie traditionnelle aux amandes et fleur d\'oranger (4 pièces)',
          priceCents: 3000,
          category: 'Desserts',
          imagePath: '/uploads/cornes-gazelle.jpg',
          isAvailable: true
        }
      ];

      const createdDishes = [];
      for (const dish of dishes) {
        const created = await prisma.dish.create({
          data: dish
        });
        createdDishes.push(created);
      }

      console.log('🍽️  6 plats marocains ajoutés');

      // Ajouter des options pour certains plats
      const couscousRoyal = createdDishes.find(d => d.name === 'Couscous Royal');
      const tajineAuxPruneaux = createdDishes.find(d => d.name === 'Tajine aux Pruneaux');
      const harira = createdDishes.find(d => d.name === 'Harira Marocaine');

      if (couscousRoyal) {
        await prisma.dishOption.createMany({
          data: [
            { dishId: couscousRoyal.id, name: 'Portion supplémentaire de viande', priceCents: 2000 },
            { dishId: couscousRoyal.id, name: 'Sans merguez (végétarien)', priceCents: 0 }
          ]
        });
      }

      if (tajineAuxPruneaux) {
        await prisma.dishOption.createMany({
          data: [
            { dishId: tajineAuxPruneaux.id, name: 'Extra épicé', priceCents: 0 },
            { dishId: tajineAuxPruneaux.id, name: 'Portion double', priceCents: 3000 }
          ]
        });
      }

      if (harira) {
        await prisma.dishOption.create({
          data: { dishId: harira.id, name: 'Grande portion', priceCents: 500 }
        });
      }

      console.log('🔧 Options de plats ajoutées');

      // Ajouter le menu du jour
      const today = new Date().toISOString().split('T')[0];

      for (const dish of [couscousRoyal, harira, tajineAuxPruneaux]) {
        if (dish) {
          await prisma.menuPlanning.create({
            data: {
              dishId: dish.id,
              date: today
            }
          }).catch(() => {
            // Ignorer les doublons
          });
        }
      }

      console.log('📅 Menu du jour programmé');

      // Ajouter les paramètres de la boutique
      const settings = [
        { key: 'shop_name', value: 'Darna Délices' },
        { key: 'shop_description', value: 'Plats faits maison marocains authentiques' },
        { key: 'shop_phone', value: '+212600000001' },
        { key: 'shop_address', value: 'Casablanca, Maroc' },
        { key: 'whatsapp_number', value: '+212600000001' },
        { key: 'opening_time', value: '09:00' },
        { key: 'closing_time', value: '21:00' },
        { key: 'is_open_override', value: '' },
        { key: 'currency', value: 'DH' },
        { key: 'delivery_info', value: 'Livraison disponible dans un rayon de 5 km' },
        { key: 'min_order_cents', value: '5000' }
      ];

      for (const setting of settings) {
        await prisma.setting.upsert({
          where: { key: setting.key },
          update: { value: setting.value },
          create: setting
        });
      }

      console.log('⚙️  Paramètres de la boutique configurés');
    } else {
      console.log('✅ Base de données déjà initialisée');
    }

    console.log('✨ Base de données PostgreSQL prête !');
    console.log('');
    console.log('🔑 Comptes de test :');
    console.log('   Admin   : +212600000001 / Admin123!');
    console.log('   Client  : +212600000002 / Client123!');
    console.log('');
  } catch (e) {
    console.error('❌ Erreur lors de l\'initialisation :', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
