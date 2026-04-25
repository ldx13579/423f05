import { Router } from 'express';
import {
  createFeed,
  updateFeed,
  deleteFeed,
  getFeed,
  getFeeds,
  likeFeed,
  unlikeFeed,
  feedValidators
} from '../controllers';
import { protect, optionalAuth } from '../middleware';

const router = Router();

router.get('/', optionalAuth, getFeeds);
router.get('/:feedId', optionalAuth, getFeed);

router.use(protect);

router.post('/', feedValidators, createFeed);
router.put('/:feedId', feedValidators, updateFeed);
router.delete('/:feedId', deleteFeed);

router.post('/:feedId/like', likeFeed);
router.delete('/:feedId/like', unlikeFeed);

export { router as feedRoutes };
