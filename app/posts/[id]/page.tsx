import { notFound } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getPost } from '@/lib/posts';
import PostView from '@/components/PostView';

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [session, post] = await Promise.all([getSession(), getPost(id)]);
  if (!post) notFound();
  return <PostView post={post} canEdit={session?.email === post.authorEmail} />;
}
