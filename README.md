# Аптека (NestJS + Prisma 7 + React/Vite)

Вебзастосунок для перегляду та фільтрації каталогу аптеки, побудований на **NestJS**, **Prisma 7** та **React + Vite**.  
Бекенд підключається до спільної бази даних MySQL `pharmacy` (разом із Symfony-проєктом) у режимі читання даних.

## Структура проєкту

- `backend/` — REST API на NestJS 11 + Prisma 7 (`@prisma/adapter-mariadb`)
- `frontend/` — клієнтський інтерфейс на React + Vite

## Покрокова інструкція запуску

### 1. Налаштування змінних середовища (`backend/.env`)

Переконайтеся, що у файлі `backend/.env` вказано рядок підключення до MySQL-бази `pharmacy`:

```env
DATABASE_URL="mysql://USER:PASSWORD@127.0.0.1:3306/pharmacy"
```

### 2. Генерація Prisma Client та запуск бекенду

```bash
cd backend
npm install
npx prisma generate
npm run start:dev
```

Після запуску API буде доступний за адресою: `http://localhost:3000/api`.

### 3. Запуск фронтенду

В окремому терміналі:

```bash
cd frontend
npm install
npm run dev
```

Фронтенд відкриється за адресою, яку виведе Vite (зазвичай `http://localhost:5173`), і звертатиметься до `http://localhost:3000/api`.

## Доступні API-ендпоінти

- `GET /api/health` — перевірка стану сервера (`{"status":"ok"}`).
- `GET /api/categories` — список усіх категорій (`id`, `name`, `description`), відсортований за назвою.
- `GET /api/medicines` — список препаратів разом із категорією.
  Підтримувані query-фільтри:
  - `categoryId` — числовий ID категорії;
  - `search` — пошук за назвою препарату або виробником;
  - `inStock` — `true` або `1` (тільки препарати із залишком `stockQuantity > 0`);
  - `requiresPrescription` — `true` (за рецептом) або `false` (без рецепта).
- `GET /api/medicines/:id` — детальна інформація про один препарат за `id` (повертає `404 Not Found`, якщо препарат не знайдено).
