# KopiNusa DB — Full-Stack Coffee Shop Database & POS

Aplikasi manajemen kedai kopi full-stack berbasis **React + TypeScript + Tailwind CSS** dengan backend **Express REST API** dan database relasional **SQLite (`server/kopinusa.db`)** serta konfigurasi **PostgreSQL (`docker-compose.yml`)**.

## Struktur Database (6 Tabel Relasional)
1. `customers` — Data member & poin loyalitas
2. `inventory_items` — Stok biji kopi, susu, sirup, pastry, & kemasan
3. `menu_items` — Katalog produk & harga jual
4. `recipes` — Relasi Many-to-Many antara `menu_items` dan `inventory_items`
5. `orders` — Header transaksi POS (`pending`, `brewing`, `ready`, `completed`, `cancelled`)
6. `order_items` — Detail item pesanan

Database SQLite siap pakai sudah tersedia dan terisi data awal di `server/kopinusa.db`.

## Cara Menjalankan (Lokal)

1. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
2. Install dependensi frontend & backend:
   ```bash
   npm install
   cd server && npm install && cd ..
   ```
3. Jalankan Backend API + SQLite (Terminal 1):
   ```bash
   npm run server
   ```
4. Jalankan Frontend Vite (Terminal 2):
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:5173` di browser.

## Opsi PostgreSQL via Docker
```bash
docker compose up -d
```
PostgreSQL akan otomatis menjalankan `server/schema_postgres.sql` dan `server/seed.sql`.
