import mongoose from 'mongoose';

const permissionSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true, trim: true },
  isSystem: { type: Boolean, default: false },
}, { timestamps: true });

export const Permission = mongoose.model('Permission', permissionSchema);