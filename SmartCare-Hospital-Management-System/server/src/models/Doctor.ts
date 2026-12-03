import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
  specialization: { type: String, required: true },
  qualifications: [{ type: String }],
  experienceYears: { type: Number, default: 0 },
  consultationFee: { type: Number, default: 0 },
  biography: { type: String, default: '' }
}, { timestamps: true });
export default mongoose.model('Doctor', schema);
