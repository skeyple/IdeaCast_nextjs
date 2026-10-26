# IdeaCast (new)

Подкасты студентов на английском для изучения языка. Фронтенд — Next.js 16, бэкенд — Express 5 + MySQL 8 через Prisma (нужен Node 20+).

## Запуск

Нужны MySQL и два процесса. База создаётся один раз, затем таблицы — миграциями Prisma:

```bash
# 1. База и пользователь (в консоли mysql под root)
#    CREATE DATABASE new_ideacast CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
# 2. В .env: DATABASE_URL=mysql://пользователь:пароль@127.0.0.1:3306/new_ideacast
npm install
npm run db:migrate   # локально: создаёт таблицы (на сервере — npm run db:deploy)
npm run server   # API на http://127.0.0.1:4000
npm run dev      # сайт на http://localhost:3000
```

Фронтенд проксирует `/api/*` на API (`next.config.ts`), поэтому CORS не нужен, а cookie сессии работают на одном origin.

## Переменные окружения

См. `.env.example`.

| Переменная     | По умолчанию            | Что делает                                                        |
| -------------- | ----------------------- | ----------------------------------------------------------------- |
| `API_URL`      | `http://127.0.0.1:4000` | Адрес API для проксирования и SSR                                 |
| `PORT`         | `4000`                  | Порт API                                                          |
| `AUTO_PUBLISH` | не задана               | `1` — загруженные выпуски сразу публикуются, иначе уходят на модерацию |

## Бэкенд

- База: MySQL, схема в `prisma/schema.prisma`, миграции в `prisma/migrations/` (коммитятся). Менять схему: правка `schema.prisma` → `npm run db:migrate`. Просмотр данных: `npm run db:studio`.
- Перенос данных из старой SQLite-версии: `npm run db:import-sqlite [путь к ideacast.db]` (в MySQL должно быть пусто, id сохраняются, сессии не переносятся).
- Аудио: `server/uploads/` (MP3, WAV, M4A до 200 МБ; обложки JPG, PNG, WebP до 5 МБ; тип проверяется по первым байтам).
- Сессии: httpOnly-cookie `ic_session`, в базе хранится только хеш токена. Пароли — scrypt.
- CSRF: все не-GET запросы должны содержать заголовок `X-Requested-With: fetch`.
- Лимиты: регистрация 5 в час, вход 10 за 15 минут (в памяти процесса).

- Вход через Яндекс ID и VK ID (`/api/auth/yandex`, `/api/auth/vk`): `state` в httpOnly-cookie, у VK ещё PKCE (S256). Почта обязательна; если она уже занята обычным аккаунтом, аккаунты автоматически не склеиваются. Вуз у таких пользователей пустой, его спрашивают на `/welcome`.
  - Яндекс: `YANDEX_CLIENT_ID`, `YANDEX_CLIENT_SECRET`, Callback URI = `PUBLIC_URL/api/auth/yandex/callback`.
  - VK ID (id.vk.com → «Мои приложения», тип «Веб»): `VK_CLIENT_ID`, Доверенный Redirect URL = `PUBLIC_URL/api/auth/vk/callback`, права `vkid.personal_info` и `email`. `VK_CLIENT_SECRET` (сервисный ключ) нужен, только если приложение конфиденциальное. Адрес сервиса можно подменить через `VK_ID_URL` (для тестов).

Основные эндпоинты: `/api/auth/{me,register,login,logout}`, `/api/podcasts` (поиск, фильтры, сортировка, пагинация), `/api/podcasts/:id/{transcript,vocab,audio,like,save,play}`, `/api/me/{podcasts,saved,words}`.

Папка `server/uploads` в git не попадает.

## Продакшн

`npm run build` собирает статический сайт в `out/` (без sourcemaps). Express (`server/index.js`) отдаёт и API, и `out/`: HTML-страницы, ассеты из `_next/static` (с вечным кэшем), а для `/podcasts/:id`, `/podcasts/:id/edit` и `/u/:id` — одну и ту же страницу-оболочку, данные которой браузер подгружает из API.

На сервер нужно загрузить: `out/`, `server/` (без `uploads/`, если там нет нужных файлов), `prisma/`, `package.json`, `package-lock.json` и `.env` (с `DATABASE_URL`). Затем:

```bash
npm ci --omit=dev   # заодно генерирует Prisma-клиент (postinstall)
npm run db:deploy   # применяет миграции к базе
npm start
```

Переменные `.env`: `DATABASE_URL`, `PORT` (по умолчанию 4000), `HOST` (по умолчанию 127.0.0.1 — за nginx), `PUBLIC_URL`, `YANDEX_CLIENT_ID`, `YANDEX_CLIENT_SECRET`, `STATIC_DIR` (по умолчанию `../out`).
