import { Schema, model, Document, Types } from 'mongoose';

export interface ILike extends Document {
  user: Types.ObjectId;
  targetId: Types.ObjectId;
  targetType: 'recipe' | 'comment' | 'feed';
  createdAt: Date;
}

const likeSchema = new Schema<ILike>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    targetType: {
      type: String,
      enum: {
        values: ['recipe', 'comment', 'feed'],
        message: '目标类型只能是 recipe, comment 或 feed'
      },
      required: true
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

likeSchema.index({ user: 1, targetId: 1, targetType: 1 }, { unique: true });
likeSchema.index({ targetId: 1, targetType: 1 });

export const Like = model<ILike>('Like', likeSchema);
