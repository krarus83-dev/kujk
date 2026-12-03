import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { connectDB } from '@/lib/mongodb';
import ImageModel from '@/models/Image';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File) || !ALLOWED.includes(file.type)) {
      return NextResponse.json({ error: 'bad_image' }, { status: 400 });
    }
    if (file.size > MAX) return NextResponse.json({ error: 'image_too_big' }, { status: 400 });

    await connectDB();
    const img = await ImageModel.create({
      data: Buffer.from(await file.arrayBuffer()),
      contentType: file.type,
      ownerEmail: session.email,
    });
    return NextResponse.json({ ok: true, id: String(img._id) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', detail: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
