import { randomInt } from 'crypto';
import { connectDB } from './mongodb';
import Code from '@/models/Code';

const TTL = 5 * 60 * 1000;
const COOLDOWN = 60 * 1000;
const MAX_ATTEMPTS = 5;

// Каждый вызов создаёт НОВЫЙ случайный код, старый перестаёт работать
export async function issueCode(email: string): Promise<{ code?: string; wait?: number }> {
  await connectDB();
  const old = await Code.findOne({ email });
  if (old && Date.now() - old.sentAt.getTime() < COOLDOWN) {
    return { wait: Math.ceil((COOLDOWN - (Date.now() - old.sentAt.getTime())) / 1000) };
  }
  const code = String(randomInt(100000, 1000000));
  await Code.findOneAndUpdate(
    { email },
    { code, attempts: 0, sentAt: new Date(), expiresAt: new Date(Date.now() + TTL) },
    { upsert: true }
  );
  return { code };
}

export async function checkCode(email: string, code: string): Promise<'ok' | 'invalid' | 'expired' | 'locked'> {
  await connectDB();
  const e = await Code.findOne({ email });
  if (!e) return 'expired';
  if (e.expiresAt.getTime() < Date.now()) { await e.deleteOne(); return 'expired'; }
  if (e.attempts >= MAX_ATTEMPTS) { await e.deleteOne(); return 'locked'; }
  if (e.code !== code) { e.attempts += 1; await e.save(); return 'invalid'; }
  await e.deleteOne();
  return 'ok';
}
