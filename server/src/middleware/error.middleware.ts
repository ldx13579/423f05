import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

interface CustomError extends Error {
  statusCode?: number;
  code?: number;
  errors?: any;
}

export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let error = { ...err };
  error.message = err.message;

  console.error('Error:', err);

  if (err instanceof mongoose.Error.CastError) {
    const message = `无效的ID格式: ${err.value}`;
    error.message = message;
    error.statusCode = 400;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((val: any) => val.message);
    error.message = `数据验证失败: ${errors.join(', ')}`;
    error.statusCode = 400;
  }

  if (err.code === 11000) {
    const key = Object.keys(err.keyValue || {})[0];
    const value = err.keyValue?.[key];
    error.message = `${key} "${value}" 已存在，请使用其他值`;
    error.statusCode = 400;
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || '服务器内部错误'
  });
};
