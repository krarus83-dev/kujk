'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLang } from './LangProvider';

type Mode = 'login' | 'register';
type ApiData = { error?: string; wait?: number; detail?: string };
const LEN = 6;
const empty = () => Array<string>(LEN).fill('');

const MailIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3 8 9 6 9-6" />
  </svg>
);
const ShieldIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" />
  </svg>
);
const CheckIcon = () => (
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="m5 12 5 5 9-10" />
  </svg>
);

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { t, lang } = useLang();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [digits, setDigits] = useState<string[]>(empty());
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [shake, setShake] = useState(0);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const code = digits.join('');

  const post = async (url: string, body: object): Promise<{ ok: boolean; data: ApiData }> => {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as ApiData;
      return { ok: res.ok, data: res.ok || data.error ? data : { error: 'server' } };
    } catch {
      return { ok: false, data: { error: 'server' } };
    }
  };

  const errText = (d: ApiData) => {
    const key = 'err.' + d.error;
    const txt = t(key, { s: d.wait ?? '' });
    const base = txt === key ? d.error || t('err.server') : txt;
    return d.detail ? `${base}: ${d.detail}` : base;
  };

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  useEffect(() => {
    if (step === 'code' && code.length === LEN && !loading) verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const sendCode = async () => {
    if (!email.trim()) { setError(t('err.invalid_email')); return; }
    setLoading(true); setError(''); setInfo('');
    const { ok, data } = await post('/api/auth/send-code', { email, mode, lang });
    setLoading(false);
    if (ok) {
      setStep('code'); setDigits(empty()); setCooldown(60); setInfo(t('auth.codeSent'));
      setTimeout(() => refs.current[0]?.focus(), 60);
    } else {
      if (data.wait) setCooldown(data.wait);
      setError(errText(data));
    }
  };

  const verify = async () => {
    if (code.length !== LEN) return;
    setLoading(true); setError(''); setInfo('');
    const { ok, data } = await post('/api/auth/verify', { email, code, mode, name });
    if (ok) {
      setStep('done');
      setTimeout(() => { router.push('/'); router.refresh(); }, 1000);
      return;
    }
    setLoading(false); setError(errText(data)); setShake(s => s + 1);
    setDigits(empty()); refs.current[0]?.focus();
  };

  const fill = (start: number, text: string) => {
    const chars = text.replace(/\D/g, '').slice(0, LEN - start).split('');
    if (!chars.length) return;
    const next = [...digits];
    chars.forEach((ch, k) => { next[start + k] = ch; });
    setDigits(next);
    refs.current[Math.min(start + chars.length, LEN - 1)]?.focus();
  };

  const onChange = (i: number, v: string) => {
    const clean = v.replace(/\D/g, '');
    if (!clean) { const n = [...digits]; n[i] = ''; setDigits(n); return; }
    if (clean.length >= LEN) { fill(0, clean); return; }
    fill(i, clean.slice(-1));
  };

  const onKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      const n = [...digits]; n[i - 1] = ''; setDigits(n); refs.current[i - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < LEN - 1) refs.current[i + 1]?.focus();
  };

  const input =
    'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100';
  const isLogin = mode === 'login';

  return (
    <div className="min-h-[calc(100vh-90px)] flex items-center justify-center py-10">
      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl shadow-indigo-100/60 fade-up">
        {step === 'done' ? (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="pop flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-green-600">
              <CheckIcon />
            </div>
            <p className="mt-5 text-xl font-bold">{t('auth.success')}</p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div className="btn-grad flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg shadow-indigo-200">
                {step === 'email' ? <MailIcon /> : <ShieldIcon />}
              </div>
              <div className="flex gap-1.5">
                <span className={`h-1.5 w-8 rounded-full ${step === 'email' ? 'bg-indigo-500' : 'bg-indigo-200'}`} />
                <span className={`h-1.5 w-8 rounded-full ${step === 'code' ? 'bg-indigo-500' : 'bg-gray-200'}`} />
              </div>
            </div>

            {step === 'email' ? (
              <form key="email" className="fade-up" onSubmit={e => { e.preventDefault(); sendCode(); }}>
                <h1 className="text-2xl font-bold">{isLogin ? t('auth.loginTitle') : t('auth.registerTitle')}</h1>
                <p className="mt-1 mb-6 text-sm text-gray-500">{isLogin ? t('auth.loginSub') : t('auth.registerSub')}</p>

                {!isLogin && (
                  <label className="mb-4 block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">{t('auth.name')}</span>
                    <input className={input} placeholder={t('auth.namePh')} value={name}
                      onChange={e => setName(e.target.value)} autoComplete="name" />
                  </label>
                )}
                <label className="mb-5 block">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">{t('auth.email')}</span>
                  <input className={input} type="email" placeholder={t('auth.emailPh')} value={email}
                    onChange={e => setEmail(e.target.value)} autoComplete="email" />
                </label>

                <button type="submit" disabled={loading}
                  className="btn-grad w-full cursor-pointer rounded-xl py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90 disabled:opacity-60">
                  {loading ? t('auth.sending') : t('auth.sendCode')}
                </button>
              </form>
            ) : (
              <div key="code" className="fade-up">
                <h1 className="text-2xl font-bold">{t('auth.codeTitle')}</h1>
                <p className="mt-1 text-sm text-gray-500">{t('auth.codeSub')}</p>
                <p className="mb-6 break-all text-sm font-semibold text-indigo-600">{email}</p>

                <div key={shake} className={`mb-4 flex justify-between gap-2 ${shake ? 'shake' : ''}`}>
                  {digits.map((d, i) => (
                    <input
                      key={i}
                      ref={el => { refs.current[i] = el; }}
                      value={d}
                      inputMode="numeric"
                      autoComplete={i === 0 ? 'one-time-code' : 'off'}
                      maxLength={i === 0 ? LEN : 1}
                      onChange={e => onChange(i, e.target.value)}
                      onKeyDown={e => onKeyDown(i, e)}
                      onPaste={e => { e.preventDefault(); fill(0, e.clipboardData.getData('text')); }}
                      onFocus={e => e.target.select()}
                      className={`h-14 w-full min-w-0 rounded-xl border-2 bg-white text-center text-2xl font-bold outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${
                        d ? 'border-indigo-300' : 'border-gray-200'
                      }`}
                    />
                  ))}
                </div>

                <button onClick={verify} disabled={loading || code.length !== LEN}
                  className="btn-grad w-full cursor-pointer rounded-xl py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-90 disabled:opacity-50">
                  {loading ? t('auth.verifying') : t('auth.verify')}
                </button>

                <div className="mt-5 flex flex-col items-center gap-2 text-sm">
                  {cooldown > 0 ? (
                    <span className="text-gray-400">{t('auth.resendIn', { s: cooldown })}</span>
                  ) : (
                    <button onClick={sendCode} disabled={loading}
                      className="cursor-pointer font-semibold text-indigo-600 hover:underline">
                      {t('auth.resend')}
                    </button>
                  )}
                  <button onClick={() => { setStep('email'); setDigits(empty()); setError(''); setInfo(''); }}
                    className="cursor-pointer text-gray-500 hover:text-gray-800">
                    ← {t('auth.changeEmail')}
                  </button>
                  <span className="text-xs text-gray-400">{t('auth.spam')}</span>
                </div>
              </div>
            )}

            {info && !error && <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-center text-sm text-green-700">{info}</p>}
            {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm text-red-600">{error}</p>}

            {step === 'email' && (
              <p className="mt-6 text-center text-sm text-gray-500">
                {isLogin ? t('auth.noAccount') : t('auth.haveAccount')}{' '}
                <Link href={isLogin ? '/register' : '/login'} className="font-semibold text-indigo-600 hover:underline">
                  {isLogin ? t('nav.register') : t('nav.login')}
                </Link>
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
