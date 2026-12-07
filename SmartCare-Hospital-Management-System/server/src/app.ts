
import express from 'express';
import notificationRoutes from './routes/notifications.js';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import departmentRoutes from './routes/departments.js';
import doctorRoutes from './routes/doctors.js';
import patientRoutes from './routes/patients.js';
import appointmentRoutes from './routes/appointments.js';
import staffRoutes from './routes/staff.js';

import { notFound, errorHandler } from './middleware/errors.js';

const app = express();

app.use(helmet());

app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://polite-pixie-de4234.netlify.app',
    'https://smartcare-hospital-management.netlify.app'
  ],
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));

app.use(morgan('dev'));

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200
}));

app.get('/api/v1/health', (_req, res) => {
  res.json({
    success: true,
    message: 'SmartCare API is running'
  });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/departments', departmentRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/patients', patientRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/staff', staffRoutes);
app.use('/api/v1/notifications', notificationRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
