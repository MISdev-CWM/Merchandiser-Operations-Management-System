import mongoose from 'mongoose';

const bootstrapLockSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  completedAt: { type: Date, default: null },
}, { timestamps: true });

export const BootstrapLock = mongoose.model('BootstrapLock', bootstrapLockSchema);
