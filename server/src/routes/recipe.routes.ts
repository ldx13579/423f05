import { Router } from 'express';
import {
  createRecipe,
  updateRecipe,
  deleteRecipe,
  getRecipe,
  getRecipes,
  likeRecipe,
  unlikeRecipe,
  favoriteRecipe,
  unfavoriteRecipe,
  recipeValidators
} from '../controllers';
import { protect, optionalAuth } from '../middleware';

const router = Router();

router.get('/', optionalAuth, getRecipes);
router.get('/:recipeId', optionalAuth, getRecipe);

router.use(protect);

router.post('/', recipeValidators, createRecipe);
router.put('/:recipeId', recipeValidators, updateRecipe);
router.delete('/:recipeId', deleteRecipe);

router.post('/:recipeId/like', likeRecipe);
router.delete('/:recipeId/like', unlikeRecipe);

router.post('/:recipeId/favorite', favoriteRecipe);
router.delete('/:recipeId/favorite', unfavoriteRecipe);

export { router as recipeRoutes };
