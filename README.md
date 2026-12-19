# CRUD User — TypeScript + PostgreSQL

UI dan backend TypeScript untuk tambah, lihat, edit, hapus, dan cari user. UI berbahasa Indonesia dan responsif, dengan ringkasan total pengguna, saldo, dan rata-rata umur. Tabel mengikuti `sql/schema.sql`; ID diisi manual karena menggunakan `INTEGER PRIMARY KEY` tanpa identity/sequence.

## Menjalankan lokal

Prasyarat: Node.js 22+ dan PostgreSQL lokal aktif.

```sh
npm install
cp .env.example .env
createdb latihan_node
npm run db:init
npm run dev
```

Buka http://127.0.0.1:3100. Jika database atau `.env` sudah ada, lewati langkah pembuatannya. Sesuaikan `DATABASE_URL` di `.env` jika PostgreSQL memakai username/password atau port lain. Server otomatis memastikan tabel tersedia saat startup, tanpa menghapus data.

Untuk build dan menjalankan hasil kompilasi:

```sh
npm run build
npm start
```

`npm run dev` membangun frontend saat dimulai dan memantau backend. Setelah mengubah `src/client/app.ts`, jalankan `npm run build:client` dan refresh browser. HTML dan CSS berada di `public/`.

## Deploy ke Vercel dan Neon

Panduan ini men-deploy aplikasi Express `latihan-node` ke Vercel dan menggunakan PostgreSQL di Neon. Siapkan akun Git, Vercel, dan Neon, serta repository yang berisi `package.json` dan `sql/schema.sql`.

### 1. Siapkan database di Neon

Di Neon Console, buat project atau pilih project yang sudah ada. Pilih branch dan database yang akan digunakan. Buka **Connect**, pilih branch, database, dan role yang sesuai, lalu salin connection string PostgreSQL. Untuk aplikasi serverless, gunakan koneksi pooled dari Neon dan pertahankan parameter SSL yang diberikan, misalnya `sslmode=require`.

Connection string berisi kredensial. Jangan menaruh nilainya di README, repository, atau file `.env` yang di-commit.

### 2. Buat tabel `users`

Buka **SQL Editor** di Neon dan pastikan branch serta database yang dipilih sama dengan connection string di atas. Buka file `sql/schema.sql` dari proyek, salin seluruh isinya ke editor, tekan **Run**, dan pastikan perintah berhasil. Periksa bahwa tabel `users` muncul di schema `public`.

`CREATE TABLE IF NOT EXISTS` membuat tabel jika belum ada; perintah ini tidak memperbarui struktur tabel yang sudah ada. Inisialisasi saat startup hanya dilakukan oleh server lokal, bukan otomatis oleh deployment Vercel. Jalankan schema pada setiap database atau branch yang akan dipakai.

### 3. Import proyek ke Vercel

Push kode proyek ke repository Git tanpa `.env`. Di dashboard Vercel, pilih **Add New → Project**, import repository, dan pilih framework preset **Express**. Atur Root Directory ke folder yang berisi `package.json`: `./` jika proyek berada di root repository, atau `latihan-node` jika folder itu berada di dalam repository.

Gunakan Node.js 22 atau lebih baru, Build Command `npm run build`, dan biarkan Output Directory pada nilai default. Entry point Vercel adalah `src/app.ts`; `src/server.ts` digunakan untuk server lokal. Konfigurasi `typeRoots` di `tsconfig.json` membantu Vercel menemukan tipe Node.js saat build.

### 4. Hubungkan Vercel ke Neon

Di halaman import atau di **Project Settings → Environment Variables**, tambahkan variabel bernama `DATABASE_URL` dengan connection string Neon lengkap dari langkah 1. Pilih environment yang sesuai, minimal **Production** untuk deployment produksi. Untuk Preview atau Development, atur nilainya pada environment masing-masing; gunakan database atau branch terpisah bila diperlukan.

Jika integrasi Neon–Vercel sudah menyediakan `DATABASE_URL`, periksa bahwa nilainya menunjuk ke branch dan database yang benar serta tersedia pada environment yang dituju; tidak perlu membuat variabel duplikat. Aplikasi membaca `DATABASE_URL`, bukan `DATABASE_URL_UNPOOLED`. Simpan connection string sebagai nilai sensitif dan jangan membagikannya.

### 5. Deploy dan verifikasi

Klik **Deploy** dan tunggu build selesai. Jika variabel environment ditambahkan atau diubah setelah deployment, buat deployment baru atau redeploy agar nilainya dipakai. Buka URL deployment, lalu buka `/api/health`: respons sukses berisi `status: "ok"` dan `database: "connected"`. Endpoint ini hanya memeriksa koneksi, bukan keberadaan tabel.

Buka `/api/users` atau muat ulang daftar di aplikasi. Respons `[]` atau daftar kosong berarti tabel berhasil dibaca tetapi belum berisi data. Aplikasi ini belum memakai autentikasi; pertimbangkan hal tersebut sebelum menggunakan URL publik.

### 6. Pemecahan masalah

Jika muncul `relation "users" does not exist` (kode `42P01`), periksa branch dan database Neon yang ditunjuk oleh `DATABASE_URL`, lalu jalankan `sql/schema.sql` pada database tersebut. Jika `/api/health` gagal, periksa scope dan nilai `DATABASE_URL`, parameter SSL, serta log runtime Vercel; redeploy setelah perubahan environment. Jangan menyalin kredensial ke log atau dokumentasi.

## API

| Method | Endpoint         | Fungsi                    |
| ------ | ---------------- | ------------------------- |
| GET    | `/api/health`    | Cek koneksi database      |
| GET    | `/api/users`     | Daftar user               |
| GET    | `/api/users/:id` | Detail user               |
| POST   | `/api/users`     | Tambah user               |
| PUT    | `/api/users/:id` | Ganti data user, ID tetap |
| DELETE | `/api/users/:id` | Hapus user                |

Contoh body POST:

```json
{
  "id": 1,
  "nama": "Budi",
  "email": "budi@example.com",
  "umur": 25,
  "saldo": 100000.5
}
```

PUT menggunakan body sama tanpa `id`. `nama` dan email valid wajib; email disimpan lowercase. `umur` opsional (default `null`), `saldo` opsional (default `0`). ID harus integer positif; umur dan saldo tidak negatif. Respons kesalahan berupa `{ "message": "..." }` dengan status 400, 404, 409, atau 500. Query menggunakan parameter PostgreSQL.

`saldo` tetap bertipe REAL sesuai skema yang diminta, sehingga memiliki keterbatasan presisi floating point. Aplikasi lokal ini belum memakai autentikasi.

## Verifikasi

```sh
npm run build
npx playwright install chromium
npm test
```

Pengujian memakai PostgreSQL asli sesuai `.env` dan membuat user dengan ID acak, lalu membersihkan data ujinya. Meliputi CRUD API, nilai default, persistensi, validasi, konflik ID/email, serta alur tambah/edit/cari/hapus di browser dan layout mobile. Playwright menjalankan server otomatis jika port 3100 belum aktif. Screenshot desktop dan mobile tersimpan di `test-results/`.

## Client Flutter

Project Flutter berada di [`../latihan_flutter`](../latihan_flutter/README.md). Backend mengizinkan CORS untuk origin HTTP lokal `localhost` dan `127.0.0.1` (semua port), termasuk preflight POST/PUT/DELETE. Domain frontend tambahan dapat diizinkan dengan `CORS_ORIGINS=https://app.example.com,https://other.example.com`. Kredensial lintas origin tidak diaktifkan.

Untuk perangkat fisik di LAN, jalankan `HOST=0.0.0.0 npm run dev` dan gunakan IP LAN komputer sebagai `API_BASE_URL` Flutter.
