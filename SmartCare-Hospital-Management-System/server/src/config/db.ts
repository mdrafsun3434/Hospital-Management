import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI পাওয়া যায়নি। .env ফাইল চেক করো।');
  await mongoose.connect(uri);
  console.log('MongoDB Atlas connected');
}
