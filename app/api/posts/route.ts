import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { connectDB } from '@/lib/mongodb';
import Post from '@/models/Post';
import { ownsImage } from '@/lib/posts';

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim().slice(0, 5000);
  if (!title || title.length > 120) return NextResponse.json({ error: 'title_required' }, { status: 400 });

  try {
    await connectDB();
    let imageId: string | null = null;
    if (typeof body.imageId === 'string' && body.imageId) {
      if (!(await ownsImage(body.imageId, session.email))) {
        return NextResponse.json({ error: 'bad_image' }, { status: 400 });
      }
      imageId = body.imageId;
    }
    const post = await Post.create({
      title,
      description,
      imageId,
      authorEmail: session.email,
      authorName: session.name,
    });
    return NextResponse.json({ ok: true, id: String(post._id) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', detail: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
