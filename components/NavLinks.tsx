'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLang } from './LangProvider';
import LangSwitcher from './LangSwitcher';

export default function NavLinks({ name }: { name: string | null }) {
  const { t } = useLang();
  const router = useRouter();

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  return (
    <nav className="flex gap-3 sm:gap-6 items-center text-gray-500">
      <LangSwitcher />
      <Link className="hidden sm:block font-semibold text-base hover:text-indigo-500" href="/">{t('nav.blog')}</Link>
      {name ? (
        <>
          <span className="hidden sm:block font-semibold text-base text-gray-800">{name}</span>
          <button onClick={logout} className="font-semibold text-base cursor-pointer hover:text-indigo-500">
            {t('nav.logout')}
          </button>
        </>
      ) : (
        <>
          <Link className="font-semibold text-base hover:text-indigo-500" href="/login">{t('nav.login')}</Link>
          <Link className="btn-grad text-white font-semibold text-sm px-4 py-2 rounded-lg shadow-sm hover:opacity-90 sign-up" href="/register">
            {t('nav.register')}
          </Link>
        </>
      )}
    </nav>
  );
}
