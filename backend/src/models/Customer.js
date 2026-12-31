import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  customerId: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
  name: { type: String, required: true, trim: true, maxlength: 200 },
  address: { type: String, required: true, trim: true, maxlength: 500 },
  latitude: { type: Number, default: 0, min: -90, max: 90 },
  longitude: { type: Number, default: 0, min: -180, max: 180 },
  phoneNumber: { type: String, default: '', trim: true, maxlength: 30 },
  mobileNumber: { type: String, required: true, trim: true, maxlength: 30 },
  routeId: { type: String, required: true, trim: true, maxlength: 60 },
  categoryId: { type: String, required: true, trim: true, maxlength: 60 },
  classId: { type: String, required: true, trim: true, maxlength: 60 },
}, { timestamps: true });

export const Customer = mongoose.model('Customer', customerSchema);
