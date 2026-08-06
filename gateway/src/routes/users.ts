import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/authenticate';
import { proxy } from './proxy';
import { z } from 'zod';

const router = Router();

const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(60).optional(),
  city: z.string().max(60).optional(),
  bio: z.string().max(300).optional(),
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

// POST /api/users/sync — called after first login to create/upsert user in Postgres
router.post('/sync', authenticate, proxy);

// GET /api/users/me — get own profile
router.get('/me', authenticate, proxy);

// PUT /api/users/me — update own profile
router.put('/me', authenticate, validateBody(updateProfileSchema), proxy);

// GET /api/users/:id/listings — public profile listings
router.get('/:id/listings', proxy);

export default router;
