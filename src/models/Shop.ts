import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IShop extends Document {
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  contactEmail: string;
  contactPhone?: string;
  address?: string;
  razorpayKeyId?: string;
  razorpayKeySecret?: string;
  catalogPublished: boolean;
  ownerId?: mongoose.Types.ObjectId | null;
  shopUrl?: string;
  theme: string;
  createdAt: Date;
  updatedAt: Date;
}

const ShopSchema = new Schema<IShop>({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  description: { type: String },
  logo: { type: String },
  contactEmail: { type: String, required: true },
  contactPhone: { type: String },
  address: { type: String },
  razorpayKeyId: { type: String },
  razorpayKeySecret: { type: String },
  catalogPublished: { type: Boolean, default: false },
  ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
  shopUrl: { type: String },
  theme: { type: String, default: 'default' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Shop: Model<IShop> = mongoose.models.Shop || mongoose.model<IShop>('Shop', ShopSchema);

export default Shop;
