import { Schema, model, Document, Types } from 'mongoose';

export interface IIngredient {
  name: string;
  quantity: string;
}

export interface IStep {
  description: string;
  image?: string;
  order: number;
}

export interface IRecipe extends Document {
  title: string;
  description: string;
  coverImage?: string;
  cuisine: string;
  taste: string;
  difficulty: 'easy' | 'medium' | 'hard';
  cookingTime: number;
  servings: number;
  ingredients: IIngredient[];
  steps: IStep[];
  author: Types.ObjectId;
  averageRating: number;
  ratingCount: number;
  likeCount: number;
  favoriteCount: number;
  commentCount: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const recipeSchema = new Schema<IRecipe>(
  {
    title: {
      type: String,
      required: [true, '菜谱标题不能为空'],
      trim: true,
      maxlength: [100, '标题最多100个字符']
    },
    description: {
      type: String,
      required: [true, '菜谱描述不能为空'],
      maxlength: [500, '描述最多500个字符']
    },
    coverImage: {
      type: String,
      default: ''
    },
    cuisine: {
      type: String,
      required: [true, '菜系不能为空'],
      default: '其他'
    },
    taste: {
      type: String,
      required: [true, '口味不能为空'],
      default: '其他'
    },
    difficulty: {
      type: String,
      enum: {
        values: ['easy', 'medium', 'hard'],
        message: '难度只能是 easy, medium 或 hard'
      },
      default: 'medium'
    },
    cookingTime: {
      type: Number,
      required: [true, '烹饪时间不能为空'],
      min: [1, '烹饪时间至少1分钟']
    },
    servings: {
      type: Number,
      required: [true, '份量不能为空'],
      min: [1, '份量至少1份']
    },
    ingredients: [
      {
        name: { type: String, required: true },
        quantity: { type: String, required: true }
      }
    ],
    steps: [
      {
        description: { type: String, required: true },
        image: { type: String, default: '' },
        order: { type: Number, required: true }
      }
    ],
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    ratingCount: {
      type: Number,
      default: 0
    },
    likeCount: {
      type: Number,
      default: 0
    },
    favoriteCount: {
      type: Number,
      default: 0
    },
    commentCount: {
      type: Number,
      default: 0
    },
    isPublished: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

recipeSchema.index({ title: 'text', description: 'text' });
recipeSchema.index({ cuisine: 1 });
recipeSchema.index({ taste: 1 });
recipeSchema.index({ difficulty: 1 });
recipeSchema.index({ author: 1, createdAt: -1 });
recipeSchema.index({ averageRating: -1 });

export const Recipe = model<IRecipe>('Recipe', recipeSchema);
