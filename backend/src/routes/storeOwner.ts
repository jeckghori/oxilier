import { Router } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { authenticate, authorize, parseSortParams, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

router.use(authenticate, authorize(Role.STORE_OWNER));

router.get(
  '/dashboard',
  asyncHandler(async (req: AuthRequest, res) => {
    const ownerId = req.user!.userId;

    const stores = await prisma.store.findMany({
      where: { ownerId },
      select: { id: true, name: true, email: true, address: true },
      orderBy: { name: 'asc' },
    });

    if (stores.length === 0) {
      res.json({ stores: [], raters: [], averageRating: null });
      return;
    }

    const storeIds = stores.map((s) => s.id);

    const ratings = await prisma.rating.findMany({
      where: { storeId: { in: storeIds } },
      include: {
        user: {
          select: { id: true, name: true, email: true, address: true },
        },
        store: {
          select: { id: true, name: true },
        },
      },
    });

    const averageRating =
      ratings.length > 0
        ? Number((ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length).toFixed(2))
        : null;

    const raters = ratings.map((r) => ({
      id: r.user.id,
      name: r.user.name,
      email: r.user.email,
      address: r.user.address,
      rating: r.value,
      storeName: r.store.name,
      submittedAt: r.createdAt,
    }));

    res.json({ stores, averageRating, raters });
  })
);

router.get(
  '/raters',
  asyncHandler(async (req: AuthRequest, res) => {
    const ownerId = req.user!.userId;
    const { name, email, address, sortBy, sortOrder } = req.query;

    const stores = await prisma.store.findMany({ where: { ownerId }, select: { id: true } });
    if (stores.length === 0) {
      res.json({ raters: [] });
      return;
    }

    const orderBy = parseSortParams(
      sortBy as string,
      sortOrder as string,
      ['createdAt']
    );

    const ratings = await prisma.rating.findMany({
      where: {
        storeId: { in: stores.map((s) => s.id) },
        user: {
          ...(name ? { name: { contains: String(name), mode: 'insensitive' } } : {}),
          ...(email ? { email: { contains: String(email), mode: 'insensitive' } } : {}),
          ...(address ? { address: { contains: String(address), mode: 'insensitive' } } : {}),
        },
      },
      orderBy,
      include: {
        user: {
          select: { id: true, name: true, email: true, address: true },
        },
        store: {
          select: { name: true },
        },
      },
    });

    const raters = ratings.map((r) => ({
      id: r.user.id,
      name: r.user.name,
      email: r.user.email,
      address: r.user.address,
      rating: r.value,
      storeName: r.store.name,
      submittedAt: r.createdAt,
    }));

    res.json({ raters });
  })
);

export default router;
