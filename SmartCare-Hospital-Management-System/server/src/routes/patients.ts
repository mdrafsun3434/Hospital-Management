
import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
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
