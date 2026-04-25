import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';
import { config } from '../config';

export const uploadImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: '请选择要上传的图片'
      });
      return;
    }

    const file = req.file;
    
    if (!file.mimetype.startsWith('image/')) {
      res.status(400).json({
        success: false,
        message: '只支持上传图片文件'
      });
      return;
    }

    const url = `/uploads/${file.filename}`;

    res.status(200).json({
      success: true,
      message: '上传成功',
      data: {
        url,
        filename: file.filename,
        originalName: file.originalname,
        size: file.size
      }
    });
  } catch (error) {
    next(error);
  }
};

export const uploadMultipleImages = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.files || (Array.isArray(req.files) && req.files.length === 0)) {
      res.status(400).json({
        success: false,
        message: '请选择要上传的图片'
      });
      return;
    }

    const files = Array.isArray(req.files) ? req.files : Object.values(req.files).flat();

    const images = files.map(file => ({
      url: `/uploads/${file.filename}`,
      filename: file.filename,
      originalName: file.originalname,
      size: file.size
    }));

    res.status(200).json({
      success: true,
      message: '上传成功',
      data: {
        images
      }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteImage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { filename } = req.params;
    
    if (!filename) {
      res.status(400).json({
        success: false,
        message: '请指定要删除的文件'
      });
      return;
    }

    const filePath = path.join(config.uploadDir, filename);

    if (!fs.existsSync(filePath)) {
      res.status(404).json({
        success: false,
        message: '文件不存在'
      });
      return;
    }

    fs.unlinkSync(filePath);

    res.status(200).json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    next(error);
  }
};
