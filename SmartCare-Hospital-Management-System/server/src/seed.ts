
import { setServers } from 'node:dns';
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Department from './models/Department.js';

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI missing');
  }

  setServers(['8.8.8.8', '8.8.4.4']);

  await mongoose.connect(process.env.MONGODB_URI);

  const email = 'admin@smartcare.local';
  const exists = await User.findOne({ email });

  if (!exists) {
    await User.create({
      name: 'SmartCare Admin',
      email,
      passwordHash: await bcrypt.hash('Admin12345!', 12),
      role: 'admin'
    });
  } else {
    await User.updateOne(
      { _id: exists._id },
      { $set: { role: 'admin' } }
    );
  }

  const departments = [
    { name: 'Cardiology', slug: 'cardiology', description: 'Heart care department' },
    { name: 'Medicine', slug: 'medicine', description: 'General medicine department' },
    { name: 'Neurology', slug: 'neurology', description: 'Brain and nervous system care' },
    { name: 'Orthopedics', slug: 'orthopedics', description: 'Bone and joint care' }
  ];

  for (const d of departments) {
    await Department.updateOne(
      { slug: d.slug },
      { $setOnInsert: d },
      { upsert: true }
    );
  }

  console.log('Seed complete. Admin role updated.');
  await mongoose.disconnect();
}

seed().catch(async e => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
