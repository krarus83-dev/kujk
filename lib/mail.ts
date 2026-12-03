import nodemailer from 'nodemailer';
import { isLang, type Lang } from './i18n';

const texts: Record<Lang, { subject: string; title: string; note: string }> = {
  ru: { subject: 'Код подтверждения', title: 'Ваш код подтверждения', note: 'Код действует 5 минут. Если вы его не запрашивали, просто проигнорируйте письмо.' },
  en: { subject: 'Verification code', title: 'Your verification code', note: 'The code is valid for 5 minutes. If you did not request it, just ignore this email.' },
  uz: { subject: 'Tasdiqlash kodi', title: 'Sizning tasdiqlash kodingiz', note: "Kod 5 daqiqa amal qiladi. Agar siz so'ramagan bo'lsangiz, bu xatni e'tiborsiz qoldiring." },
};

export async function sendCodeMail(to: string, code: string, langRaw?: unknown) {
  const lang: Lang = isLang(langRaw) ? langRaw : 'ru';
  const tx = texts[lang];
  const { SMTP_USER, SMTP_PASS } = process.env;

  // Без SMTP-настроек код печатается в терминал — удобно для разработки
  if (!SMTP_USER || !SMTP_PASS) {
    console.log(`\n[DEV] Код для ${to}: ${code}\n`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  const html = `
  <div style="background:#f5f3ff;padding:32px 16px;font-family:Arial,sans-serif">
    <div style="max-width:420px;margin:0 auto;background:#fff;border-radius:20px;padding:32px;text-align:center;border:1px solid #e0e7ff">
      <div style="font-size:22px;font-weight:700;color:#6366f1;margin-bottom:8px">Blog site</div>
      <p style="color:#374151;margin:0 0 20px">${tx.title}</p>
      <div style="font-size:38px;font-weight:700;letter-spacing:10px;color:#111827;background:#eef2ff;border-radius:14px;padding:18px 0">${code}</div>
      <p style="color:#9ca3af;font-size:13px;margin:20px 0 0">${tx.note}</p>
    </div>
  </div>`;

  await transporter.sendMail({
    from: `Blog site <${SMTP_USER}>`,
    to,
    subject: `${tx.subject}: ${code}`,
    text: `${tx.title}: ${code}\n${tx.note}`,
    html,
  });
}
