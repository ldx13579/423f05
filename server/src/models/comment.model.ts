import { Schema, model, Document, Types } from 'mongoose';

export interface IComment extends Document {
  content: string;
  rating: number;
  author: Types.ObjectId;
  recipe: Types.ObjectId;
  images: string[];
  likes: Types.ObjectId[];
  likeCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      required: [true, '评论内容不能为空'],
      maxlength: [1000, '评论最多1000个字符']
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 5
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    recipe: {
      type: Schema.Types.ObjectId,
      ref: 'Recipe',
      required: true
    },
    images: [
      {
        type: String
      }
    ],
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    likeCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

commentSchema.index({ recipe: 1, createdAt: -1 });
commentSchema.index({ author: 1, createdAt: -1 });

export const Comment = model<IComment>('Comment', commentSchema);
