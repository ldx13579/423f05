import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  getUserRecipes,
  getUserFeeds,
  getUserFavorites,
  followUser,
  unfollowUser,
  getFollowing,
  getFollowers,
  updateProfileValidators
} from '../controllers';
import { protect, optionalAuth, uploadSingle } from '../middleware';

const router = Router();

router.get('/profile/:userId', optionalAuth, getProfile);
router.get('/:userId/recipes', getUserRecipes);
router.get('/:userId/feeds', getUserFeeds);
router.get('/:userId/favorites', getUserFavorites);
router.get('/:userId/following', getFollowing);
router.get('/:userId/followers', getFollowers);

router.use(protect);

router.put('/profile', uploadSingle, updateProfileValidators, updateProfile);
router.post('/follow/:userId', followUser);
router.delete('/follow/:userId', unfollowUser);

export { router as userRoutes };
