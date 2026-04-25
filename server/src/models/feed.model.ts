import { Schema, model, Document, Types } from 'mongoose';

export interface IFeed extends Document {
  content: string;
  images: string[];
  author: Types.ObjectId;
  likes: Types.ObjectId[];
  likeCount: number;
  commentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const feedSchema = new Schema<IFeed>(
  {
    content: {
      type: String,
      required: [true, '动态内容不能为空'],
      maxlength: [500, '动态最多500个字符']
    },
    images: [
      {
        type: String
      }
    ],
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    likeCount: {
      type: Number,
      default: 0
    },
    commentCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

feedSchema.index({ author: 1, createdAt: -1 });
feedSchema.index({ createdAt: -1 });

export const Feed = model<IFeed>('Feed', feedSchema);
