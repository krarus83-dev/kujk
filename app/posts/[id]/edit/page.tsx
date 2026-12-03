import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getPost } from '@/lib/posts';
import PostForm from '@/components/PostForm';

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect('/login');
  const post = await getPost(id);
  if (!post) notFound();
  if (post.authorEmail !== session.email) redirect('/');
  return <PostForm post={post} />;
}
