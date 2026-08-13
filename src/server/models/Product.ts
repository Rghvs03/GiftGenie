import mongoose, { Document, Model, Schema } from 'mongoose';
import { generateSearchKeywords } from '@/features/search/services/searchKeywords';

export interface IProductAttribute {
  key: string;
  value: string;
}

export interface IProductVariant {
  sku: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  stock: number;
  images: string[];
}

export interface IGiftingProfile {
  occasions: ('Birthday' | 'Anniversary' | 'Wedding' | 'Housewarming' | 'Baby Shower' | 'Graduation' | 'Valentine' | 'Christmas' | 'Diwali' | 'Other')[];
  recipients: ('Mom' | 'Dad' | 'Partner' | 'Friend' | 'Colleague' | 'Child' | 'Grandparent' | 'Sibling' | 'Boss' | 'Anyone')[];
  vibes: string[];
  practicalityScore: number;
  noveltyScore: number;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: string;
  
  attributes: IProductAttribute[];
  variants: IProductVariant[];
  giftingProfile: IGiftingProfile;

  searchKeywords: string[];
  semanticEmbedding?: number[];
  aiJustification?: string;
  
  published: boolean;
  featured: boolean;
  rating: number;
  reviewCount: number;
  source: 'seeded' | 'owner-uploaded' | 'csv-imported';
  createdAt: Date;
  updatedAt: Date;
}

const ProductAttributeSchema = new Schema<IProductAttribute>({
  key: { type: String, required: true },
  value: { type: String, required: true }
}, { _id: false });

const ProductVariantSchema = new Schema<IProductVariant>({
  sku: { type: String, required: true, unique: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number },
  discountPercent: { type: Number },
  stock: { type: Number, required: true, default: 0, min: 0 },
  images: { type: [String], required: true, validate: (v: string[]) => v.length > 0 }
});

const GiftingProfileSchema = new Schema<IGiftingProfile>({
  occasions: [{ type: String, enum: ['Birthday', 'Anniversary', 'Wedding', 'Housewarming', 'Baby Shower', 'Graduation', 'Valentine', 'Christmas', 'Diwali', 'Other'] }],
  recipients: [{ type: String, enum: ['Mom', 'Dad', 'Partner', 'Friend', 'Colleague', 'Child', 'Grandparent', 'Sibling', 'Boss', 'Anyone'] }],
  vibes: [{ type: String }],
  practicalityScore: { type: Number, default: 0.5, min: 0, max: 1 },
  noveltyScore: { type: Number, default: 0.5, min: 0, max: 1 }
}, { _id: false });

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  description: { type: String, required: true },
  brand: { type: String, default: 'GiftGenie' },
  category: { type: String, required: true },
  
  attributes: [ProductAttributeSchema],
  variants: [ProductVariantSchema],
  giftingProfile: GiftingProfileSchema,
  
  searchKeywords: [{ type: String, lowercase: true, trim: true }],
  semanticEmbedding: { type: [Number] },
  aiJustification: { type: String },

  published: { type: Boolean, required: true, default: false },
  featured: { type: Boolean, default: false },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  source: { type: String, enum: ['seeded', 'owner-uploaded', 'csv-imported'], default: 'owner-uploaded' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

ProductSchema.pre('save', function (next: any) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  }

  if (this.isModified('variants') && Array.isArray(this.variants)) {
    this.variants.forEach(variant => {
      if (variant.price && variant.originalPrice && variant.originalPrice > variant.price) {
        variant.discountPercent = Math.round(((variant.originalPrice - variant.price) / variant.originalPrice) * 100);
      }
    });
  }

  if (
    this.isModified('name') ||
    this.isModified('category') ||
    this.isModified('giftingProfile') ||
    !Array.isArray(this.searchKeywords) ||
    this.searchKeywords.length === 0
  ) {
    this.searchKeywords = generateSearchKeywords({
      name: this.name,
      category: this.category,
      tags: this.giftingProfile?.vibes || [],
      occasion: this.giftingProfile?.occasions || [],
      recipient: this.giftingProfile?.recipients || [],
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

ProductSchema.index({ name: 'text', description: 'text', searchKeywords: 'text' });

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
