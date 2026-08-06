import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/authenticate';
import { proxy } from './proxy';
import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

const router = Router();

// Validation schema for creating a listing
const createListingSchema = z.object({
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(2000),
  price: z.number().positive(),
  condition: z.enum(['Neuf', 'Très bon état', 'Bon état', 'État correct', 'Pour pièces']),
  cityId: z.number().int().positive(),
  categoryId: z.number().int().positive(),
  imageUrls: z.array(z.string().url()).min(3, 'Au moins 3 photos sont requises').max(5),
});

function validateBody(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ error: 'Validation failed', details: result.error.flatten().fieldErrors });
      return;
    }
    req.body = result.data;
    next();
  };
}

// GET /api/listings — public with optional auth (guests see limited results)
router.get('/', optionalAuth, (req, res, next) => {
  // If guest, limit to 3 items — Spring Boot reads X-User-Id header
  // and returns full results only when it is present
  proxy(req, res, next);
});

// GET /api/listings/:id — requires auth
router.get('/:id', authenticate, proxy);

// POST /api/listings — requires auth + validated body
router.post('/', authenticate, validateBody(createListingSchema), proxy);

// PUT /api/listings/:id — requires auth
router.put('/:id', authenticate, validateBody(createListingSchema.partial()), proxy);

// DELETE /api/listings/:id — requires auth
router.delete('/:id', authenticate, proxy);

export default router;
