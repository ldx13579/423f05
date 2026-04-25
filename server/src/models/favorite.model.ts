import { Schema, model, Document, Types } from 'mongoose';

export interface IFavorite extends Document {
  user: Types.ObjectId;
  recipe: Types.ObjectId;
  createdAt: Date;
}

const favoriteSchema = new Schema<IFavorite>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    recipe: {
      type: Schema.Types.ObjectId,
      ref: 'Recipe',
      required: true
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

favoriteSchema.index({ user: 1, recipe: 1 }, { unique: true });
favoriteSchema.index({ user: 1, createdAt: -1 });
favoriteSchema.index({ recipe: 1 });

export const Favorite = model<IFavorite>('Favorite', favoriteSchema);
