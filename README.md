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

## Deploy ke Vercel

Pilih preset **Express**, Root Directory `./`, Build Command `npm run build`, dan biarkan Output Directory default. Entry point Vercel adalah `src/app.ts`; server lokal tetap memakai `src/server.ts`.

Tambahkan environment variable `DATABASE_URL` dengan URL PostgreSQL online yang dapat diakses Vercel (bukan `localhost`). Buat tabel di database tersebut dengan menjalankan `sql/schema.sql` melalui SQL editor penyedia database sebelum memakai API. Inisialisasi tabel otomatis saat startup hanya dijalankan oleh server lokal.

`typeRoots` di `tsconfig.json` memastikan tipe Node.js tetap ditemukan ketika builder Vercel memakai konfigurasi TypeScript sementara di luar folder proyek.

## API

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/health` | Cek koneksi database |
| GET | `/api/users` | Daftar user |
| GET | `/api/users/:id` | Detail user |
| POST | `/api/users` | Tambah user |
| PUT | `/api/users/:id` | Ganti data user, ID tetap |
| DELETE | `/api/users/:id` | Hapus user |

Contoh body POST:

```json
{"id":1,"nama":"Budi","email":"budi@example.com","umur":25,"saldo":100000.5}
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
