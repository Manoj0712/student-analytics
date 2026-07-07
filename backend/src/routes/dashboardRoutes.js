import { Router } from 'express';
import { getStudentDashboard, getTeacherDashboard } from '../controllers/dashboardController.js';
import protect from '../middleware/authMiddleware.js';
import allowRoles from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect);
router.get('/teacher', allowRoles('teacher'), getTeacherDashboard);
router.get('/student', allowRoles('student'), getStudentDashboard);

export default router;

