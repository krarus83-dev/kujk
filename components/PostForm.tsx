'use client';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLang } from './LangProvider';
import { api, errText } from '@/lib/client';
import type { PostDTO } from '@/lib/types';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX = 4 * 1024 * 1024;

export default function PostForm({ post }: { post?: PostDTO }) {
  const { t } = useLang();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(post?.title ?? '');
  const [description, setDescription] = useState(post?.description ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(post?.imageId ? `/api/images/${post.imageId}` : null);
  const [removed, setRemoved] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onPick = (f: File | undefined) => {
    if (!f) return;
    if (!ALLOWED.includes(f.type)) { setError(t('err.bad_image')); return; }
    if (f.size > MAX) { setError(t('err.image_too_big')); return; }
    setError('');
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setRemoved(false);
  };

  const onRemove = () => {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setRemoved(true);
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = async () => {
    if (!title.trim()) { setError(t('err.title_required')); return; }
    setLoading(true); setError('');

    let imageId: string | null | undefined = undefined;
    if (file) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/images', { method: 'POST', body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { setLoading(false); setError(errText(t, data.error ? data : { error: 'server' })); return; }
        imageId = data.id as string;
      } catch {
        setLoading(false); setError(t('err.server')); return;
      }
    } else if (removed) {
      imageId = null;
    }

    const body = { title, description, imageId };
    const { ok, data } = post
      ? await api('PATCH', `/api/posts/${post.id}`, body)
      : await api('POST', '/api/posts', body);

    if (!ok) { setLoading(false); setError(errText(t, data)); return; }
    router.push(`/posts/${data.id ?? post?.id}`);
    router.refresh();
  };

  const input =
    'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100';

  return (
    <div className="mx-auto max-w-2xl py-10">
      <Link href={post ? `/posts/${post.id}` : '/'} className="mb-6 inline-block text-sm font-medium text-gray-500 hover:text-indigo-600">
        ← {t('post.back')}
      </Link>
      <form
        className="fade-up rounded-3xl border border-gray-100 bg-white p-8 shadow-xl shadow-indigo-100/60"
        onSubmit={e => { e.preventDefault(); submit(); }}
      >
        <h1 className="mb-6 text-2xl font-bold">{post ? t('post.editTitle') : t('post.createTitle')}</h1>

        <div className="mb-5">
          <span className="mb-1.5 block text-sm font-medium text-gray-700">{t('post.image')}</span>
          <input ref={fileRef} type="file" accept={ALLOWED.join(',')} className="hidden"
            onChange={e => onPick(e.target.files?.[0])} />
          {preview ? (
            <div className="overflow-hidden rounded-2xl border border-gray-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="" className="max-h-72 w-full object-cover" />
              <div className="flex gap-4 bg-gray-50 px-4 py-2.5 text-sm font-semibold">
                <button type="button" onClick={() => fileRef.current?.click()} className="cursor-pointer text-indigo-600 hover:underline">
                  {t('post.changeImage')}
                </button>
                <button type="button" onClick={onRemove} className="cursor-pointer text-red-500 hover:underline">
                  {t('post.removeImage')}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()}
              className="flex w-full cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-10 text-gray-500 transition hover:border-indigo-400 hover:bg-indigo-50">
              <span className="text-3xl">🖼</span>
              <span className="font-semibold text-gray-700">{t('post.chooseImage')}</span>
              <span className="text-xs">{t('post.imageHint')}</span>
            </button>
          )}
        </div>

        <label className="mb-5 block">
          <span className="mb-1.5 block text-sm font-medium text-gray-700">{t('post.title')}</span>
          <input className={input} maxLength={120} placeholder={t('post.titlePh')} value={title}
            onChange={e => setTitle(e.target.value)} />
        </label>

        <label className="mb-6 block">
          <span className="mb-1.5 block text-sm font-medium text-gray-700">{t('post.description')}</span>
          <textarea className={`${input} resize-y`} rows={7} maxLength={5000} placeholder={t('post.descriptionPh')}
            value={description} onChange={e => setDescription(e.target.value)} />
        </label>

        {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={loading}
            className="btn-grad flex-1 cursor-pointer rounded-xl py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90 disabled:opacity-60">
            {loading ? t('post.saving') : post ? t('post.save') : t('post.create')}
          </button>
          <Link href={post ? `/posts/${post.id}` : '/'}
            className="rounded-xl border border-gray-300 px-6 py-3 font-semibold text-gray-600 hover:bg-gray-50">
            {t('post.cancel')}
          </Link>
        </div>
      </form>
    </div>
  );
}
