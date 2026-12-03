import { connectDB } from './mongodb';
import User from '@/models/User';

export async function findUser(email: string) {
  await connectDB();
  return User.findOne({ email }).lean();
}

export async function createUser(email: string, name: string) {
  await connectDB();
  const u = await User.create({ email, name });
  return { email: u.email, name: u.name };
}
