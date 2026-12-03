import mongoose, { Schema } from 'mongoose';

export type UserRole = 'admin' | 'doctor' | 'patient' | 'receptionist' | 'pharmacist' | 'laboratory';
const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin','doctor','patient','receptionist','pharmacist','laboratory'], default: 'patient' },
  phone: { type: String, default: '' },
  status: { type: String, enum: ['active','inactive','suspended'], default: 'active' }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
