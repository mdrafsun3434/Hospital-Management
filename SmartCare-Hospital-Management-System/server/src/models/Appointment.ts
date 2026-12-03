import mongoose, { Schema } from 'mongoose';
const schema = new Schema({
  appointmentNumber: { type: String, required: true, unique: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor', required: true },
  appointmentDate: { type: Date, required: true },
  startTime: { type: String, required: true },
  reason: { type: String, default: '' },
  status: { type: String, enum: ['pending','confirmed','checked-in','in-progress','completed','cancelled','no-show'], default: 'pending' }
}, { timestamps: true });
export default mongoose.model('Appointment', schema);
