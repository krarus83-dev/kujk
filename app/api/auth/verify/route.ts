import { NextResponse } from 'next/server';
import { createUser, findUser } from '@/lib/db';
import { checkCode } from '@/lib/codes';
import { createSession } from '@/lib/session';

const errors = { invalid: 'invalid_code', expired: 'expired', locked: 'locked' } as const;

export async function POST(req: Request) {
  const { email: raw, code, mode, name } = await req.json().catch(() => ({}));
  const email = String(raw || '').trim().toLowerCase();

  try {
    const result = await checkCode(email, String(code || ''));
    if (result !== 'ok') return NextResponse.json({ error: errors[result] }, { status: 400 });

    let user: { email: string; name: string } | null = await findUser(email);
    if (mode === 'register') {
      if (user) return NextResponse.json({ error: 'exists' }, { status: 409 });
      user = await createUser(email, String(name || '').trim() || email.split('@')[0]);
    }
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    await createSession(user.email, user.name);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'server', detail: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
