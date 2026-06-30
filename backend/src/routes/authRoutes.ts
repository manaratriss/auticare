// import { Router } from 'express';
// import * as AuthController from '../controllers/authController';
// import { authenticateToken } from '../middlewares/auth';

// const router = Router();

// // مسارات المصادقة
// router.post('/register', AuthController.register);
// router.post('/login', AuthController.login);
// router.get('/me', authenticateToken, AuthController.getMe);
// router.post('/forgot-password', AuthController.forgotPassword);

// // المسار الصحيح لاستعادة كلمة المرور
// // قمنا بربطه مباشرة بالدالة الموجودة في AuthController
// router.post('/reset-password', AuthController.resetPassword);

// export default router;
import { Router } from 'express';
import * as AuthController from '../controllers/authController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.get('/me', authenticateToken, AuthController.getMe);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/reset-password', AuthController.resetPassword);
router.post('/google', AuthController.googleLogin);

export default router;