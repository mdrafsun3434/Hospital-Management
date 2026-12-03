
import { Router } from 'express';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { protect, AuthRequest, allowRoles } from '../middleware/auth.js';
import mongoose from 'mongoose';

const router = Router();

// GET: All appointments
router.get('/', protect, async (req: AuthRequest, res, next) => {
  try {
    const filter = req.user?.role === 'patient'
      ? { patientId: req.user.id }
      : {};

    const data = await Appointment.find(filter)
      .populate('patientId', 'name email')
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name' }
      })
      .sort({ appointmentDate: -1 });

    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

// POST: Book appointment
router.post(
  '/',
  protect,
  allowRoles('patient', 'admin', 'receptionist'),
  async (req: AuthRequest, res, next) => {
    try {
      const { doctorId, appointmentDate, startTime, reason } = req.body;

      if (
        !mongoose.isValidObjectId(doctorId) ||
        !appointmentDate ||
        !startTime
      ) {
        return res.status(400).json({
          success: false,
          message: 'Doctor, date ও time দিতে হবে'
        });
      }

      let patientId = req.user!.id;

      // Admin / Receptionist must select a patient
      if (req.user!.role !== 'patient') {
        if (!mongoose.isValidObjectId(req.body.patientId)) {
          return res.status(400).json({
            success: false,
            message: 'একজন Patient নির্বাচন করুন'
          });
        }

        const patient = await User.findOne({
          _id: req.body.patientId,
          role: 'patient'
        });

        if (!patient) {
          return res.status(404).json({
            success: false,
            message: 'Patient পাওয়া যায়নি'
          });
        }

        patientId = patient.id;
      }

      const date = new Date(appointmentDate);

      if (
        Number.isNaN(date.getTime()) ||
        date < new Date(new Date().toDateString())
      ) {
        return res.status(400).json({
          success: false,
          message: 'Valid future date দিতে হবে'
        });
      }

      // Check doctor time slot
      const conflict = await Appointment.findOne({
        doctorId,
        appointmentDate: date,
        startTime,
        status: { $nin: ['cancelled'] }
      });

      if (conflict) {
        return res.status(409).json({
          success: false,
          message: 'এই slot ইতিমধ্যে বুক করা হয়েছে'
        });
      }

      const appointmentNumber = `SC-${Date.now()}`;

      const data = await Appointment.create({
        appointmentNumber,
        patientId,
        doctorId,
        appointmentDate: date,
        startTime,
        reason: reason || ''
      });

      res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        data
      });

    } catch (e) {
      next(e);
    }
  }
);

// PATCH: Update appointment status
router.patch(
  '/:id/status',
  protect,
  allowRoles('admin', 'receptionist'),
  async (req, res, next) => {
    try {
      const { status } = req.body;

      const allowedStatuses = [
        'pending',
        'confirmed',
        'completed',
        'cancelled'
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid appointment status'
        });
      }

      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid appointment ID'
        });
      }

      const appointment = await Appointment.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true, runValidators: true }
      );

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found'
        });
      }

      res.json({
        success: true,
        message: 'Appointment status updated successfully',
        data: appointment
      });

    } catch (e) {
      next(e);
    }
  }
);

export default router;
