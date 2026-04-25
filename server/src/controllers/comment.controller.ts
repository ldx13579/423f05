import { Request, Response, NextFunction } from 'express';
import { body, validationResult, param } from 'express-validator';
import { Types } from 'mongoose';
import { Comment, Recipe, Like } from '../models';

export const commentValidators = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('评论内容不能为空')
    .isLength({ max: 1000 })
    .withMessage('评论最多1000个字符'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('评分必须是1-5之间的整数')
];

export const createComment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { recipeId } = req.params;

    if (!Types.ObjectId.isValid(recipeId)) {
      res.status(400).json({
        success: false,
        message: '无效的菜谱ID'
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

    const recipe = await Recipe.findOne({
      _id: recipeId,
      isPublished: true
    });

    if (!recipe) {
      res.status(404).json({
        success: false,
        message: '菜谱不存在'
      });
      return;
    }

    const { content, rating, images } = req.body;

    const existingComment = await Comment.findOne({
      author: req.user._id,
      recipe: recipeId
    });

    if (existingComment) {
      res.status(400).json({
        success: false,
        message: '您已对该菜谱发表过评论'
      });
      return;
    }

    const comment = await Comment.create({
      content,
      rating: rating || 5,
      images: images || [],
      author: req.user._id,
      recipe: recipeId
    });

    await comment.populate('author', 'username avatar');

    const comments = await Comment.find({ recipe: recipeId });
    const totalRatings = comments.reduce((sum, c) => sum + c.rating, 0);
    const averageRating = comments.length > 0 ? totalRatings / comments.length : 0;

    await Recipe.findByIdAndUpdate(recipeId, {
      averageRating,
      ratingCount: comments.length,
      $inc: { commentCount: 1 }
    });

    res.status(201).json({
      success: true,
      message: '评论发表成功',
      data: {
        comment
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateComment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { commentId } = req.params;

    if (!Types.ObjectId.isValid(commentId)) {
      res.status(400).json({
        success: false,
        message: '无效的评论ID'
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

    const comment = await Comment.findOne({
      _id: commentId,
      author: req.user._id
    });

    if (!comment) {
      res.status(404).json({
        success: false,
        message: '评论不存在或无权限编辑'
      });
      return;
    }

    const { content, rating, images } = req.body;

    const updatedComment = await Comment.findByIdAndUpdate(
      commentId,
      {
        content,
        rating: rating !== undefined ? rating : comment.rating,
        images: images !== undefined ? images : comment.images
      },
      { new: true, runValidators: true }
    ).populate('author', 'username avatar');

    if (rating !== undefined && rating !== comment.rating) {
      const comments = await Comment.find({ recipe: comment.recipe });
      const totalRatings = comments.reduce((sum, c) => sum + c.rating, 0);
      const averageRating = comments.length > 0 ? totalRatings / comments.length : 0;

      await Recipe.findByIdAndUpdate(comment.recipe, {
        averageRating,
        ratingCount: comments.length
      });
    }

    res.status(200).json({
      success: true,
      message: '评论更新成功',
      data: {
        comment: updatedComment
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { commentId } = req.params;

    if (!Types.ObjectId.isValid(commentId)) {
      res.status(400).json({
        success: false,
        message: '无效的评论ID'
      });
      return;
    }

    const comment = await Comment.findOne({
      _id: commentId,
      author: req.user._id
    });

    if (!comment) {
      res.status(404).json({
        success: false,
        message: '评论不存在或无权限删除'
      });
      return;
    }

    const recipeId = comment.recipe;

    await Like.deleteMany({ targetId: commentId, targetType: 'comment' });
    await Comment.findByIdAndDelete(commentId);

    const remainingComments = await Comment.find({ recipe: recipeId });
    const totalRatings = remainingComments.reduce((sum, c) => sum + c.rating, 0);
    const averageRating = remainingComments.length > 0 ? totalRatings / remainingComments.length : 0;

    await Recipe.findByIdAndUpdate(recipeId, {
      averageRating,
      ratingCount: remainingComments.length,
      $inc: { commentCount: -1 }
    });

    res.status(200).json({
      success: true,
      message: '评论删除成功'
    });
  } catch (error) {
    next(error);
  }
};

export const getRecipeComments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { recipeId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (!Types.ObjectId.isValid(recipeId)) {
      res.status(400).json({
        success: false,
        message: '无效的菜谱ID'
      });
      return;
    }

    const comments = await Comment.find({ recipe: recipeId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username avatar');

    const total = await Comment.countDocuments({ recipe: recipeId });

    const commentsWithLiked = comments.map(comment => {
      let isLiked = false;
      if (req.user) {
        isLiked = comment.likes?.includes(req.user._id) || false;
      }
      return {
        ...comment.toObject(),
        isLiked
      };
    });

    res.status(200).json({
      success: true,
      data: {
        comments: commentsWithLiked,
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

export const likeComment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { commentId } = req.params;

    if (!Types.ObjectId.isValid(commentId)) {
      res.status(400).json({
        success: false,
        message: '无效的评论ID'
      });
      return;
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      res.status(404).json({
        success: false,
        message: '评论不存在'
      });
      return;
    }

    const isLiked = comment.likes?.includes(req.user._id);

    if (isLiked) {
      res.status(400).json({
        success: false,
        message: '已经点赞了'
      });
      return;
    }

    await Comment.findByIdAndUpdate(commentId, {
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

export const unlikeComment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { commentId } = req.params;

    if (!Types.ObjectId.isValid(commentId)) {
      res.status(400).json({
        success: false,
        message: '无效的评论ID'
      });
      return;
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      res.status(404).json({
        success: false,
        message: '评论不存在'
      });
      return;
    }

    const isLiked = comment.likes?.includes(req.user._id);

    if (!isLiked) {
      res.status(400).json({
        success: false,
        message: '未点赞该评论'
      });
      return;
    }

    await Comment.findByIdAndUpdate(commentId, {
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
