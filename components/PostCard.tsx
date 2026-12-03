'use client';
import Link from 'next/link';
import { useLang } from './LangProvider';
import DeleteButton from './DeleteButton';
import { fmtDate } from '@/lib/format';
import type { PostDTO } from '@/lib/types';

export default function PostCard({ post, canEdit }: { post: PostDTO; canEdit: boolean }) {
  const { t } = useLang();
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-100/60">
      <Link href={`/posts/${post.id}`} className="block aspect-video overflow-hidden bg-indigo-50">
        {post.imageId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/images/${post.imageId}`} alt={post.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
        ) : (
          <div className="btn-grad flex h-full items-center justify-center text-5xl font-bold text-white/80">
            {post.title.charAt(0).toUpperCase()}
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <Link href={`/posts/${post.id}`} className="line-clamp-2 text-lg font-bold hover:text-indigo-600">
          {post.title}
        </Link>
        <p className="mt-2 line-clamp-3 flex-1 whitespace-pre-line text-sm text-gray-600">{post.description}</p>
        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-gray-400">
          <span className="truncate">{post.authorName} · {fmtDate(post.createdAt)}</span>
          {canEdit && (
            <span className="flex shrink-0 gap-3 text-sm">
              <Link href={`/posts/${post.id}/edit`} className="font-semibold text-indigo-600 hover:underline">
                {t('post.edit')}
              </Link>
              <DeleteButton id={post.id} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
