
import { Router } from 'express';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = Router();

// Get all doctors
router.get('/', async (_req, res, next) => {
  try {
    const data = await Doctor.find()
      .populate('userId', 'name email')
      .populate('departmentId', 'name');

    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

// Add new doctor
router.post('/', protect, allowRoles('admin'), async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      specialization,
      departmentId,
      consultationFee
    } = req.body;

    if (!name || !email || !password || !specialization) {
      return res.status(400).json({
        success: false,
        message: 'Required fields missing'
      });
    }

    const exists = await User.findOne({
      email: String(email).toLowerCase()
    });

    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    const bcrypt = await import('bcryptjs');

    const user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.default.hash(password, 12),
      role: 'doctor'
    });

    const doctor = await Doctor.create({
      userId: user._id,
      specialization,
      departmentId: departmentId || undefined,
      consultationFee: Number(consultationFee || 0)
    });

    const admins = await User.find({
      role: 'admin',
      status: 'active'
    }).select('_id');

    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map(admin => ({
          userId: admin._id,
          title: 'New Doctor Added',
          message: `নতুন Doctor ${name} SmartCare-এ যুক্ত হয়েছেন।`,
          type: 'system'
        }))
      );
    }

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      data: doctor
    });
  } catch (e) {
    next(e);
  }
});

export default router;
