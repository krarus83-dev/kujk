import mongoose from 'mongoose';

if (!process.env.MONGODB_URI) {
  console.log('ОШИБКА: MONGODB_URI пустой. Заполните .env.local');
  process.exit(1);
}
try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  console.log('OK: подключено к MongoDB');
} catch (e) {
  console.log('ОШИБКА:', e.message);
  if (/bad auth|Authentication failed/i.test(e.message)) console.log('→ Неверный логин/пароль базы в MONGODB_URI');
  if (/ENOTFOUND|timed out|ECONNREFUSED|whitelist/i.test(e.message)) console.log('→ В Atlas: Network Access → Add IP Address → Allow Access From Anywhere');
} finally {
  await mongoose.disconnect();
}
