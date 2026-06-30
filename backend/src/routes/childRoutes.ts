import { Router } from 'express';
import * as ChildController from '../controllers/childController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

// Apply auth middleware to all child routes
router.use(authenticateToken);

router.get('/all', ChildController.getAllChildren);
router.get('/', ChildController.getMyChildren);
router.post('/', ChildController.addChild);
router.get('/:id', ChildController.getChild);
router.put('/:id', ChildController.updateChild);
router.delete('/:id', ChildController.deleteChild);

export default router;
