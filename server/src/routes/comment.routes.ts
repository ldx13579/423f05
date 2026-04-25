import { Router } from 'express';
import {
  createComment,
  updateComment,
  deleteComment,
  getRecipeComments,
  likeComment,
  unlikeComment,
  commentValidators
} from '../controllers';
import { protect, optionalAuth } from '../middleware';

const router = Router();

router.get('/recipe/:recipeId', optionalAuth, getRecipeComments);

router.use(protect);

router.post('/recipe/:recipeId', commentValidators, createComment);
router.put('/:commentId', commentValidators, updateComment);
router.delete('/:commentId', deleteComment);

router.post('/:commentId/like', likeComment);
router.delete('/:commentId/like', unlikeComment);

export { router as commentRoutes };
