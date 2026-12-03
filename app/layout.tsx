import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';
import Navbar from '@/components/Navbar';
import { LangProvider } from '@/components/LangProvider';
import { isLang, type Lang } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Blog site', description: 'Blog' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = (await cookies()).get('lang')?.value;
  const lang: Lang = isLang(c) ? c : 'ru';
  return (
    <html lang={lang}>
      <body>
        <LangProvider initial={lang}>
          <Navbar />
          <main className="max-w-7xl mx-auto px-4">{children}</main>
        </LangProvider>
      </body>
    </html>
  );
}
