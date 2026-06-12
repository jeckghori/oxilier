import { Router } from 'express';
import { Prisma, Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, parseSortParams, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

router.use(authenticate, authorize(Role.USER));

router.get(
  '/stores',
  asyncHandler(async (req: AuthRequest, res) => {
    const { name, address, sortBy, sortOrder } = req.query;
    const userId = req.user!.userId;

    const where: Prisma.StoreWhereInput = {};
    if (name) where.name = { contains: String(name), mode: 'insensitive' };
    if (address) where.address = { contains: String(address), mode: 'insensitive' };

    const orderBy = parseSortParams(
      sortBy as string,
      sortOrder as string,
      ['name', 'address', 'email', 'createdAt']
    );

    const stores = await prisma.store.findMany({
      where,
      orderBy,
      select: {
        id: true,
        name: true,
        address: true,
        email: true,
        ratings: {
          select: { value: true, userId: true },
        },
      },
    });

    const formattedStores = stores.map((store) => {
      const userRating = store.ratings.find((r) => r.userId === userId)?.value ?? null;
      const overallRating =
        store.ratings.length > 0
          ? Number(
              (
                store.ratings.reduce((sum, r) => sum + r.value, 0) / store.ratings.length
              ).toFixed(2)
            )
          : null;

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        email: store.email,
        overallRating,
        userRating,
      };
    });

    res.json({ stores: formattedStores });
  })
);

router.post(
  '/stores/:storeId/ratings',
  asyncHandler(async (req: AuthRequest, res) => {
    const storeId = String(req.params.storeId);
    const { value } = req.body;
    const userId = req.user!.userId;

    if (!value || value < 1 || value > 5 || !Number.isInteger(value)) {
      res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
      return;
    }

    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const existing = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId } },
    });

    if (existing) {
      res.status(409).json({ error: 'You have already rated this store. Use PUT to update.' });
      return;
    }

    const rating = await prisma.rating.create({
      data: { userId, storeId, value },
      select: { id: true, value: true, storeId: true, createdAt: true },
    });

    res.status(201).json({ rating });
  })
);

router.put(
  '/stores/:storeId/ratings',
  asyncHandler(async (req: AuthRequest, res) => {
    const storeId = String(req.params.storeId);
    const { value } = req.body;
    const userId = req.user!.userId;

    if (!value || value < 1 || value > 5 || !Number.isInteger(value)) {
      res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
      return;
    }

    const existing = await prisma.rating.findUnique({
      where: { userId_storeId: { userId, storeId } },
    });

    if (!existing) {
      res.status(404).json({ error: 'No existing rating found. Use POST to submit.' });
      return;
    }

    const rating = await prisma.rating.update({
      where: { id: existing.id },
      data: { value },
      select: { id: true, value: true, storeId: true, updatedAt: true },
    });

    res.json({ rating });
  })
);

export default router;
