import mongoose from 'mongoose';

const brandSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 40 },
  description: { type: String, default: '', trim: true, maxlength: 240 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

brandSchema.index({ name: 1 });

export const Brand = mongoose.model('Brand', brandSchema);