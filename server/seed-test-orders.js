/**
 * Script to seed test orders for Orders Management page testing
 * Run with: node seed-test-orders.js
 */

import prisma from './database/prisma.js';

async function seedOrders() {
  try {
    console.log('🌱 Seeding test orders...');

    // Get or create a client user
    let client = await prisma.user.findUnique({
      where: { phone: '+212600000002' }
    });

    if (!client) {
      console.log('ℹ️  Client not found, creating test client...');
      client = await prisma.user.create({
        data: {
          phone: '+212600000002',
          passwordHash: '$2b$10$dummyHash', // This would be bcrypt in real scenario
          firstName: 'Karim',
          lastName: 'Alaoui',
          address: 'Appartement 12, Résidence Les Palmiers, Quartier Agdal, Rabat',
          role: 'CLIENT'
        }
      });
      console.log('✅ Test client created');
    }

    // Check if orders already exist
    const existingOrders = await prisma.order.count();
    if (existingOrders > 0) {
      console.log(`ℹ️  Database already contains ${existingOrders} orders. Skipping seed.`);
      console.log('💡 To reseed, delete orders manually or modify this script.');
      return;
    }

    // Get some dishes
    const dishes = await prisma.dish.findMany({ take: 10 });
    if (dishes.length === 0) {
      console.log('❌ No dishes found in database. Please create dishes first.');
      return;
    }

    // Sample order data
    const orderStatuses = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'];
    const clientNames = [
      { first: 'Karim', last: 'Alaoui' },
      { first: 'Meryem', last: 'Benali' },
      { first: 'Omar', last: 'Tazi' },
      { first: 'Fatima', last: 'Zahra' },
      { first: 'Mohammed', last: 'Hassan' },
      { first: 'Sarah', last: 'Khalil' },
      { first: 'Youssef', last: 'Bouali' },
      { first: 'Leila', last: 'Mansouri' },
    ];

    const addresses = [
      'Appartement 12, Résidence Les Palmiers, Quartier Agdal, Rabat',
      'Villa 5, Rue Mohammed V, Salé',
      'Immeuble Zahra, Boulevard Zerktouni, Casablanca',
      'Maison 42, Quartier Hivernage, Marrakech',
      'Appartement 7, Avenue Hassan II, Fès',
    ];

    // Create test orders
    let createdCount = 0;
    
    for (let i = 0; i < 12; i++) {
      const clientName = clientNames[i % clientNames.length];
      const status = orderStatuses[i % orderStatuses.length];
      
      // Create or get client
      let orderClient = await prisma.user.findFirst({
        where: {
          firstName: clientName.first,
          lastName: clientName.last
        }
      });

      if (!orderClient) {
        orderClient = await prisma.user.create({
          data: {
            phone: `+2126${String(i).padStart(8, '0')}`,
            passwordHash: '$2b$10$dummyHash',
            firstName: clientName.first,
            lastName: clientName.last,
            address: addresses[i % addresses.length],
            role: 'CLIENT'
          }
        });
      }

      // Select 2-5 random dishes
      const dishCount = Math.floor(Math.random() * 4) + 2;
      const selectedDishes = [];
      for (let j = 0; j < dishCount; j++) {
        const randomDish = dishes[Math.floor(Math.random() * dishes.length)];
        selectedDishes.push({
          dishId: randomDish.id,
          quantity: Math.floor(Math.random() * 3) + 1,
          unitPriceCents: randomDish.priceCents
        });
      }

      // Calculate total
      const totalCents = selectedDishes.reduce(
        (sum, item) => sum + (item.unitPriceCents * item.quantity),
        0
      );

      // Create order
      const order = await prisma.order.create({
        data: {
          userId: orderClient.id,
          totalCents: totalCents,
          status: status,
          deliveryAddress: addresses[i % addresses.length],
          notes: i % 3 === 0 ? 'Pas de piment' : null,
          items: {
            create: selectedDishes.map(item => ({
              dishId: item.dishId,
              quantity: item.quantity,
              unitPriceCents: item.unitPriceCents
            }))
          }
        },
        include: { items: true }
      });

      createdCount++;
      console.log(`✅ Created order #${order.id} (${status}) for ${orderClient.firstName} ${orderClient.lastName}`);
    }

    console.log(`\n🎉 Successfully seeded ${createdCount} test orders!`);
    console.log('📊 Order statuses distributed:');
    const counts = await prisma.order.groupBy({
      by: ['status'],
      _count: true
    });
    counts.forEach(count => {
      console.log(`   - ${count.status}: ${count._count}`);
    });

  } catch (error) {
    console.error('❌ Error seeding orders:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seedOrders();
