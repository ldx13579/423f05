import { Router } from 'express';
import {
  register,
  login,
  getCurrentUser,
  registerValidators,
  loginValidators
} from '../controllers';
import { protect } from '../middleware';

const router = Router();

router.post('/register', registerValidators, register);
router.post('/login', loginValidators, login);
router.get('/me', protect, getCurrentUser);

export { router as authRoutes };
