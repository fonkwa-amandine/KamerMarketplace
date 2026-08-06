import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { proxy } from './proxy';

const router = Router();

// All admin routes require a valid Firebase token.
// Spring Boot will additionally verify ROLE_ADMIN via the admin_users table.
router.use(authenticate);

router.get('/me',                    proxy);
router.get('/stats',                 proxy);
router.get('/users',                 proxy);
router.patch('/users/:uid/active',   proxy);
router.get('/listings',              proxy);
router.patch('/listings/:id/status', proxy);
router.delete('/listings/:id',       proxy);

export default router;
