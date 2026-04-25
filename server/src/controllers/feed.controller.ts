import { Request, Response, NextFunction } from 'express';
import { body, validationResult, param } from 'express-validator';
import { Types } from 'mongoose';
import { Feed, Like, User } from '../models';

export const feedValidators = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('动态内容不能为空')
    .isLength({ max: 500 })
    .withMessage('动态最多500个字符')
];

export const createFeed = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        message: errors.array()[0].msg
      });
      return;
    }

    const { content, images } = req.body;

    const feed = await Feed.create({
      content,
      images: images || [],
      author: req.user._id
    });

    await feed.populate('author', 'username avatar');

    res.status(201).json({
      success: true,
      message: '动态发布成功',
      data: {
        feed
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateFeed = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { feedId } = req.params;

    if (!Types.ObjectId.isValid(feedId)) {
      res.status(400).json({
        success: false,
        message: '无效的动态ID'
      });
      return;
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({
        success: false,
        message: errors.array()[0].msg
      });
      return;
    }

    const feed = await Feed.findOne({
      _id: feedId,
      author: req.user._id
    });

    if (!feed) {
      res.status(404).json({
        success: false,
        message: '动态不存在或无权限编辑'
      });
      return;
    }

    const { content, images } = req.body;

    const updatedFeed = await Feed.findByIdAndUpdate(
      feedId,
      {
        content,
        images: images !== undefined ? images : feed.images
      },
      { new: true, runValidators: true }
    ).populate('author', 'username avatar');

    res.status(200).json({
      success: true,
      message: '动态更新成功',
      data: {
        feed: updatedFeed
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteFeed = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { feedId } = req.params;

    if (!Types.ObjectId.isValid(feedId)) {
      res.status(400).json({
        success: false,
        message: '无效的动态ID'
      });
      return;
    }

    const feed = await Feed.findOne({
      _id: feedId,
      author: req.user._id
    });

    if (!feed) {
      res.status(404).json({
        success: false,
        message: '动态不存在或无权限删除'
      });
      return;
    }

    await Like.deleteMany({ targetId: feedId, targetType: 'feed' });
    await Feed.findByIdAndDelete(feedId);

    res.status(200).json({
      success: true,
      message: '动态删除成功'
    });
  } catch (error) {
    next(error);
  }
};

export const getFeed = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { feedId } = req.params;

    if (!Types.ObjectId.isValid(feedId)) {
      res.status(400).json({
        success: false,
        message: '无效的动态ID'
      });
      return;
    }

    const feed = await Feed.findById(feedId)
      .populate('author', 'username avatar bio');

    if (!feed) {
      res.status(404).json({
        success: false,
        message: '动态不存在'
      });
      return;
    }

    let isLiked = false;
    if (req.user) {
      isLiked = feed.likes?.includes(req.user._id) || false;
    }

    res.status(200).json({
      success: true,
      data: {
        feed: {
          ...feed.toObject(),
          isLiked
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getFeeds = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    let filter: any = {};

    if (req.query.following === 'true' && req.user) {
      filter.author = { $in: req.user.following };
    }

    const feeds = await Feed.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username avatar');

    const total = await Feed.countDocuments(filter);

    const feedsWithLiked = feeds.map(feed => {
      let isLiked = false;
      if (req.user) {
        isLiked = feed.likes?.includes(req.user._id) || false;
      }
      return {
        ...feed.toObject(),
        isLiked
      };
    });

    res.status(200).json({
      success: true,
      data: {
        feeds: feedsWithLiked,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const likeFeed = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { feedId } = req.params;

    if (!Types.ObjectId.isValid(feedId)) {
      res.status(400).json({
        success: false,
        message: '无效的动态ID'
      });
      return;
    }

    const feed = await Feed.findById(feedId);

    if (!feed) {
      res.status(404).json({
        success: false,
        message: '动态不存在'
      });
      return;
    }

    const isLiked = feed.likes?.includes(req.user._id);

    if (isLiked) {
      res.status(400).json({
        success: false,
        message: '已经点赞了'
      });
      return;
    }

    await Feed.findByIdAndUpdate(feedId, {
      $addToSet: { likes: req.user._id },
      $inc: { likeCount: 1 }
    });

    res.status(200).json({
      success: true,
      message: '点赞成功'
    });
  } catch (error) {
    next(error);
  }
};

export const unlikeFeed = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { feedId } = req.params;

    if (!Types.ObjectId.isValid(feedId)) {
      res.status(400).json({
        success: false,
        message: '无效的动态ID'
      });
      return;
    }

    const feed = await Feed.findById(feedId);

    if (!feed) {
      res.status(404).json({
        success: false,
        message: '动态不存在'
      });
      return;
    }

    const isLiked = feed.likes?.includes(req.user._id);

    if (!isLiked) {
      res.status(400).json({
        success: false,
        message: '未点赞该动态'
      });
      return;
    }

    await Feed.findByIdAndUpdate(feedId, {
      $pull: { likes: req.user._id },
      $inc: { likeCount: -1 }
    });

    res.status(200).json({
      success: true,
      message: '取消点赞成功'
    });
  } catch (error) {
    next(error);
  }
};
