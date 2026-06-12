import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Prisma, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import {
  validateName,
  validateEmail,
  validatePassword,
  validateAddress,
} from '../lib/validation';
import { authenticate, authorize, parseSortParams, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

router.use(authenticate, authorize(Role.ADMIN));

async function getStoreAverageRating(storeId: string): Promise<number | null> {
  const result = await prisma.rating.aggregate({
    where: { storeId },
    _avg: { value: true },
  });
  return result._avg.value;
}

async function getOwnerAverageRating(ownerId: string): Promise<number | null> {
  const stores = await prisma.store.findMany({ where: { ownerId }, select: { id: true } });
  if (stores.length === 0) return null;

  const result = await prisma.rating.aggregate({
    where: { storeId: { in: stores.map((s) => s.id) } },
    _avg: { value: true },
  });
  return result._avg.value;
}

router.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    res.json({ totalUsers, totalStores, totalRatings });
  })
);

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const { name, email, address, role, sortBy, sortOrder } = req.query;

    const where: Prisma.UserWhereInput = {};
    if (name) where.name = { contains: String(name), mode: 'insensitive' };
    if (email) where.email = { contains: String(email), mode: 'insensitive' };
    if (address) where.address = { contains: String(address), mode: 'insensitive' };
    if (role && Object.values(Role).includes(role as Role)) {
      where.role = role as Role;
    }

    const orderBy = parseSortParams(
      sortBy as string,
      sortOrder as string,
      ['name', 'email', 'address', 'role', 'createdAt']
    );

    const users = await prisma.user.findMany({
      where,
      orderBy,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    const usersWithRating = await Promise.all(
      users.map(async (user) => {
        if (user.role !== Role.STORE_OWNER) {
          return { ...user, rating: null };
        }
        const rating = await getOwnerAverageRating(user.id);
        return { ...user, rating: rating !== null ? Number(rating.toFixed(2)) : null };
      })
    );

    res.json({ users: usersWithRating });
  })
);

router.get(
  '/users/:id',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: String(req.params.id) },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    let rating: number | null = null;
    if (user.role === Role.STORE_OWNER) {
      const avg = await getOwnerAverageRating(user.id);
      rating = avg !== null ? Number(avg.toFixed(2)) : null;
    }

    res.json({ user: { ...user, rating } });
  })
);

router.post(
  '/users',
  asyncHandler(async (req, res) => {
    const { name, email, password, address, role } = req.body;

    if (!name || !email || !password || !address || !role) {
      res.status(400).json({ error: 'All fields are required' });
      return;
    }

    if (!Object.values(Role).includes(role)) {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }

    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const addressError = validateAddress(address);

    const validationError = nameError || emailError || passwordError || addressError;
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: 'Email already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, address, role },
      select: { id: true, name: true, email: true, address: true, role: true },
    });

    res.status(201).json({ user });
  })
);

router.get(
  '/stores',
  asyncHandler(async (req, res) => {
    const { name, email, address, sortBy, sortOrder } = req.query;

    const where: Prisma.StoreWhereInput = {};
    if (name) where.name = { contains: String(name), mode: 'insensitive' };
    if (email) where.email = { contains: String(email), mode: 'insensitive' };
    if (address) where.address = { contains: String(address), mode: 'insensitive' };

    const orderBy = parseSortParams(
      sortBy as string,
      sortOrder as string,
      ['name', 'email', 'address', 'createdAt']
    );

    const stores = await prisma.store.findMany({
      where,
      orderBy,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    const storesWithRating = await Promise.all(
      stores.map(async (store) => {
        const rating = await getStoreAverageRating(store.id);
        return {
          ...store,
          rating: rating !== null ? Number(rating.toFixed(2)) : null,
        };
      })
    );

    res.json({ stores: storesWithRating });
  })
);

router.post(
  '/stores',
  asyncHandler(async (req, res) => {
    const { name, email, address, ownerId } = req.body;

    if (!name || !email || !address || !ownerId) {
      res.status(400).json({ error: 'Name, email, address, and owner are required' });
      return;
    }

    const nameError = validateName(name);
    const emailError = validateEmail(email);
    const addressError = validateAddress(address);
    const validationError = nameError || emailError || addressError;
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner) {
      res.status(404).json({ error: 'Store owner not found' });
      return;
    }

    if (owner.role !== Role.STORE_OWNER) {
      res.status(400).json({ error: 'Selected user must have the Store Owner role' });
      return;
    }

    const existingStore = await prisma.store.findUnique({ where: { email } });
    if (existingStore) {
      res.status(409).json({ error: 'Store email already exists' });
      return;
    }

    const store = await prisma.store.create({
      data: { name, email, address, ownerId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    res.status(201).json({ store: { ...store, rating: null } });
  })
);

router.get(
  '/store-owners',
  asyncHandler(async (_req, res) => {
    const owners = await prisma.user.findMany({
      where: { role: Role.STORE_OWNER },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' },
    });

    res.json({ owners });
  })
);

export default router;
