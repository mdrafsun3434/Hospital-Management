
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = Router();

// Get all receptionists
router.get('/', protect, allowRoles('admin'), async (_req, res, next) => {
  try {
    const data = await User.find({ role: 'receptionist' })
      .select('name email phone status createdAt')
      .sort({ createdAt: -1 });

    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

// Create receptionist account
router.post('/', protect, allowRoles('admin'), async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const phone = String(req.body.phone || '').trim();

    if (name.length < 2 || !email || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Name, valid email and password (minimum 8 characters) are required'
      });
    }

    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const staff = await User.create({
      name,
      email,
      passwordHash,
      phone,
      role: 'receptionist',
      status: 'active'
    });

    // Notify all active admins
    const admins = await User.find({
      role: 'admin',
      status: 'active'
    }).select('_id');

    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map(admin => ({
          userId: admin._id,
          title: 'New Staff Added',
          message: `নতুন Receptionist ${staff.name} SmartCare-এ যুক্ত হয়েছেন।`,
          type: 'system'
        }))
      );
    }

    res.status(201).json({
      success: true,
      message: 'Receptionist account created successfully',
      data: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        phone: staff.phone,
        role: staff.role,
        status: staff.status
      }
    });
  } catch (e) {
    next(e);
  }
});

export default router;
