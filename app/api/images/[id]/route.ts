import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import ImageModel from '@/models/Image';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return new Response('Not found', { status: 404 });

  try {
    await connectDB();
    const img = await ImageModel.findById(id);
    if (!img) return new Response('Not found', { status: 404 });

    return new Response(new Uint8Array(img.data), {
      headers: {
        'Content-Type': img.contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (e) {
    console.error(e);
    return new Response('Server error', { status: 500 });
  }
}
