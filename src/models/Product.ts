import mongoose, { Document, Model, Schema } from 'mongoose';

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

  this.updatedAt = new Date();
  next();
});

ProductSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
