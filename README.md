# KopiNusa DB — Full-Stack Coffee Shop Dashboard

Aplikasi dashboard kedai kopi berbasis React + TypeScript + Vite, backend Express, dan database SQLite.

## Menjalankan di Windows (cara paling mudah)

1. Install **Node.js LTS** (disarankan Node.js 22.12+).
2. Extract ZIP ke folder biasa, misalnya `C:\xampp\htdocs\kopinusa_fullstack` atau `D:\Project\kopinusa_fullstack`. XAMPP tidak diperlukan karena aplikasi memakai Vite dan Node.js.
3. Pastikan komputer terhubung ke internet saat instalasi dependency pertama kali.
4. Klik dua kali file **`start-local.bat`**. Script akan membuat `.env` jika belum ada, menginstall dependency frontend/backend, lalu menjalankan API dan frontend pada dua terminal terpisah.
5. Buka **http://localhost:5173**.

### Akun demo

- Owner: `owner` / `owner123`
- Kasir: `kasir` / `kasir123`
- Barista: `budi.barista` / `budi123`

### Menjalankan manual

Terminal 1 (folder project):

```bash
npm install
npm install --prefix server
npm run server
```

Terminal 2 (folder project):

```bash
npm run dev
```

Buka `http://localhost:5173`. Cek backend melalui `http://localhost:3001/api/v1/health`.

## Catatan penting

- Frontend menggunakan penyimpanan browser (`localStorage`) untuk state dashboard saat ini. Backend Express dan SQLite tersedia sebagai API terpisah; API belum menjadi sumber data utama seluruh aksi UI. API log di tampilan inspector adalah log aksi UI, bukan bukti bahwa setiap mutasi sudah dikirim ke server.
- Data demo SQLite berada di `server/kopinusa.db`. Jangan hapus file ini jika ingin mempertahankan data database.
- Untuk PostgreSQL opsional, gunakan `docker compose up -d` jika Docker Desktop sudah terpasang.

## Troubleshooting

- Jika `localhost:5173` tidak terbuka, pastikan jendela terminal **KopiNusa Frontend** masih berjalan dan tidak menampilkan error.
- Jika port 5173 sedang dipakai aplikasi lain, hentikan aplikasi tersebut lalu jalankan ulang `start-local.bat`.
- Jika muncul error dependency, hapus folder `node_modules` dan `server\node_modules`, kemudian jalankan ulang `start-local.bat`.
- Jika halaman kosong setelah sebelumnya pernah login, hapus data situs untuk `localhost` di browser atau gunakan mode Incognito untuk menguji akun demo.
