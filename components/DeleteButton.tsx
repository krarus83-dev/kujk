'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from './LangProvider';
import { api, errText } from '@/lib/client';

export default function DeleteButton({ id, redirect = false, big = false }: { id: string; redirect?: boolean; big?: boolean }) {
  const { t } = useLang();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    if (!confirm(t('post.deleteConfirm'))) return;
    setBusy(true);
    const { ok, data } = await api('DELETE', `/api/posts/${id}`);
    if (ok) {
      if (redirect) router.push('/');
      router.refresh();
    } else {
      setBusy(false);
      alert(errText(t, data));
    }
  };

  return (
    <button
      onClick={onClick}
      disabled={busy}
      className={
        big
          ? 'cursor-pointer rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60'
          : 'cursor-pointer font-semibold text-red-500 hover:underline disabled:opacity-60'
      }
    >
      {busy ? t('post.deleting') : t('post.delete')}
    </button>
  );
}
