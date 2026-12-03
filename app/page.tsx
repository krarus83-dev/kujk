import { getSession } from '@/lib/session';
import { listPosts } from '@/lib/posts';
import type { PostDTO } from '@/lib/types';
import Feed from '@/components/Feed';

export default async function Home() {
  const session = await getSession();
  let posts: PostDTO[] = [];
  let failed = false;
  try {
    posts = await listPosts();
  } catch (e) {
    console.error(e);
    failed = true;
  }
  return <Feed name={session?.name ?? null} email={session?.email ?? null} posts={posts} failed={failed} />;
}
