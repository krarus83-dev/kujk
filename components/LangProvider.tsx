'use client';
import { createContext, useCallback, useContext, useState } from 'react';
import { dict, type Lang } from '@/lib/i18n';

type Vars = Record<string, string | number>;
type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string, vars?: Vars) => string };
const LangContext = createContext<Ctx | null>(null);

export function LangProvider({ initial, children }: { initial: Lang; children: React.ReactNode }) {
  const [lang, setL] = useState<Lang>(initial);

  const setLang = (l: Lang) => {
    setL(l);
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = l;
  };

  const t = useCallback(
    (key: string, vars?: Vars) => {
      const raw = dict[lang][key] ?? dict.ru[key] ?? key;
      return raw.replace(/\{(\w+)\}/g, (_, k) => String(vars?.[k] ?? ''));
    },
    [lang]
  );

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LangProvider');
  return ctx;
}
