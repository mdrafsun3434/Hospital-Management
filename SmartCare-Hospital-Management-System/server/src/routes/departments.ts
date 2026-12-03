
import { Router } from 'express';
import mongoose from 'mongoose';
import Department from '../models/Department.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = Router();

// Public: Get active departments
router.get('/', async (_req, res, next) => {
  try {
    const data = await Department.find({ status: 'active' }).sort({ name: 1 });
    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

// Admin: Get all departments
router.get(
  '/manage',
  protect,
  allowRoles('admin'),
  async (_req, res, next) => {
    try {
      const data = await Department.find().sort({ name: 1 });
      res.json({ success: true, data });
    } catch (e) {
      next(e);
    }
  }
);

// Admin: Add department
router.post('/', protect, allowRoles('admin'), async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const description = String(req.body.description || '').trim();

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Department name required'
      });
    }

    const slug = name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const data = await Department.create({ name, slug, description });

    res.status(201).json({ success: true, data });
  } catch (e) {
    next(e);
  }
});

// Admin: Edit department
router.patch('/:id', protect, allowRoles('admin'), async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid department ID' });
    }

    const update: Record<string, string> = {};

    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();

      if (name.length < 2) {
        return res.status(400).json({ success: false, message: 'Department name is too short' });
      }

      update.name = name;
      update.slug = name.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    if (req.body.description !== undefined) {
      update.description = String(req.body.description).trim();
    }

    if (req.body.status !== undefined) {
      if (!['active', 'inactive'].includes(req.body.status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
      }
      update.status = req.body.status;
    }

    const data = await Department.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!data) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    res.json({ success: true, message: 'Department updated successfully', data });
  } catch (e) {
    next(e);
  }
});

// Admin: Delete department (soft delete)
router.delete('/:id', protect, allowRoles('admin'), async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid department ID' });
    }

    const data = await Department.findByIdAndUpdate(
      id,
      { $set: { status: 'inactive' } },
      { new: true }
    );

    if (!data) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }

    res.json({
      success: true,
      message: 'Department deactivated successfully',
      data
    });
  } catch (e) {
    next(e);
  }
});

export default router;
