import mongoose from 'mongoose';
import { connectDB } from './mongodb';
import Post from '@/models/Post';
import ImageModel from '@/models/Image';
import type { PostDTO } from './types';

export type { PostDTO };

type Raw = {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  imageId?: mongoose.Types.ObjectId | null;
  authorEmail: string;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
};

const toDTO = (p: Raw): PostDTO => ({
  id: String(p._id),
  title: p.title,
  description: p.description,
  imageId: p.imageId ? String(p.imageId) : null,
  authorEmail: p.authorEmail,
  authorName: p.authorName,
  createdAt: p.createdAt.toISOString(),
  updatedAt: p.updatedAt.toISOString(),
});

export async function listPosts(): Promise<PostDTO[]> {
  await connectDB();
  const rows = await Post.find().sort({ createdAt: -1 }).limit(100).lean<Raw[]>();
  return rows.map(toDTO);
}

export async function getPost(id: string): Promise<PostDTO | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectDB();
  const p = await Post.findById(id).lean<Raw>();
  return p ? toDTO(p) : null;
}

export async function ownsImage(id: string, email: string) {
  if (!mongoose.isValidObjectId(id)) return false;
  await connectDB();
  return !!(await ImageModel.exists({ _id: id, ownerEmail: email }));
}

export async function removeImage(id: unknown) {
  if (!id) return;
  await ImageModel.findByIdAndDelete(id);
}
