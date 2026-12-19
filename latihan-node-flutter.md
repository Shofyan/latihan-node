# Panduan Instalasi Latihan Node dan Flutter

Panduan ini mengikuti README, source code, dan konfigurasi proyek di workspace. Seluruh perintah di bawah merupakan instruksi untuk dijalankan oleh pembaca; penulisan dokumen ini tidak menjalankan instalasi, inisialisasi database, migrasi, deployment, commit, atau push.

Nilai bertanda `<...>` adalah placeholder yang harus diganti. Jangan menyalin placeholder secara literal. Contoh menggunakan terminal Bash/Zsh; sesuaikan sintaks environment variable jika memakai PowerShell.

## 1. Gambaran aplikasi dan requirement fungsional

`latihan-node` menyediakan REST API Express/TypeScript, UI web HTML/CSS/TypeScript, dan penyimpanan PostgreSQL. `latihan_flutter` adalah client Flutter yang berkomunikasi melalui HTTP ke backend tersebut, bukan langsung ke database.

Alur lokal: **Flutter / UI web → Express lokal → PostgreSQL lokal**.

Alur produksi: **Flutter / UI web → Express di Vercel → PostgreSQL di Neon**.

Fitur aplikasi yang tersedia:

- Menampilkan, menambah, mengedit, dan menghapus user; ID tetap saat edit.
- Mencari user berdasarkan nama, email, atau ID di daftar yang sudah dimuat.
- Memvalidasi input, menampilkan pesan error server, dan meminta konfirmasi sebelum menghapus.
- UI berbahasa Indonesia dan mendukung tampilan mobile/desktop.
- UI web backend menampilkan total user, total saldo, dan rata-rata umur. Flutter menampilkan jumlah user, daftar, pencarian, refresh, dan form tambah/edit.
- Flutter menyediakan loading, retry koneksi, dan timeout request API 15 detik.

### Data user

| Field | Tipe database | Aturan API / aplikasi |
| --- | --- | --- |
| `id` | `INTEGER PRIMARY KEY` | Diisi manual, unik, 1–2147483647; bukan auto-increment. |
| `nama` | `TEXT NOT NULL` | Wajib diisi; spasi di awal/akhir dibuang. |
| `email` | `TEXT NOT NULL UNIQUE` | Format email valid, unik; disimpan lowercase. |
| `umur` | `INTEGER` | Opsional; kosong menjadi `null`; integer 0–2147483647 jika diisi. |
| `saldo` | `REAL DEFAULT 0.0` | Opsional; tidak dikirim atau form kosong menjadi 0; angka nonnegatif hingga sekitar 3.4028234663852886e38. Gunakan titik untuk desimal. |

`REAL` memakai floating point, sehingga saldo memiliki keterbatasan presisi. Aplikasi belum menyediakan autentikasi/otorisasi. Pemakaian form tambah/edit/hapus yang terhubung ke produksi benar-benar mengubah database produksi. CORS mengatur akses browser, bukan hak akses API.

## 2. Persyaratan perangkat lunak

| Komponen | Persyaratan sesuai proyek | Situs resmi instalasi / pendaftaran |
| --- | --- | --- |
| Git | Untuk clone repository. | [Instalasi Git untuk Windows, macOS, dan Linux](https://git-scm.com/install/) |
| Node.js dan npm | Node.js 22+ sesuai README backend; gunakan versi yang didukung Vercel untuk deployment. | [Download Node.js](https://nodejs.org/en/download) · [Panduan instalasi Node.js dan npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm/) |
| PostgreSQL | Server lokal aktif untuk mode lokal; alat `psql` dan `createdb` bila mengikuti perintah CLI database. Versi minimum PostgreSQL tidak ditetapkan proyek. | [Download dan instalasi PostgreSQL sesuai OS](https://www.postgresql.org/download/) |
| Flutter SDK | SDK dengan Dart `>=3.13.4 <4.0.0`, sesuai `sdk: ^3.13.4` di `pubspec.yaml`. Flutter 3.47.5 adalah versi yang digunakan saat proyek dibuat. | [Instalasi Flutter SDK](https://docs.flutter.dev/install) |
| Browser | Chrome untuk `flutter run -d chrome`. | [Download Google Chrome](https://www.google.com/chrome/) |
| Android, jika dipakai | Android SDK, emulator/perangkat, dan toolchain kompatibel dengan Gradle 9.3.1 serta Android Gradle Plugin 9.1.0. Target Java/Kotlin proyek adalah 17; periksa JDK melalui `flutter doctor -v`. Nilai min/target/compile SDK mengikuti Flutter SDK. | [Instalasi Android Studio](https://developer.android.com/studio/install) · [Penyiapan SDK dan emulator untuk Flutter](https://docs.flutter.dev/platform-integration/android/setup) · [Konfigurasi JDK Android](https://developer.android.com/build/jdks) |
| iOS, jika dipakai | macOS, Xcode dan toolchain iOS yang dinyatakan siap oleh Flutter; deployment target proyek iOS 15.0. Perangkat fisik memerlukan pengaturan signing. | [Download Xcode](https://developer.apple.com/xcode/) · [Penyiapan iOS, simulator, dan signing Flutter](https://docs.flutter.dev/platform-integration/ios/setup) |
| macOS desktop, jika dipakai | macOS dan Xcode; deployment target proyek macOS 12.0. | [Download Xcode](https://developer.apple.com/xcode/) · [Penyiapan Flutter untuk macOS](https://docs.flutter.dev/platform-integration/macos/setup) |
| Produksi | Akun GitHub, Vercel, dan Neon serta akses ke project terkait. PostgreSQL lokal tidak dibutuhkan jika hanya menjalankan Flutter dengan API produksi. | [Daftar GitHub](https://github.com/signup) · [Daftar Vercel](https://vercel.com/signup) · [Neon — pilih Sign up / Get started](https://neon.com/) |

Pilih panduan instalasi yang sesuai sistem operasi dan platform target. Tautan GitHub, Vercel, dan Neon digunakan untuk pendaftaran layanan cloud; ketiganya tidak memerlukan instalasi aplikasi desktop untuk mengikuti alur dashboard dalam panduan ini.

Backend memakai Express 5, `pg`, `dotenv`, TypeScript, `tsx`, dan `esbuild`. Flutter memakai package `http`. Dependency dipasang melalui file manifest dan lockfile yang sudah tersedia; jangan membuat ulang project dengan `flutter create`.

Periksa toolchain sebelum instalasi:

```sh
git --version
node --version
npm --version
psql --version
flutter --version
flutter doctor -v
flutter devices
```

Lewati pengecekan PostgreSQL lokal jika hanya memakai API produksi. Folder platform yang tersedia adalah `android`, `ios`, `macos`, dan `web`; Windows/Linux belum disertakan.

## 3. Mengambil source code dan struktur workspace

Repository:

- Backend: <https://github.com/Shofyan/latihan-node>
- Flutter: <https://github.com/Shofyan/latihan_flutter>

Untuk instalasi baru, siapkan folder kerja lalu clone keduanya:

```sh
mkdir latihan-crud
cd latihan-crud
git clone https://github.com/Shofyan/latihan-node.git
git clone https://github.com/Shofyan/latihan_flutter.git
```

Jika folder proyek sudah tersedia di workspace, lewati clone. Kedua proyek adalah repository terpisah dan memiliki instalasi dependency masing-masing.

```text
<WORKSPACE>/
├── latihan-node/
│   ├── package.json, package-lock.json
│   ├── .env.example
│   ├── sql/schema.sql          # Inisialisasi tabel users
│   ├── src/app.ts              # Express/API; default export untuk Vercel
│   ├── src/server.ts           # Inisialisasi DB dan listener lokal
│   ├── src/db.ts               # Pool PostgreSQL; membaca DATABASE_URL
│   ├── src/init-db.ts          # Entry script npm run db:init
│   ├── src/client/app.ts       # Source UI web backend
│   └── public/                 # HTML, CSS, hasil build frontend
├── latihan_flutter/
│   ├── pubspec.yaml, pubspec.lock
│   ├── lib/main.dart
│   ├── lib/models/app_user.dart
│   ├── lib/services/user_api.dart
│   ├── lib/screens/            # Daftar dan form user
│   ├── test/                  # Mock/widget, baca API, dan CRUD lokal
│   └── android/, ios/, macos/, web/
└── latihan-node-flutter.md
```

## 4. Pilih API produksi atau lokal

| Mode | URL dasar API | Database | Yang perlu dijalankan |
| --- | --- | --- | --- |
| Produksi yang sudah tersedia | `https://latihan-node-two.vercel.app` | Neon yang dikonfigurasi pada backend Vercel | Flutter saja. |
| Lokal: browser/macOS/simulator iOS | `http://127.0.0.1:3100` | PostgreSQL sesuai `.env` backend | PostgreSQL, backend, dan Flutter. |
| Lokal: emulator Android | `http://10.0.2.2:3100` | Database backend di komputer host | Backend di host dan Flutter di emulator. |
| Lokal: perangkat fisik | `http://<IP_LAN_KOMPUTER>:3100` | Database backend di komputer host | Backend yang menerima koneksi LAN dan Flutter di perangkat. |

Default di getter `UserApi.defaultBaseUrl` adalah URL produksi di atas untuk semua platform. Untuk memakai backend lokal, **override `API_BASE_URL` secara eksplisit**. URL dasar tidak menyertakan `/api`; service menambahkan `/api/users` sendiri dan membuang trailing slash.

## 5. Instalasi backend lokal

### 5.1 Pasang dependency

Jalankan dari folder backend:

```sh
cd <WORKSPACE>/latihan-node
npm ci
```

`package-lock.json` tersedia, sehingga `npm ci` dapat memasang dependency sesuai lockfile. README juga menyediakan `npm install` sebagai alternatif.

### 5.2 Siapkan PostgreSQL dan environment

Aktifkan layanan PostgreSQL lokal menggunakan cara yang sesuai sistem operasi. Pastikan role database yang akan dipakai dapat login dan membuat tabel pada database tujuan.

Jika database belum ada, contoh pembuatan database dengan nama bawaan proyek:

```sh
createdb -h 127.0.0.1 -p 5432 -U <DB_USER> latihan_node
```

Lewati pembuatan database jika sudah tersedia. Perintah tersebut memakai role yang sudah ada; proyek tidak menyediakan script pembuatan role/password PostgreSQL.

Salin template **hanya jika `.env` belum ada**:

```sh
cp .env.example .env
```

Edit `.env` lokal dengan editor. Contoh format dengan placeholder:

```dotenv
DATABASE_URL=postgresql://<DB_USER>:<DB_PASSWORD>@<DB_HOST>:5432/<DB_NAME>
PORT=3100
HOST=127.0.0.1
# Opsional: origin frontend tambahan, dipisahkan koma
CORS_ORIGINS=https://<DOMAIN_FRONTEND>
```

Ganti `<DB_NAME>` dengan database yang dibuat, misalnya `latihan_node`. Sesuaikan host/port dan autentikasi PostgreSQL. Jika menyusun URL sendiri, karakter khusus dalam username/password harus di-URL-encode. Jangan menaruh kredensial asli di dokumen, perintah yang dibagikan, screenshot, atau Git.

| Variable backend | Pembaca | Default / penggunaan |
| --- | --- | --- |
| `DATABASE_URL` | `src/db.ts` melalui `dotenv/config` | Jika tidak diatur: `postgresql://localhost:5432/latihan_node`. Di produksi wajib diarahkan ke Neon. |
| `PORT` | `src/server.ts` | `3100`; listener server lokal. |
| `HOST` | `src/server.ts` | `127.0.0.1`; gunakan `0.0.0.0` jika perlu diakses perangkat LAN. |
| `CORS_ORIGINS` | `src/app.ts` | Daftar origin tambahan yang dipisahkan koma. HTTP `localhost`/`127.0.0.1` semua port sudah diizinkan. |

Backend membaca `.env` dari working directory melalui `dotenv`. Jangan menganggap `.env.local` otomatis dibaca oleh `npm run dev`. Environment variable shell yang sudah terpasang dapat mengambil prioritas atas nilai `.env`; pastikan tidak menunjuk database produksi saat bekerja lokal.

### 5.3 Inisialisasi schema dan kondisi migrasi

Setelah memastikan `DATABASE_URL` menunjuk database lokal yang benar:

```sh
npm run db:init
```

Script tersebut menjalankan `src/init-db.ts`, memanggil `initDatabase()`, dan membaca `sql/schema.sql`. SQL yang disediakan proyek:

```sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  nama TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  umur INTEGER,
  saldo REAL DEFAULT 0.0
);
```

Proyek **tidak memiliki framework migrasi, migration history, rollback, atau seed otomatis**. `db:init` adalah inisialisasi schema, bukan migrasi perubahan struktur. `CREATE TABLE IF NOT EXISTS` tidak menghapus data dan tidak memperbarui kolom/constraint tabel yang sudah ada. Jika schema lama berbeda, siapkan perubahan SQL terpisah setelah meninjau database dan backup; jangan menghapus tabel untuk mengikuti panduan ini.

`src/server.ts` juga memanggil inisialisasi tersebut sebelum listen, sehingga `npm run dev`/`npm start` lokal akan memastikan tabel tersedia. Entry point Vercel `src/app.ts` tidak menjalankannya.

### 5.4 Jalankan backend

Mode development:

```sh
npm run dev
```

Script membangun frontend terlebih dahulu lalu memantau backend dengan `tsx watch`. Buka UI di `http://127.0.0.1:3100`. Jika `src/client/app.ts` diubah, jalankan `npm run build:client` lalu refresh browser.

Alternatif menjalankan hasil kompilasi:

```sh
npm run build
npm start
```

Build menjalankan typecheck, membangun `public/app.js`, dan mengompilasi backend ke `dist/`. `npm start` membutuhkan hasil build. Hentikan server sebelumnya sebelum menjalankan server lain pada port yang sama.

Verifikasi baca di terminal lain:

```sh
curl --fail http://127.0.0.1:3100/api/health
curl --fail http://127.0.0.1:3100/api/users
```

Health yang berhasil mengembalikan `{"status":"ok","database":"connected"}`. Health hanya melakukan `SELECT 1`; endpoint daftar diperlukan untuk memastikan tabel dapat dibaca. Daftar `[]` merupakan hasil valid untuk database tanpa user.

## 6. Instalasi dan menjalankan Flutter

### 6.1 Pasang dependency

Di terminal terpisah:

```sh
cd <WORKSPACE>/latihan_flutter
flutter pub get
flutter doctor -v
flutter devices
```

Selesaikan kebutuhan toolchain untuk platform yang ingin dipakai. Flutter tidak membutuhkan `npm install`, `DATABASE_URL`, atau file `.env` backend.

### 6.2 Memakai API produksi

Tanpa override, aplikasi menggunakan deployment Vercel yang sudah dikonfigurasi:

```sh
flutter run -d chrome
```

Contoh override eksplisit untuk deployment sendiri:

```sh
flutter run -d chrome --dart-define=API_BASE_URL=https://<DOMAIN_API_VERCEL>
```

URL produksi bawaan adalah `https://latihan-node-two.vercel.app`. Backend/database lokal tidak perlu aktif untuk mode ini. Gunakan langkah baca di bagian verifikasi jika hanya ingin memeriksa koneksi produksi tanpa menambah, mengedit, atau menghapus user.

### 6.3 Memakai API lokal

Backend dan PostgreSQL lokal harus aktif. Contoh browser:

```sh
flutter run -d chrome --dart-define=API_BASE_URL=http://127.0.0.1:3100
```

Desktop macOS:

```sh
flutter run -d macos --dart-define=API_BASE_URL=http://127.0.0.1:3100
```

Emulator Android; ganti ID dengan hasil `flutter devices`:

```sh
flutter run -d <ID_EMULATOR_ANDROID> --dart-define=API_BASE_URL=http://10.0.2.2:3100
```

Simulator iOS dapat memakai `http://127.0.0.1:3100` dengan ID simulator. `localhost` di Android/perangkat fisik merujuk perangkat itu sendiri, bukan komputer backend.

Untuk perangkat fisik pada jaringan yang sama, jalankan backend dari folder `latihan-node`:

```sh
HOST=0.0.0.0 npm run dev
```

Kemudian jalankan Flutter dari foldernya:

```sh
flutter run -d <ID_PERANGKAT> --dart-define=API_BASE_URL=http://<IP_LAN_KOMPUTER>:3100
```

Gunakan IP LAN komputer, bukan `0.0.0.0`, dalam URL Flutter. Pastikan firewall mengizinkan port backend. Android sudah memiliki izin internet dan mengizinkan cleartext HTTP pada debug/profile; gunakan HTTPS untuk release. Konfigurasi iOS memuat izin jaringan lokal dan `NSAllowsLocalNetworking`; izinkan akses jaringan lokal saat diminta. Jika HTTP/IP lokal dibatasi ATS pada perangkat, gunakan endpoint HTTPS. macOS sudah memiliki entitlement network client untuk debug dan release.

### 6.4 Environment Flutter dan build

`API_BASE_URL` adalah konfigurasi **compile-time**, dibaca melalui `String.fromEnvironment`, bukan file `.env` runtime. Nilai kosong kembali ke default produksi. Perubahan memerlukan menjalankan ulang/build ulang aplikasi; hot reload saja tidak mengganti konfigurasi kompilasi.

Jika memakai environment variable shell, teruskan secara eksplisit:

```sh
export API_BASE_URL='https://<DOMAIN_API_VERCEL>'
flutter run -d chrome --dart-define=API_BASE_URL="$API_BASE_URL"
```

Contoh build web untuk deployment API pilihan:

```sh
flutter build web --dart-define=API_BASE_URL=https://<DOMAIN_API_VERCEL>
```

Hasil ada di `build/web/`. Build Android tersedia melalui `flutter build apk --dart-define=API_BASE_URL=https://<DOMAIN_API_VERCEL>` setelah toolchain siap. Konfigurasi release Android saat ini masih memakai debug signing, sehingga pengaturan signing rilis diperlukan sebelum distribusi resmi.

URL API bukan secret. Jangan memasukkan password database, token, atau `DATABASE_URL` dalam `--dart-define`, karena konfigurasi client menjadi bagian dari aplikasi yang dibagikan.

## 7. Menyiapkan Neon untuk backend Vercel

### 7.1 Pilih project, branch, database, dan role

Di Neon Console, buat atau pilih project, lalu tentukan branch, database, dan role untuk environment tujuan. Pisahkan database/branch development atau preview dari produksi jika akan menjalankan tes yang menulis data.

Pada menu **Connect**, pilih target yang benar dan salin connection string. Untuk traffic aplikasi serverless, pilih koneksi pooled; hostname biasanya mengandung `-pooler`. Pertahankan parameter keamanan dari Neon, termasuk `sslmode=require` dan parameter lain yang disediakan. Lihat [panduan connection pooling Neon](https://neon.com/docs/connect/connection-pooling).

Format contoh berikut hanya placeholder:

```dotenv
DATABASE_URL=postgresql://<NEON_ROLE>:<NEON_PASSWORD>@<NEON_POOLED_HOST>/<NEON_DATABASE>?sslmode=require
```

Salin URL lengkap dari Console ke penyimpanan environment yang tepat; jangan membagikan nilainya atau menaruhnya pada source Flutter. Untuk pekerjaan migrasi schema, Neon juga menyediakan koneksi direct; aplikasi ini sendiri membaca satu variable `DATABASE_URL`.

### 7.2 Siapkan tabel di database Neon yang benar

Di **SQL Editor**, pilih branch/database yang sama dengan connection string untuk environment tujuan. Buka `latihan-node/sql/schema.sql`, tinjau, lalu jalankan isinya di editor ketika siap melakukan inisialisasi. Periksa bahwa tabel `public.users` beserta kolomnya tersedia.

Langkah ini perlu dilakukan pada database yang belum memiliki schema. Vercel tidak menjalankan `npm run db:init` atau inisialisasi tabel otomatis dari `src/server.ts`. Menjalankan build atau redeploy juga tidak membuat tabel. Untuk tabel yang sudah ada, periksa kesesuaian struktur; `IF NOT EXISTS` tidak melakukan migrasi.

Tidak ada keharusan menjalankan perintah npm inisialisasi melalui Vercel. SQL Editor cukup untuk schema awal yang disediakan proyek. Jangan memakai `DROP TABLE` atau mengosongkan data yang sudah ada.

## 8. Integrasi dan deployment backend di Vercel

### 8.1 Import repository dan pengaturan build

Di Vercel, pilih **Add New → Project**, hubungkan akun/provider GitHub, lalu import repository backend `Shofyan/latihan-node`. Jika project Vercel sudah ada, buka project yang benar dan periksa koneksi Git-nya agar tidak membuat deployment di project lain.

Pengaturan sesuai repository:

| Pengaturan | Nilai |
| --- | --- |
| Repository | `Shofyan/latihan-node` |
| Production branch | `main`, sesuai branch repository yang akan dirilis. |
| Root Directory | `./` untuk repository backend terpisah; `latihan-node` hanya jika backend berada dalam repository gabungan. |
| Framework Preset | Express. |
| Node.js | Versi didukung Vercel yang memenuhi Node.js 22+ sesuai README. |
| Install Command | `npm ci`, atau deteksi npm default yang sesuai lockfile. |
| Build Command | `npm run build`, mengikuti README proyek dan kebutuhan build frontend. |
| Output Directory | Biarkan default preset; jangan arahkan ke `build/web` milik Flutter. |
| Entry point | `src/app.ts`, yang mengimpor Express dan memiliki `export default app`. |

Vercel mendukung entry Express `src/app.ts`; tidak perlu menambahkan listener atau membuat `vercel.json` untuk mengikuti struktur ini. `src/server.ts` tetap untuk listener/inisialisasi lokal. Detail deteksi entry tersedia pada [dokumentasi Express Vercel](https://vercel.com/docs/frameworks/backend/express).

### 8.2 Tambahkan environment variables

Pada **Project Settings → Environment Variables**, siapkan:

| Nama | Nilai / scope |
| --- | --- |
| `DATABASE_URL` | Connection string pooled Neon lengkap; simpan sebagai sensitif. Atur untuk Production dan environment lain yang memang memerlukan database. |
| `CORS_ORIGINS` | Opsional: origin Flutter web yang di-host sendiri, misalnya `https://<DOMAIN_FLUTTER_WEB>`; beberapa origin dipisahkan koma. Tidak mengandung path/trailing slash. |

`PORT` dan `HOST` tidak perlu ditambahkan untuk entry Express Vercel; keduanya dipakai oleh server lokal. Jangan menaruh `API_BASE_URL` sebagai pengganti `DATABASE_URL`: `API_BASE_URL` adalah konfigurasi kompilasi Flutter.

Periksa scope **Production**, **Preview**, dan **Development** satu per satu. Kode membaca nama `DATABASE_URL` secara langsung; variable bernama lain tidak otomatis dipakai. Jika ada prefix dari integrasi, pastikan variable yang dibaca aplikasi tetap tersedia dengan nama yang benar.

### 8.3 Pilihan integrasi Neon–Vercel

Sebagai alternatif pengisian manual, tambahkan integrasi Neon melalui Vercel Marketplace/Storage, pilih resource/database, lalu hubungkan ke project backend dan environment yang sesuai. Integrasi dapat menyediakan `DATABASE_URL` pooled dan `DATABASE_URL_UNPOOLED` direct. Periksa hasilnya pada environment variables; jangan membuat variable duplikat atau menganggap database yang terhubung pasti sama dengan database yang sudah diberi schema. Lihat [integrasi Neon yang dikelola Vercel](https://neon.com/docs/guides/vercel-managed-integration).

`src/db.ts` saat ini memakai package `pg`, membaca `DATABASE_URL`, dan menetapkan timeout koneksi 5 detik. Tidak ada pembacaan `DATABASE_URL_UNPOOLED` atau Neon API key di aplikasi. Integrasi tidak menggantikan kebutuhan menyiapkan tabel `users`.

### 8.4 Deploy atau redeploy

Setelah schema dan environment siap, klik **Deploy** pada import awal. Untuk project yang sudah ada, pilih deployment/source terbaru yang sesuai lalu **Redeploy** pada halaman Deployments. Bila menggunakan integrasi Git, perubahan source pada branch produksi yang terhubung juga dapat memicu deployment baru.

Setelah mengubah environment variable, buat deployment baru/redeploy pada environment terkait agar nilai baru berlaku; deployment lama tidak otomatis memakai perubahan. Perilaku ini dijelaskan dalam [dokumentasi environment variables Vercel](https://vercel.com/docs/environment-variables).

Periksa build logs dan runtime logs bila gagal. Build Command proyek tidak memerlukan akses database, tetapi request API runtime membutuhkannya. Jangan menyalin connection string atau kredensial dari log ke dokumentasi.

Verifikasi URL deployment melalui GET:

```sh
curl --fail https://<DOMAIN_API_VERCEL>/api/health
curl --fail https://<DOMAIN_API_VERCEL>/api/users
```

Health sukses belum membuktikan tabel tersedia; `/api/users` harus juga berhasil. URL produksi yang sudah tercantum dalam kode Flutter adalah `https://latihan-node-two.vercel.app`; jika deployment sendiri memakai domain berbeda, teruskan domain tersebut melalui `API_BASE_URL` saat menjalankan/build Flutter.

## 9. CORS dan hubungan Flutter web dengan backend

Backend mengizinkan origin HTTP `localhost` dan `127.0.0.1` pada semua port tanpa konfigurasi tambahan. Untuk frontend web pada domain lain, isi `CORS_ORIGINS` backend dengan **origin frontend**, bukan URL API:

```dotenv
CORS_ORIGINS=https://<DOMAIN_FLUTTER_WEB>,https://<DOMAIN_PREVIEW_FLUTTER_WEB>
```

Nilai harus cocok dengan origin browser; daftar ini bukan pola wildcard domain. Setelah mengubah `.env` lokal, restart backend; setelah mengubah environment Vercel, redeploy backend. Browser pada HTTPS harus memakai API HTTPS agar tidak terblokir mixed content. Aplikasi native Flutter tidak tunduk pada CORS browser.

Jika Flutter web nanti di-host terpisah, buat hasil `flutter build web` dengan `API_BASE_URL` yang benar dan publikasikan hasil `build/web/` melalui proses hosting frontend tersendiri. Repository Flutter saat ini tidak menyertakan pipeline deploy Vercel/instalasi Flutter SDK otomatis. Jangan memakai preset Express backend untuk repository Flutter.

## 10. Verifikasi dan pengujian

### 10.1 Pemeriksaan yang hanya membaca produksi

Dari `latihan_flutter`:

```sh
flutter test test/read_only_api_test.dart --dart-define=READ_ONLY_API=true
```

Tanpa `API_BASE_URL`, tes memakai default Vercel. Untuk target lain:

```sh
flutter test test/read_only_api_test.dart --dart-define=READ_ONLY_API=true --dart-define=API_BASE_URL=https://<DOMAIN_API_VERCEL>
```

Tes hanya menggunakan GET untuk health, daftar, dan detail user jika tersedia, serta OPTIONS untuk preflight CORS. Tes tidak mengirim POST, PUT, atau DELETE. Tes ini dinonaktifkan pada `flutter test` biasa dan perlu flag di atas.

### 10.2 Pemeriksaan Flutter tanpa mutasi database

```sh
flutter analyze
flutter test
flutter build web
```

Tes API biasa memakai mock HTTP; widget test memeriksa alur form, pencarian, CRUD, pembatalan hapus, dan retry tanpa menulis database asli. Tes live tidak aktif secara default. Build tanpa override tetap menggunakan API produksi bawaan.

### 10.3 Tes CRUD hanya pada database pengembangan

Tes backend memakai PostgreSQL sungguhan melalui konfigurasi backend dan melakukan penulisan data. Pastikan `.env` **dan environment shell** menunjuk database uji/lokal, lalu dari `latihan-node`:

```sh
npm run build
npx playwright install chromium
npm test
```

Playwright menggunakan `http://127.0.0.1:3100`, menjalankan `npm start` jika diperlukan, dan dapat memakai server yang sudah aktif. Pastikan server yang aktif tidak terhubung ke database produksi. Tes membuat data uji lalu membersihkannya; screenshot/laporan ada di folder hasil pengujian yang diabaikan Git.

Tes CRUD Flutter asli juga menulis data. Dengan backend lokal aktif:

```sh
cd <WORKSPACE>/latihan_flutter
flutter test test/live_api_test.dart --dart-define=LIVE_API=true --dart-define=LOCAL_API_BASE_URL=http://127.0.0.1:3100
```

Tes ini membaca `LOCAL_API_BASE_URL`, bukan `API_BASE_URL`, dan menolak host non-loopback. Meski URL API lokal, database di balik backend tetap harus diperiksa agar bukan database produksi.

## 11. Endpoint API

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/health` | Pemeriksaan koneksi database. |
| GET | `/api/users` | Daftar user, diurutkan berdasarkan ID. |
| GET | `/api/users/:id` | Detail user; tersedia juga pada service Flutter. |
| POST | `/api/users` | Tambah user dengan `id`, `nama`, `email`, `umur`, `saldo`. |
| PUT | `/api/users/:id` | Mengganti data user selain ID; bukan PATCH parsial. |
| DELETE | `/api/users/:id` | Hapus user; sukses menghasilkan HTTP 204 tanpa body. |

Error API menggunakan JSON `{"message":"..."}`. Status penting meliputi 400 untuk input invalid, 404 untuk user/endpoint yang tidak ditemukan, 409 untuk konflik ID/email, 413 untuk payload terlalu besar, dan 500 untuk kegagalan server/database.

## 12. Pemecahan masalah

| Gejala | Pemeriksaan / tindakan |
| --- | --- |
| `flutter pub get` gagal karena SDK | Cocokkan Dart SDK dengan `^3.13.4`; cek `flutter --version` dan `flutter doctor -v`. |
| API Flutter masih menuju produksi | Jalankan ulang dengan `--dart-define=API_BASE_URL=...`; `.env` atau export shell tanpa flag tidak dibaca Flutter. |
| Connection refused lokal | Pastikan PostgreSQL/backend aktif dan host/port benar; emulator Android menggunakan `10.0.2.2`. |
| Perangkat fisik tidak terhubung | Gunakan IP LAN komputer, bind backend `0.0.0.0`, jaringan sama, dan izinkan port melalui firewall. |
| Browser CORS error | Periksa origin persis pada `CORS_ORIGINS`, kemudian restart/redeploy backend. Hindari frontend HTTPS ke API HTTP. |
| `/api/health` gagal | Periksa `DATABASE_URL`, autentikasi, SSL Neon, scope environment, ketersediaan database, dan runtime logs. |
| Health berhasil tetapi daftar gagal / `42P01` | Pastikan schema dijalankan pada branch/database Neon yang benar; cek keberadaan tabel `users`. |
| Struktur tabel tetap lama setelah `db:init` | `IF NOT EXISTS` bukan migrasi; rencanakan SQL perubahan schema secara terpisah. |
| Vercel masih memakai konfigurasi lama | Redeploy environment yang sesuai setelah mengubah variable. |
| ID/email ditolak | Gunakan ID positif dalam rentang integer dan email unik; ID dimasukkan manual. |
| Android build atau signing gagal | Periksa toolchain Gradle/JDK/SDK melalui Flutter; signing release proyek masih debug dan perlu penyiapan untuk distribusi. |

## 13. Penanganan file konfigurasi dan rahasia

Simpan connection string nyata hanya pada `.env` backend lokal atau environment Vercel yang sesuai. `.env` backend sudah diabaikan Git; jangan menambah file berisi rahasia dengan nama lain yang tidak diabaikan. Flutter mengabaikan `.env*`, file key/keystore, konfigurasi IDE, cache, dan hasil build melalui `.gitignore` proyek/platform.

Jangan menaruh password, token GitHub/Vercel/Neon, private key, keystore, atau URL database berisi kredensial di README, dokumentasi ini, source Flutter, maupun parameter build client. Placeholder dalam panduan ini tidak menggantikan konfigurasi environment yang harus diisi sendiri pada lingkungan tujuan.
