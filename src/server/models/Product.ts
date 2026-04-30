import mongoose, { Document, Model, Schema } from 'mongoose';
import { generateSearchKeywords } from '@/features/search/services/searchKeywords';

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  category: 'Birthday' | 'Anniversary' | 'Home Decor' | 'Personalized' | 'Festive' | 'Kids & Toys' | 'Thank You' | 'Graduation' | 'Other';
  images: string[];
  stock: number;
  published: boolean;
  tags: string[];
  searchKeywords: string[];
  occasion: ('Birthday' | 'Anniversary' | 'Wedding' | 'Housewarming' | 'Baby Shower' | 'Graduation' | 'Valentine' | 'Christmas' | 'Diwali' | 'Other')[];
  recipient: ('Mom' | 'Dad' | 'Partner' | 'Friend' | 'Colleague' | 'Child' | 'Grandparent' | 'Sibling' | 'Boss' | 'Anyone')[];
  has3DModel: boolean;
  modelUrl?: string;
  source: 'seeded' | 'owner-uploaded' | 'csv-imported';
  featured: boolean;
  rating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number },
  discountPercent: { type: Number },
  category: {
    type: String,
    required: true,
    enum: ['Birthday', 'Anniversary', 'Home Decor', 'Personalized', 'Festive', 'Kids & Toys', 'Thank You', 'Graduation', 'Other'],
  },
  images: { type: [String], required: true, validate: (v: string[]) => v.length > 0 },
  stock: { type: Number, required: true, default: 0, min: 0 },
  published: { type: Boolean, required: true, default: false },
  tags: [{ type: String, lowercase: true }],
  searchKeywords: [{ type: String, lowercase: true, trim: true }],
  occasion: [{
    type: String,
    enum: ['Birthday', 'Anniversary', 'Wedding', 'Housewarming', 'Baby Shower', 'Graduation', 'Valentine', 'Christmas', 'Diwali', 'Other']
  }],
  recipient: [{
    type: String,
    enum: ['Mom', 'Dad', 'Partner', 'Friend', 'Colleague', 'Child', 'Grandparent', 'Sibling', 'Boss', 'Anyone']
  }],
  has3DModel: { type: Boolean, default: false },
  modelUrl: { type: String },
  source: { type: String, enum: ['seeded', 'owner-uploaded', 'csv-imported'], default: 'owner-uploaded' },
  featured: { type: Boolean, default: false },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

ProductSchema.pre('save', function (next: any) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }

  if (this.price && this.originalPrice && this.originalPrice > this.price) {
    this.discountPercent = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }

  if (
    this.isModified('name') ||
    this.isModified('category') ||
    this.isModified('tags') ||
    this.isModified('occasion') ||
    this.isModified('recipient') ||
    !Array.isArray(this.searchKeywords) ||
    this.searchKeywords.length === 0
  ) {
    this.searchKeywords = generateSearchKeywords({
      name: this.name,
      category: this.category,
      tags: this.tags,
      occasion: this.occasion,
      recipient: this.recipient,
    });
  }

  this.updatedAt = new Date();
  next();
});

ProductSchema.post('save', async function (doc: IProduct) {
  try {
    const { syncProductToTypesense } = await import('@/features/search/services/syncProductToTypesense');
    await syncProductToTypesense(doc);
  } catch (error) {
    console.error('Failed syncing product to Typesense:', error);
  }
});

ProductSchema.post('findOneAndDelete', async function (doc: IProduct | null) {
  if (!doc?._id) return;

  try {
    const { removeProductFromTypesense } = await import('@/features/search/services/removeProductFromTypesense');
    await removeProductFromTypesense(String(doc._id));
  } catch (error) {
    console.error('Failed removing product from Typesense:', error);
  }
});

ProductSchema.index({ name: 'text', description: 'text', tags: 'text', searchKeywords: 'text' });

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
