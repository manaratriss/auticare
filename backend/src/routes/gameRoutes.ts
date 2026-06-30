import { Router } from 'express';
import * as GameController from '../controllers/gameController';
import { authenticateToken, authorizeRole } from '../middlewares/auth';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = Router();

// Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'uploads/games';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Public/Authenticated routes (Children/Parents can view)
router.get('/', authenticateToken, GameController.getGames);
router.get('/:gameId/categories', authenticateToken, GameController.getCategories);
router.get('/categories/:categoryId/items', authenticateToken, GameController.getGameItems);

// Admin only routes
// أضيفي هذا السطر أسفل الـ Admin only routes
router.get('/categories/admin/all', authenticateToken, authorizeRole(['ADMIN']), GameController.getAllCategoriesForAdmin);
router.post('/categories', authenticateToken, authorizeRole(['ADMIN']), GameController.createCategory);
router.put('/categories/:id', authenticateToken, authorizeRole(['ADMIN']), GameController.updateCategory);

router.delete('/categories/:id', authenticateToken, authorizeRole(['ADMIN']), GameController.deleteCategory);

router.get('/categories/:categoryId/stages', authenticateToken, GameController.getStages);
router.post('/stages', authenticateToken, authorizeRole(['ADMIN']), GameController.createStage);
router.delete('/stages/:id', authenticateToken, authorizeRole(['ADMIN']), GameController.deleteStage);

router.post('/items', authenticateToken, authorizeRole(['ADMIN']), upload.single('image'), GameController.uploadGameItem);
router.delete('/items/:id', authenticateToken, authorizeRole(['ADMIN']), GameController.deleteGameItem);

export default router;
