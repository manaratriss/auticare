import { Router } from 'express';
import * as AssessmentController from '../controllers/assessmentController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.use(authenticateToken);

router.post('/submit', AssessmentController.submitAssessment);
router.get('/history/:childId', AssessmentController.getAssessmentHistory);
router.get('/questions/:childId', AssessmentController.getQuestionsForChild);
router.get('/instructions/:childId', AssessmentController.getInstructionsForChild);

export default router;
