import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  mobileNumber: { type: String, default: '', trim: true, maxlength: 30 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: mongoose.Schema.Types.ObjectId, ref: 'Role', required: true },
  assignedDivisions: [{ type: String, enum: ['GT', 'MT', 'PHC'] }],
  assignedBrandIds: [{ type: mongoose.Schema.Types.ObjectId }],
  assignedRoute: { type: mongoose.Schema.Types.ObjectId, default: null },
  isActive: { type: Boolean, default: true },
  isInitialSuperAdmin: { type: Boolean, default: false, immutable: true },
}, { timestamps: true, minimize: false });

userSchema.index(
  { isInitialSuperAdmin: 1 },
  { unique: true, partialFilterExpression: { isInitialSuperAdmin: true } },
);

export const User = mongoose.model('User', userSchema);