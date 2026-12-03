import { NextResponse } from 'next/server';
import { findUser } from '@/lib/db';
import { issueCode } from '@/lib/codes';
import { sendCodeMail } from '@/lib/mail';

export async function POST(req: Request) {
  const { email: raw, mode, lang } = await req.json().catch(() => ({}));
  const email = String(raw || '').trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'invalid_email' }, { status: 400 });
  }

  try {
    const user = await findUser(email);
    if (mode === 'login' && !user) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    if (mode === 'register' && user) return NextResponse.json({ error: 'exists' }, { status: 409 });

    const { code, wait } = await issueCode(email);
    if (!code) return NextResponse.json({ error: 'wait', wait }, { status: 429 });

    await sendCodeMail(email, code, lang);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', detail: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
