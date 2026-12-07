
import { Router } from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = Router();

// Get all patients
router.get(
  '/',
  protect,
  allowRoles('admin', 'receptionist'),
  async (_req, res, next) => {
    try {
      const data = await User.find({ role: 'patient' })
        .select('name email phone status createdAt')
        .sort({ createdAt: -1 });

      res.json({ success: true, data });
    } catch (e) {
      next(e);
    }
  }
);

// Add new patient (Admin only)
router.post(
  '/',
  protect,
  allowRoles('admin'),
  async (req, res, next) => {
    try {
      const name = String(req.body.name || '').trim();
      const email = String(req.body.email || '').trim().toLowerCase();
      const phone = String(req.body.phone || '').trim();
      const password = String(req.body.password || '');

      if (!name || name.length < 2 || name.length > 80) {
        return res.status(400).json({
          success: false,
          message: 'Name must be between 2 and 80 characters'
        });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid email'
        });
      }

      if (phone.length > 20) {
        return res.status(400).json({
          success: false,
          message: 'Phone number is too long'
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 8 characters'
        });
      }

      const existingUser = await User.findOne({ email });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'This email is already registered'
        });
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const patient = await User.create({
        name,
        email,
        phone,
        passwordHash,
        role: 'patient',
        status: 'active'
      });

      // Notify all admins and receptionists
      const staffUsers = await User.find({
        role: { $in: ['admin', 'receptionist'] },
        status: 'active'
      }).select('_id');

      if (staffUsers.length > 0) {
        await Notification.insertMany(
          staffUsers.map(staff => ({
            userId: staff._id,
            title: 'New Patient Added',
            message: `নতুন Patient ${patient.name} SmartCare-এ যুক্ত হয়েছেন।`,
            type: 'system'
          }))
        );
      }

      const data = {
        _id: patient._id,
        name: patient.name,
        email: patient.email,
        phone: patient.phone,
        status: patient.status,
        createdAt: patient.createdAt
      };

      res.status(201).json({
        success: true,
        message: 'Patient added successfully',
        data
      });
    } catch (e) {
      next(e);
    }
  }
);

// Update patient account status
router.patch(
  '/:id/status',
  protect,
  allowRoles('admin'),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid patient ID'
        });
      }

      if (!['active', 'inactive', 'suspended'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid account status'
        });
      }

      const patient = await User.findOneAndUpdate(
        { _id: id, role: 'patient' },
        { $set: { status } },
        { new: true, runValidators: true }
      ).select('name email phone status createdAt');

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found'
        });
      }

      res.json({
        success: true,
        message: 'Patient status updated successfully',
        data: patient
      });
    } catch (e) {
      next(e);
    }
  }
);

export default router;
