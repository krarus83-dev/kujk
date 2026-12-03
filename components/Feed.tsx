'use client';
import Link from 'next/link';
import { useLang } from './LangProvider';
import PostCard from './PostCard';
import type { PostDTO } from '@/lib/types';

export default function Feed({ name, email, posts, failed }: { name: string | null; email: string | null; posts: PostDTO[]; failed: boolean }) {
  const { t } = useLang();
  return (
    <div className="py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        {name ? (
          <p className="text-xl font-semibold">{t('home.hello', { name })}</p>
        ) : (
          <p className="text-gray-500">{t('post.loginToPost')}</p>
        )}
        {name && (
          <Link href="/posts/new"
            className="btn-grad rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90">
            + {t('post.new')}
          </Link>
        )}
      </div>

      {failed && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{t('err.server')}</p>}

      {!failed && posts.length === 0 && (
        <div className="mx-auto mt-16 max-w-sm text-center">
          <div className="btn-grad mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl text-white">✎</div>
          <p className="text-lg font-bold">{t('post.empty')}</p>
          <p className="mt-1 text-sm text-gray-500">{t('post.emptyHint')}</p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map(p => (
          <PostCard key={p.id} post={p} canEdit={!!email && p.authorEmail === email} />
        ))}
      </div>
    </div>
  );
}
