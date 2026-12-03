# Blog (Next.js + Tailwind + MongoDB/mongoose) — вход по коду из email

## Запуск
```powershell
npm install
copy .env.example .env.local
notepad .env.local
npm run dev
```
Откройте http://localhost:3000

## Что в .env.local
- MONGODB_URI — строка подключения из MongoDB Atlas (Connect → Drivers). В ней замените USER и PASSWORD и добавьте имя базы `/blog` перед `?`.
- SMTP_USER / SMTP_PASS — Gmail и «пароль приложения» Google (16 букв).
- SESSION_SECRET — любая длинная строка.

## Как работает
- models/User.ts — пользователи (email, name).
- models/Code.ts — коды подтверждения (живут 5 минут, MongoDB удаляет их сама).
- Каждый запрос создаёт новый случайный 6-значный код; повторно можно раз в 60 секунд.
- Сессия — JWT в httpOnly cookie.

Если SMTP пустой, код печатается в терминале (`[DEV] Код для ...`).

## Проверка базы
```powershell
npm run check-db
```
Покажет `OK` или причину ошибки (неверный пароль / не разрешён IP).

## Посты
- Авторизованный пользователь может опубликовать пост: заголовок, описание, изображение (JPG/PNG/WEBP/GIF до 4 МБ).
- Автор может изменить и удалить только свои посты (проверка на сервере).
- Изображения хранятся в MongoDB (коллекция `images`) и отдаются через `/api/images/<id>`.
- Страницы: `/` (лента), `/posts/new`, `/posts/<id>`, `/posts/<id>/edit`.
