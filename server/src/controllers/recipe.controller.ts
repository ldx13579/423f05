import { Request, Response, NextFunction } from 'express';
import { body, validationResult, param } from 'express-validator';
import { Types } from 'mongoose';
import { Recipe, Like, Favorite, Comment } from '../models';

const CUISINES = ['川菜', '粤菜', '湘菜', '鲁菜', '苏菜', '浙菜', '闽菜', '徽菜', '西餐', '日料', '韩餐', '其他'];
const TASTES = ['咸鲜', '麻辣', '酸辣', '甜', '咸', '清淡', '浓香', '其他'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];

export const recipeValidators = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('菜谱标题不能为空')
    .isLength({ max: 100 })
    .withMessage('标题最多100个字符'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('菜谱描述不能为空')
    .isLength({ max: 500 })
    .withMessage('描述最多500个字符'),
  body('cuisine')
    .optional()
    .isIn(CUISINES)
    .withMessage('无效的菜系'),
  body('taste')
    .optional()
    .isIn(TASTES)
    .withMessage('无效的口味'),
  body('difficulty')
    .optional()
    .isIn(DIFFICULTIES)
    .withMessage('难度只能是 easy, medium 或 hard'),
  body('cookingTime')
    .isInt({ min: 1 })
    .withMessage('烹饪时间必须是大于0的整数'),
  body('servings')
    .isInt({ min: 1 })
    .withMessage('份量必须是大于0的整数'),
  body('ingredients')
    .isArray({ min: 1 })
    .withMessage('至少需要一种食材'),
  body('steps')
    .isArray({ min: 1 })
    .withMessage('至少需要一个步骤')
];

export const createRecipe = async (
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

    const {
      title,
      description,
      coverImage,
      cuisine,
      taste,
      difficulty,
      cookingTime,
      servings,
      ingredients,
      steps,
      isPublished
    } = req.body;

    const recipe = await Recipe.create({
      title,
      description,
      coverImage: coverImage || '',
      cuisine: cuisine || '其他',
      taste: taste || '其他',
      difficulty: difficulty || 'medium',
      cookingTime,
      servings,
      ingredients,
      steps,
      author: req.user._id,
      isPublished: isPublished !== false
    });

    await recipe.populate('author', 'username avatar');

    res.status(201).json({
      success: true,
      message: '菜谱发布成功',
      data: {
        recipe
      }
    });
  } catch (error) {
    next(error);
  }
};

export const updateRecipe = async (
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
      author: req.user._id
    });

    if (!recipe) {
      res.status(404).json({
        success: false,
        message: '菜谱不存在或无权限编辑'
      });
      return;
    }

    const updateData = { ...req.body };
    delete updateData.author;

    const updatedRecipe = await Recipe.findByIdAndUpdate(
      recipeId,
      updateData,
      { new: true, runValidators: true }
    ).populate('author', 'username avatar');

    res.status(200).json({
      success: true,
      message: '菜谱更新成功',
      data: {
        recipe: updatedRecipe
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRecipe = async (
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

    const recipe = await Recipe.findOne({
      _id: recipeId,
      author: req.user._id
    });

    if (!recipe) {
      res.status(404).json({
        success: false,
        message: '菜谱不存在或无权限删除'
      });
      return;
    }

    await Like.deleteMany({ targetId: recipeId, targetType: 'recipe' });
    await Favorite.deleteMany({ recipe: recipeId });
    await Comment.deleteMany({ recipe: recipeId });
    await Recipe.findByIdAndDelete(recipeId);

    res.status(200).json({
      success: true,
      message: '菜谱删除成功'
    });
  } catch (error) {
    next(error);
  }
};

export const getRecipe = async (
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

    const recipe = await Recipe.findById(recipeId)
      .populate('author', 'username avatar bio');

    if (!recipe || !recipe.isPublished) {
      res.status(404).json({
        success: false,
        message: '菜谱不存在'
      });
      return;
    }

    let isLiked = false;
    let isFavorited = false;

    if (req.user) {
      isLiked = await Like.exists({
        user: req.user._id,
        targetId: recipeId,
        targetType: 'recipe'
      }) !== null;

      isFavorited = await Favorite.exists({
        user: req.user._id,
        recipe: recipeId
      }) !== null;
    }

    res.status(200).json({
      success: true,
      data: {
        recipe: {
          ...recipe.toObject(),
          isLiked,
          isFavorited
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getRecipes = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const { cuisine, taste, difficulty, keyword, sort } = req.query;

    const filter: any = { isPublished: true };

    if (cuisine && cuisine !== '全部') {
      filter.cuisine = cuisine;
    }

    if (taste && taste !== '全部') {
      filter.taste = taste;
    }

    if (difficulty) {
      filter.difficulty = difficulty;
    }

    if (keyword) {
      filter.$text = { $search: keyword as string };
    }

    let sortOption: any = { createdAt: -1 };
    if (sort === 'rating') {
      sortOption = { averageRating: -1, ratingCount: -1 };
    } else if (sort === 'likes') {
      sortOption = { likeCount: -1 };
    }

    const recipes = await Recipe.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate('author', 'username avatar');

    const total = await Recipe.countDocuments(filter);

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

export const likeRecipe = async (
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

    const existingLike = await Like.findOne({
      user: req.user._id,
      targetId: recipeId,
      targetType: 'recipe'
    });

    if (existingLike) {
      res.status(400).json({
        success: false,
        message: '已经点赞了'
      });
      return;
    }

    await Like.create({
      user: req.user._id,
      targetId: recipeId,
      targetType: 'recipe'
    });

    await Recipe.findByIdAndUpdate(recipeId, {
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

export const unlikeRecipe = async (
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

    const existingLike = await Like.findOne({
      user: req.user._id,
      targetId: recipeId,
      targetType: 'recipe'
    });

    if (!existingLike) {
      res.status(400).json({
        success: false,
        message: '未点赞该菜谱'
      });
      return;
    }

    await Like.findByIdAndDelete(existingLike._id);

    await Recipe.findByIdAndUpdate(recipeId, {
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

export const favoriteRecipe = async (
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

    const existingFavorite = await Favorite.findOne({
      user: req.user._id,
      recipe: recipeId
    });

    if (existingFavorite) {
      res.status(400).json({
        success: false,
        message: '已经收藏了'
      });
      return;
    }

    await Favorite.create({
      user: req.user._id,
      recipe: recipeId
    });

    await Recipe.findByIdAndUpdate(recipeId, {
      $inc: { favoriteCount: 1 }
    });

    res.status(200).json({
      success: true,
      message: '收藏成功'
    });
  } catch (error) {
    next(error);
  }
};

export const unfavoriteRecipe = async (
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

    const existingFavorite = await Favorite.findOne({
      user: req.user._id,
      recipe: recipeId
    });

    if (!existingFavorite) {
      res.status(400).json({
        success: false,
        message: '未收藏该菜谱'
      });
      return;
    }

    await Favorite.findByIdAndDelete(existingFavorite._id);

    await Recipe.findByIdAndUpdate(recipeId, {
      $inc: { favoriteCount: -1 }
    });

    res.status(200).json({
      success: true,
      message: '取消收藏成功'
    });
  } catch (error) {
    next(error);
  }
};
