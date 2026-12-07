
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { AuthRequest, protect } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().max(20).optional()
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8)
});

// Patient Registration
router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const email = data.email.toLowerCase();

    if (await User.findOne({ email })) {
      return res.status(409).json({
        success: false,
        message: 'এই email দিয়ে account আছে'
      });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await User.create({
      ...data,
      email,
      passwordHash,
      role: 'patient'
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (e) {
    next(e);
  }
});

// User Login
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase();
    const password = String(req.body.password || '');

    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: 'Email অথবা password ভুল'
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Account active নয়'
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error('JWT_SECRET missing');
    }

    const token = jwt.sign(
      { id: user.id },
      secret,
      { expiresIn: '1d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      }
    });
  } catch (e) {
    next(e);
  }
});

// Change Password
router.patch('/change-password', protect, async (req: AuthRequest, res, next) => {
  try {
    const data = changePasswordSchema.parse(req.body);

    const user = await User.findById(req.user?.id).select('+passwordHash');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User পাওয়া যায়নি'
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      data.currentPassword,
      user.passwordHash
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        success: false,
        message: 'বর্তমান Password ভুল'
      });
    }

    if (data.currentPassword === data.newPassword) {
      return res.status(400).json({
        success: false,
        message: 'নতুন Password আগের Password থেকে আলাদা হতে হবে'
      });
    }

    user.passwordHash = await bcrypt.hash(data.newPassword, 12);
    await user.save();

    res.json({
      success: true,
      message: 'Password successfully changed'
    });
  } catch (e) {
    next(e);
  }
});

// Get Current User
router.get('/me', protect, async (req: AuthRequest, res, next) => {
  try {
    const user = await User.findById(req.user?.id).select('-passwordHash');

    res.json({
      success: true,
      data: user
    });
  } catch (e) {
    next(e);
  }
});

export default router;
