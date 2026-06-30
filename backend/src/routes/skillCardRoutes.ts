import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticateToken, authorizeRole } from '../middlewares/auth';
import * as controller from '../controllers/skillCardController';

const router = Router();

const makeStorage = (directory: string) => multer.diskStorage({
    destination: (_req, _file, callback) => {
        fs.mkdirSync(directory, { recursive: true });
        callback(null, directory);
    },
    filename: (_req, file, callback) => {
        callback(null, `${file.fieldname}-${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`);
    },
});

const cardUpload = multer({
    storage: makeStorage('uploads/skill-cards'),
    limits: { fileSize: 15 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
        const valid = file.fieldname === 'image'
            ? file.mimetype.startsWith('image/')
            : file.fieldname === 'audio' && file.mimetype.startsWith('audio/');
        if (valid) callback(null, true);
        else callback(new Error('Invalid media type'));
    },
});

const recordingUpload = multer({
    storage: makeStorage('uploads/skill-card-recordings'),
    limits: { fileSize: 20 * 1024 * 1024 },
    fileFilter: (_req, file, callback) => {
        if (file.mimetype.startsWith('audio/')) callback(null, true);
        else callback(new Error('Invalid audio type'));
    },
});

router.use(authenticateToken);

router.get('/admin/cards', authorizeRole(['ADMIN']), controller.listAdminCards);
router.post(
    '/admin/cards',
    authorizeRole(['ADMIN']),
    cardUpload.fields([{ name: 'image', maxCount: 1 }, { name: 'audio', maxCount: 1 }]),
    controller.createCard,
);
router.put(
    '/admin/cards/:id',
    authorizeRole(['ADMIN']),
    cardUpload.fields([{ name: 'image', maxCount: 1 }, { name: 'audio', maxCount: 1 }]),
    controller.updateCard,
);
router.delete('/admin/cards/:id', authorizeRole(['ADMIN']), controller.deactivateCard);
router.get('/admin/children/:childId/report', authorizeRole(['ADMIN']), controller.getChildReport);

router.get('/children/:childId/session', controller.getChildSession);
router.post('/children/:childId/weekly-session/retake', controller.retakeWeeklySession);
router.post('/children/:childId/cards/:cardId/audio-complete', controller.completeAudio);
router.post(
    '/children/:childId/cards/:cardId/recordings',
    recordingUpload.single('audio'),
    controller.uploadRecording,
);
router.post(
    '/children/:childId/cards/:cardId/categories/:categoryId/warnings',
    controller.addTimingWarning,
);
router.post(
    '/children/:childId/cards/:cardId/categories/:categoryId/complete',
    controller.completeCategory,
);

export default router;
