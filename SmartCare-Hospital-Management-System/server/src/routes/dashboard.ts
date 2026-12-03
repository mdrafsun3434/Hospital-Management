
import { Router } from 'express';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Department from '../models/Department.js';
import { protect, allowRoles } from '../middleware/auth.js';

const router = Router();

router.get(
  '/stats',
  protect,
  allowRoles('admin', 'receptionist'),
  async (_req, res, next) => {
    try {
      const [
        totalDoctors,
        totalPatients,
        totalAppointments,
        totalDepartments
      ] = await Promise.all([
        Doctor.countDocuments(),
        User.countDocuments({ role: 'patient' }),
        Appointment.countDocuments(),
        Department.countDocuments({ status: 'active' })
      ]);

      res.json({
        success: true,
        data: {
          totalDoctors,
          totalPatients,
          totalAppointments,
          totalDepartments
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
