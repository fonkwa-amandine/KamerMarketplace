import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/authenticate';
import { proxy } from './proxy';
import { z } from 'zod';

const router = Router();

const createCategorySchema = z.object({
  name: z.string().min(2).max(60),
  icon: z.string().max(10).optional(),
  description: z.string().max(200).optional(),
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

// GET /api/categories — public
router.get('/', proxy);

// POST /api/categories — requires auth (any logged-in user can create)
router.post('/', authenticate, validateBody(createCategorySchema), proxy);

// PUT /api/categories/:id — requires auth
router.put('/:id', authenticate, validateBody(createCategorySchema.partial()), proxy);

// DELETE /api/categories/:id — requires auth
router.delete('/:id', authenticate, proxy);

export default router;
