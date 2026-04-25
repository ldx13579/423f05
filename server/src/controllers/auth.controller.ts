import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User } from '../models';
import { config } from '../config';

const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });
};

export const registerValidators = [
  body('username')
    .trim()
    .isLength({ min: 2, max: 20 })
    .withMessage('用户名需要2-20个字符'),
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('密码至少6个字符')
];

export const loginValidators = [
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('密码不能为空')
];

export const register = async (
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

    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      if (existingUser.email === email) {
        res.status(400).json({
          success: false,
          message: '该邮箱已被注册'
        });
      } else {
        res.status(400).json({
          success: false,
          message: '该用户名已被使用'
        });
      }
      return;
    }

    const user = await User.create({
      username,
      email,
      password
    });

    const token = generateToken(user._id);

    const userData = {
      _id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      following: user.following,
      followers: user.followers,
      createdAt: user.createdAt
    };

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        token,
        user: userData
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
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

    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      res.status(401).json({
        success: false,
        message: '邮箱或密码错误'
      });
      return;
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: '邮箱或密码错误'
      });
      return;
    }

    const token = generateToken(user._id);

    const userData = {
      _id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      following: user.following,
      followers: user.followers,
      createdAt: user.createdAt
    };

    res.status(200).json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: userData
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.user._id)
      .populate('following', 'username avatar')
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
