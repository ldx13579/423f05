import { Request, Response, NextFunction } from 'express';
import { body, validationResult, param } from 'express-validator';
import { Types } from 'mongoose';
import { User, Recipe, Feed, Favorite } from '../models';
import fs from 'fs';
import path from 'path';
import { config } from '../config';

export const updateProfileValidators = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: 2, max: 20 })
    .withMessage('用户名需要2-20个字符'),
  body('bio')
    .optional()
    .isLength({ max: 200 })
    .withMessage('个人简介最多200个字符')
];

export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: '无效的用户ID'
      });
      return;
    }

    const user = await User.findById(userId)
      .populate('following', 'username avatar')
      .populate('followers', 'username avatar');

    if (!user) {
      res.status(404).json({
        success: false,
        message: '用户不存在'
      });
      return;
    }

    const recipeCount = await Recipe.countDocuments({
      author: userId,
      isPublished: true
    });

    const feedCount = await Feed.countDocuments({ author: userId });

    let isFollowing = false;
    if (req.user && req.user._id.toString() !== userId) {
      isFollowing = req.user.following?.includes(userId) || false;
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          _id: user._id,
          username: user.username,
          avatar: user.avatar,
          bio: user.bio,
          followingCount: user.following.length,
          followerCount: user.followers.length,
          recipeCount,
          feedCount,
          isFollowing,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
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

    const { username, bio } = req.body;

    if (username) {
      const existingUser = await User.findOne({
        username,
        _id: { $ne: req.user._id }
      });

      if (existingUser) {
        res.status(400).json({
          success: false,
          message: '该用户名已被使用'
        });
        return;
      }
    }

    let avatar = undefined;
    if (req.file) {
      avatar = `/uploads/${req.file.filename}`;
      
      if (req.user.avatar) {
        const oldAvatarPath = path.join(config.uploadDir, path.basename(req.user.avatar));
        if (fs.existsSync(oldAvatarPath)) {
          fs.unlinkSync(oldAvatarPath);
        }
      }
    }

    const updateData: any = {};
    if (username) updateData.username = username;
    if (bio !== undefined) updateData.bio = bio;
    if (avatar) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).populate('following', 'username avatar')
     .populate('followers', 'username avatar');

    if (!user) {
      res.status(404).json({
        success: false,
        message: '用户不存在'
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: '资料更新成功',
      data: {
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          bio: user.bio,
          following: user.following,
          followers: user.followers,
          followingCount: user.following.length,
          followerCount: user.followers.length,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getUserRecipes = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: '无效的用户ID'
      });
      return;
    }

    const recipes = await Recipe.find({
      author: userId,
      isPublished: true
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username avatar');

    const total = await Recipe.countDocuments({
      author: userId,
      isPublished: true
    });

    res.status(200).json({
      success: true,
      data: {
        recipes,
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

export const getUserFeeds = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: '无效的用户ID'
      });
      return;
    }

    const feeds = await Feed.find({ author: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username avatar');

    const total = await Feed.countDocuments({ author: userId });

    res.status(200).json({
      success: true,
      data: {
        feeds,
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

export const getUserFavorites = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: '无效的用户ID'
      });
      return;
    }

    const favorites = await Favorite.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'recipe',
        populate: {
          path: 'author',
          select: 'username avatar'
        }
      });

    const recipes = favorites
      .map(fav => fav.recipe)
      .filter(recipe => recipe);

    const total = await Favorite.countDocuments({ user: userId });

    res.status(200).json({
      success: true,
      data: {
        recipes,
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

export const followUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: '无效的用户ID'
      });
      return;
    }

    if (req.user._id.toString() === userId) {
      res.status(400).json({
        success: false,
        message: '不能关注自己'
      });
      return;
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      res.status(404).json({
        success: false,
        message: '用户不存在'
      });
      return;
    }

    const isFollowing = req.user.following?.includes(userId);

    if (isFollowing) {
      res.status(400).json({
        success: false,
        message: '已经关注了该用户'
      });
      return;
    }

    await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { following: userId } }
    );

    await User.findByIdAndUpdate(
      userId,
      { $addToSet: { followers: req.user._id } }
    );

    res.status(200).json({
      success: true,
      message: '关注成功'
    });
  } catch (error) {
    next(error);
  }
};

export const unfollowUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: '无效的用户ID'
      });
      return;
    }

    const isFollowing = req.user.following?.includes(userId);

    if (!isFollowing) {
      res.status(400).json({
        success: false,
        message: '未关注该用户'
      });
      return;
    }

    await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { following: userId } }
    );

    await User.findByIdAndUpdate(
      userId,
      { $pull: { followers: req.user._id } }
    );

    res.status(200).json({
      success: true,
      message: '取消关注成功'
    });
  } catch (error) {
    next(error);
  }
};

export const getFollowing = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: '无效的用户ID'
      });
      return;
    }

    const user = await User.findById(userId)
      .populate({
        path: 'following',
        options: {
          sort: { createdAt: -1 },
          skip,
          limit
        }
      });

    if (!user) {
      res.status(404).json({
        success: false,
        message: '用户不存在'
      });
      return;
    }

    const total = user.following.length;

    res.status(200).json({
      success: true,
      data: {
        users: user.following,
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

export const getFollowers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    if (!Types.ObjectId.isValid(userId)) {
      res.status(400).json({
        success: false,
        message: '无效的用户ID'
      });
      return;
    }

    const user = await User.findById(userId)
      .populate({
        path: 'followers',
        options: {
          sort: { createdAt: -1 },
          skip,
          limit
        }
      });

    if (!user) {
      res.status(404).json({
        success: false,
        message: '用户不存在'
      });
      return;
    }

    const total = user.followers.length;

    res.status(200).json({
      success: true,
      data: {
        users: user.followers,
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
