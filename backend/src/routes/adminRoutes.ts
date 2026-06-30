import { Router } from 'express';
import * as AdminController from '../controllers/adminController';
import multer from 'multer';
import { authenticateToken, authorizeRole } from '../middlewares/auth';

const upload = multer({ storage: multer.memoryStorage() });

const router = Router();

router.use(authenticateToken);
router.use(authorizeRole(['ADMIN']));

router.post('/versions', AdminController.createVersion);
router.post('/versions/activate', AdminController.activateVersion);
router.post('/questions', AdminController.addQuestion);
router.post('/questions/import', upload.single('file'), AdminController.importQuestions);

router.post('/scoring-conversions', AdminController.addScoringConversion);
router.get('/scoring-conversions', AdminController.getScoringConversions);
router.put('/scoring-conversions/:id', AdminController.updateScoringConversion);
router.delete('/scoring-conversions/:id', AdminController.deleteScoringConversion);

router.post('/severity-conversions', AdminController.addSeverityConversion);
router.get('/severity-conversions', AdminController.getSeverityConversions);
router.put('/severity-conversions/:id', AdminController.updateSeverityConversion);
router.delete('/severity-conversions/:id', AdminController.deleteSeverityConversion);

// [NEW] Autism Index Mapping Routes
router.post('/autism-index-mappings', AdminController.createAutismIndexMappings);
router.get('/autism-index-mappings', AdminController.getAutismIndexMappings);
router.put('/autism-index-mappings/:id', AdminController.updateAutismIndexMapping);
router.delete('/autism-index-mappings/:id', AdminController.deleteAutismIndexMapping);

router.get('/versions', AdminController.getVersions);
router.get('/users', AdminController.getUsers);

router.get('/subscales', AdminController.getSubscales);
router.post('/subscales', AdminController.createSubscale);
router.put('/subscales/:id', AdminController.updateSubscale);
router.delete('/subscales/:id', AdminController.deleteSubscale);

router.get('/questions', AdminController.getQuestions);
router.put('/questions/:id', AdminController.updateQuestion);
router.delete('/questions/:id', AdminController.deleteQuestion);

router.get('/subscale-instructions', AdminController.getInstructions);
router.get('/subscale-instructions/:subscaleId', AdminController.getInstruction);
router.post('/subscale-instructions', AdminController.createInstruction);
router.put('/subscale-instructions/:id', AdminController.updateInstruction);
router.delete('/subscale-instructions/:id', AdminController.deleteInstruction);

router.get('/severity-labels', AdminController.getSeverityLabels);

router.get('/overview', AdminController.getOverview);
router.get('/stats', AdminController.getStats);

export default router;
