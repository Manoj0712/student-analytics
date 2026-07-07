import { Router } from 'express';
import { createHighlight, deleteHighlight, getMyHighlights } from '../controllers/highlightController.js';
import protect from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.post('/', createHighlight);
router.get('/mine', getMyHighlights);
router.delete('/:id', deleteHighlight);

export default router;

