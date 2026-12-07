
import { Router } from 'express';
import mongoose from 'mongoose';
import Notification from '../models/Notification.js';
import { protect, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get user's notifications
router.get('/', protect, async (req: AuthRequest, res, next) => {
  try {
    const notifications = await Notification.find({
      userId: req.user!.id
    }).sort({ createdAt: -1 });

    const unreadCount = await Notification.countDocuments({
      userId: req.user!.id,
      isRead: false
    });

    res.json({
      success: true,
      data: notifications,
      unreadCount
    });
  } catch (e) {
    next(e);
  }
});

// Mark one notification as read
router.patch('/:id/read', protect, async (req: AuthRequest, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification ID'
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user!.id
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification পাওয়া যায়নি'
      });
    }

    res.json({
      success: true,
      message: 'Notification read হয়েছে',
      data: notification
    });
  } catch (e) {
    next(e);
  }
});

// Mark all notifications as read
router.patch('/read-all', protect, async (req: AuthRequest, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user!.id, isRead: false },
      { isRead: true }
    );

    res.json({
      success: true,
      message: 'সব Notification read হয়েছে'
    });
  } catch (e) {
    next(e);
  }
});

// Delete one notification
router.delete('/:id', protect, async (req: AuthRequest, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification ID'
      });
    }

    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!.id
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification পাওয়া যায়নি'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (e) {
    next(e);
  }
});

export default router;
