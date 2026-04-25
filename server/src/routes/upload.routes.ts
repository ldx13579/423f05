import { Router } from 'express';
import { uploadImage, uploadMultipleImages, deleteImage } from '../controllers';
import { protect, uploadSingle, uploadMultiple } from '../middleware';

const router = Router();

router.use(protect);

router.post('/', uploadSingle, uploadImage);
router.post('/multiple', uploadMultiple, uploadMultipleImages);
router.delete('/:filename', deleteImage);

export { router as uploadRoutes };
