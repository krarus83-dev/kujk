'use client';
import { langs } from '@/lib/i18n';
import { useLang } from './LangProvider';

export default function LangSwitcher() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-xs font-bold">
      {langs.map(l => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={`px-2.5 py-1 rounded-md cursor-pointer transition ${
            lang === l ? 'bg-indigo-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
