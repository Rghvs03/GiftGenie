import mongoose, { Document, Model, Schema } from 'mongoose';
import bcryptjs from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string | null;
  image?: string;
  role: 'customer' | 'owner';
  authProvider: 'google' | 'credentials';
  googleId?: string;
  phone?: string;
  addresses: {
    label?: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    isDefault: boolean;
  }[];
  isActive: boolean;
  lastLoginAt?: Date;
  emailVerified?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String },
  image: { type: String },
  role: { type: String, enum: ['customer', 'owner'], default: 'customer' },
  authProvider: { type: String, enum: ['google', 'credentials'], required: true },
  googleId: { type: String },
  phone: { type: String },
  addresses: [{
    label: { type: String },
    addressLine1: { type: String },
    addressLine2: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    isDefault: { type: Boolean, default: false }
  }],
  isActive: { type: Boolean, default: true },
  lastLoginAt: { type: Date },
  emailVerified: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

UserSchema.pre('save', async function(next: any) {
  if (this.isModified('password') && this.password) {
    const salt = await bcryptjs.genSalt(12);
    this.password = await bcryptjs.hash(this.password, salt);
  }
  
  this.updatedAt = new Date();
  next();
});

UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  if (!this.password) return false;
  return bcryptjs.compare(candidatePassword, this.password);
};

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
