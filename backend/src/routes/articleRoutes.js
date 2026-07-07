import { Router } from 'express';
import {
  createArticle,
  deleteArticle,
  getArticleById,
  listArticles,
  publishArticle,
  updateArticle,
} from '../controllers/articleController.js';
import protect from '../middleware/authMiddleware.js';
import allowRoles from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', listArticles);
router.post('/', allowRoles('teacher'), createArticle);
router.get('/:id', getArticleById);
router.put('/:id', allowRoles('teacher'), updateArticle);
router.delete('/:id', allowRoles('teacher'), deleteArticle);
router.post('/:id/publish', allowRoles('teacher'), publishArticle);

export default router;

