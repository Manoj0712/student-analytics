import { Router } from 'express';
import { getMyTracking, recordRead } from '../controllers/trackingController.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.post('/read', recordRead);
router.get('/mine', getMyTracking);

export default router;

