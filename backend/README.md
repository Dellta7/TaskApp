# TaskApp Backend (Express + MySQL)

## 1) Chuẩn bị MySQL
- Tạo database: `taskapp`
- Import schema: xem `db/schema.sql` (script seed cũng tự chạy schema)

Gợi ý (chạy trong MySQL):
```sql
CREATE DATABASE IF NOT EXISTS taskapp;
-- Nếu không login được bằng root, tạo user riêng:
CREATE USER IF NOT EXISTS 'taskapp'@'localhost' IDENTIFIED BY 'taskapp123';
GRANT ALL PRIVILEGES ON taskapp.* TO 'taskapp'@'localhost';
FLUSH PRIVILEGES;
```

## 2) Cấu hình env
- Copy `backend/.env.example` → `backend/.env` và chỉnh `DB_*`

## 3) Cài deps + seed dữ liệu
```bash
cd backend
npm install
npm run seed
```

## 4) Chạy server
```bash
npm run dev
# hoặc
npm start
```

## API
- `GET /api/health`
- `GET /api/users`
- `GET /api/tasks`
- `GET /api/working-times`
- `GET /api/schedule?userId=2&from=2026-05-07&to=2026-05-07`
