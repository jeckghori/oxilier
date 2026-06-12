import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@12345', 10);
  const ownerPassword = await bcrypt.hash('Owner@123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@storeratings.com' },
    update: {},
    create: {
      name: 'System Administrator Account',
      email: 'admin@storeratings.com',
      passwordHash: adminPassword,
      address: '100 Admin Plaza, Suite 500, Corporate District, Metro City 10001',
      role: Role.ADMIN,
    },
  });

  const normalUser = await prisma.user.upsert({
    where: { email: 'user@storeratings.com' },
    update: {},
    create: {
      name: 'John Michael Anderson Smith',
      email: 'user@storeratings.com',
      passwordHash: userPassword,
      address: '245 Oak Street, Apartment 12B, Riverside Neighborhood, Springfield 62704',
      role: Role.USER,
    },
  });

  const storeOwner = await prisma.user.upsert({
    where: { email: 'owner@storeratings.com' },
    update: {},
    create: {
      name: 'Sarah Elizabeth Thompson Owner',
      email: 'owner@storeratings.com',
      passwordHash: ownerPassword,
      address: '789 Commerce Boulevard, Retail Park Unit 3, Downtown Business Zone 90210',
      role: Role.STORE_OWNER,
    },
  });

  const store1 = await prisma.store.upsert({
    where: { email: 'freshmart@storeratings.com' },
    update: {},
    create: {
      name: 'FreshMart Organic Grocery Store',
      email: 'freshmart@storeratings.com',
      address: '456 Market Street, Shopping Center Level 1, Downtown District 10002',
      ownerId: storeOwner.id,
    },
  });

  const store2 = await prisma.store.upsert({
    where: { email: 'techhub@storeratings.com' },
    update: {},
    create: {
      name: 'TechHub Electronics and Gadgets',
      email: 'techhub@storeratings.com',
      address: '321 Innovation Avenue, Tech Park Building C, Silicon Valley 94025',
      ownerId: storeOwner.id,
    },
  });

  await prisma.rating.upsert({
    where: {
      userId_storeId: { userId: normalUser.id, storeId: store1.id },
    },
    update: { value: 4 },
    create: { userId: normalUser.id, storeId: store1.id, value: 4 },
  });

  console.log('Seed data created:');
  console.log(`  Admin: ${admin.email} / Admin@123`);
  console.log(`  User:  ${normalUser.email} / User@12345`);
  console.log(`  Owner: ${storeOwner.email} / Owner@123`);
  console.log(`  Stores: ${store1.name}, ${store2.name}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
