import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  name: { type: String, required: true, trim: true, unique: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, default: '' },
  status: { type: String, enum: ['active','inactive'], default: 'active' }
}, { timestamps: true });
export default mongoose.model('Department', schema);
