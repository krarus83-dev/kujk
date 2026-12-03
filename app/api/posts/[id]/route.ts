import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { connectDB } from '@/lib/mongodb';
import Post from '@/models/Post';
import { ownsImage, removeImage } from '@/lib/posts';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: 'post_not_found' }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim().slice(0, 5000);
  if (!title || title.length > 120) return NextResponse.json({ error: 'title_required' }, { status: 400 });

  try {
    await connectDB();
    const post = await Post.findById(id);
    if (!post) return NextResponse.json({ error: 'post_not_found' }, { status: 404 });
    if (post.authorEmail !== session.email) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

    post.title = title;
    post.description = description;

    if (body.imageId === null) {
      await removeImage(post.imageId);
      post.imageId = null;
    } else if (typeof body.imageId === 'string' && String(post.imageId) !== body.imageId) {
      if (!(await ownsImage(body.imageId, session.email))) {
        return NextResponse.json({ error: 'bad_image' }, { status: 400 });
      }
      await removeImage(post.imageId);
      post.imageId = new mongoose.Types.ObjectId(body.imageId);
    }

    await post.save();
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', detail: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: 'post_not_found' }, { status: 404 });

  try {
    await connectDB();
    const post = await Post.findById(id);
    if (!post) return NextResponse.json({ error: 'post_not_found' }, { status: 404 });
    if (post.authorEmail !== session.email) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

    await removeImage(post.imageId);
    await post.deleteOne();
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', detail: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
