'use client';
import Link from 'next/link';
import { useLang } from './LangProvider';
import DeleteButton from './DeleteButton';
import { fmtDate } from '@/lib/format';
import type { PostDTO } from '@/lib/types';

export default function PostView({ post, canEdit }: { post: PostDTO; canEdit: boolean }) {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-3xl py-10">
      <Link href="/" className="mb-6 inline-block text-sm font-medium text-gray-500 hover:text-indigo-600">
        ← {t('post.back')}
      </Link>
      <article className="fade-up overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl shadow-indigo-100/60">
        {post.imageId && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/images/${post.imageId}`} alt={post.title} className="max-h-[480px] w-full object-cover" />
        )}
        <div className="p-8">
          <h1 className="text-3xl font-bold leading-tight">{post.title}</h1>
          <p className="mt-2 text-sm text-gray-400">
            {t('post.by')}: {post.authorName} · {fmtDate(post.createdAt)}
          </p>
          <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-gray-700">{post.description}</p>

          {canEdit && (
            <div className="mt-8 flex gap-3 border-t border-gray-100 pt-6">
              <Link href={`/posts/${post.id}/edit`}
                className="btn-grad rounded-xl px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:opacity-90">
                {t('post.edit')}
              </Link>
              <DeleteButton id={post.id} redirect big />
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
