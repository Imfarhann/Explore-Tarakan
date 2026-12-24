# ExploreTarakan

Panduan wisata mobile-first untuk Kota Tarakan, Kalimantan Utara. Aplikasi ini dibangun bertahap mengikuti `PRD.md` dan menyediakan informasi destinasi, kuliner, peta, sejarah & budaya, informasi praktis, serta generator itinerary dalam dua bahasa (Indonesia dan English).

## Status

**Sudah selesai**

- Fondasi Next.js 16 (App Router, TypeScript, Tailwind CSS v4, Cache Components) dan layout responsif mulai lebar 360 px.
- Routing dwibahasa `id` (default) dan `en` dengan next-intl, pemilih bahasa, dan konten dari `messages/*.json`.
- Beranda dengan sorotan destinasi, kuliner, dan artikel.
- Daftar & detail destinasi: pencarian, filter kategori, galeri gambar, jam buka, harga tiket, dan tempat terdekat.
- Daftar & detail kuliner: pencarian, filter jenis dan kisaran harga, serta menu andalan dari data yang tersedia.
- Peta interaktif Leaflet (halaman `/peta`) dan peta mini di halaman detail. Leaflet dimuat dinamis hanya di halaman yang membutuhkannya.
- Generator itinerary: validasi input, penjadwalan deterministik berdasarkan `seed`, perhitungan jarak haversine, jam buka, dan peta ringkas.
- Artikel sejarah & budaya dengan render Markdown, tanggal pembaruan, dan destinasi terkait.
- Informasi praktis dan daftar penginapan ringan.
- Maskot Beki & Kiti dengan manifest per pose (`src/lib/mascot.ts`); kesembilan pose memakai aset WebP final 640×640 di `public/mascot/` (placeholder SVG tetap disimpan sebagai cadangan) dan komponen `<Mascot />` dipakai di beranda, halaman fitur, itinerary, 404, `/tentang`, serta `/peta`.
- Logo dan favicon memakai simbol ExploreTarakan (draf raster): `public/brand/logo-mark.webp` di navbar/footer, `public/brand/logo-seal.webp` di `/tentang`, serta `src/app/favicon.ico`, `src/app/icon.png`, dan `src/app/apple-icon.png`.
- SEO: metadata per halaman, canonical + hreflang `id`/`en`, `sitemap.xml` (statis + data terbit per locale), `robots.txt`, dan Open Graph image default berbasis `next/og`.
- Halaman 404 global untuk locale yang berlaku, lengkap dengan navbar, footer, maskot Beki, dan tautan kembali ke beranda.
- Fallback gambar tempat berbasis CSS/SVG ketika `cover_image` kosong atau tidak tersedia, sehingga tidak ada permintaan ke file yang tidak ada.
- Unit test untuk logika itinerary, URL, manifest maskot WebP, dan sinkronisasi kunci terjemahan.

**Masih menunggu konten atau aset**

- Konten asli: data destinasi, kuliner, dan penginapan (saat ini `supabase/seed.json` berisi contoh, sebagian `is_published = false`), artikel sejarah & budaya di `supabase/articles.seed.json`, teks proyek dan asal-usul maskot di namespace `About`, seluruh isi `[ISI: ...]` / `[FILL IN: ...]` di `src/content/practical-info.ts`, serta foto sampul dan galeri asli (lihat bagian [Gambar tempat](#gambar-tempat)).
- Tautan formulir umpan balik (`NEXT_PUBLIC_FEEDBACK_URL`) dan kanal kontak resmi.
- Verifikasi lapangan untuk jam buka, harga, alamat, dan koordinat.
- Logo vektor final untuk menggantikan draf raster simbol ExploreTarakan (logo, favicon, dan ikon aplikasi).
- Uji pengguna dan audit Lighthouse di perangkat nyata.
- Deploy produksi ke Vercel beserta pengisian environment variables.

## Tech stack

- **Next.js 16.5** (App Router, Cache Components, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS v4** dengan token warna dan font dari PRD bagian 17
- **shadcn/ui** (berbasis Base UI) untuk komponen dasar
- **next-intl 4** untuk routing dan terjemahan `id`/`en`
- **Supabase** (PostgreSQL + Row Level Security) sebagai sumber data
- **Leaflet** + **react-leaflet** untuk peta, dimuat dinamis di sisi klien
- **next/font**: Poppins (judul) dan Inter (isi)
- **Vitest** untuk unit test

## Prasyarat

- **Node.js >= 20.9.0** dan npm (disarankan versi LTS terbaru)
- Akun dan proyek **Supabase**
- Git

## Setup lokal

### 1. Instal dependensi

```bash
npm install
```

### 2. Siapkan proyek Supabase

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, salin seluruh isi `supabase/schema.sql`, lalu jalankan.
3. File tersebut membuat tabel `places`, `articles`, dan `itineraries`, trigger `updated_at`, indeks, kebijakan RLS, serta blok `GRANT` untuk role `anon`, `authenticated`, dan `service_role`. RLS tetap membatasi baris yang boleh dibaca publik; `GRANT` hanya memberi izin di level tabel.
4. Jika Anda membuat tabel secara manual atau memakai proyek lama, pastikan blok `GRANT` di bagian akhir `schema.sql` juga dijalankan. Tanpa `GRANT`, role `anon` dapat ditolak meskipun kebijakan RLS sudah benar.

### 3. Isi `.env.local`

Salin `.env.example` menjadi `.env.local`, lalu isi nilainya:

| Variabel | Fungsi | Catatan keamanan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase | Aman untuk publik (dipakai di browser). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Kunci anon untuk membaca data | Aman untuk publik karena dibatasi RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Kunci service role untuk skrip seed | **Rahasia.** Hanya untuk server/skrip lokal. Jangan pernah memakai di komponen klien atau meng-commit-nya. |
| `NEXT_PUBLIC_SITE_URL` | Basis URL publik untuk canonical, sitemap, dan Open Graph | Lokal: `http://localhost:3000`. Produksi: domain Vercel Anda. |
| `NEXT_PUBLIC_FEEDBACK_URL` | Tautan formulir umpan balik untuk tombol di `/tentang` | Aman untuk publik (hanya URL). Jika kosong, tombol disembunyikan dan teks placeholder tetap tampil. |

> **Peringatan:** `.env.local` sudah masuk `.gitignore`. Jangan pernah meng-commit kunci secret. Jika `SUPABASE_SERVICE_ROLE_KEY` bocor, segera rotasi di dashboard Supabase.

### 4. Jalankan aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Permintaan ke `/` akan diarahkan ke locale default:

- `http://localhost:3000/id` — Bahasa Indonesia
- `http://localhost:3000/en` — English

## Alur data

Data tempat berasal dari spreadsheet, lalu dikonversi dan dimasukkan ke Supabase:

```text
data/ExploreTarakan_Template_Data_Tempat.xlsx
        │  npm run seed:convert
        ▼
supabase/seed.json
        │  npm run seed
        ▼
Supabase (tabel places)
```

1. **Isi spreadsheet.** Gunakan `data/ExploreTarakan_Template_Data_Tempat.xlsx`, sheet `Tempat`. Baris header berada di baris 4 dan data dimulai dari baris 6. Kolom yang tidak dipakai untuk seed (`sumber_data`, `terakhir_diverifikasi`, `status_kelengkapan`) diabaikan.
2. **Konversi ke JSON.** Jalankan:

   ```bash
   npm run seed:convert
   ```

   Perintah ini memvalidasi `slug`, `type`, dan koordinat, lalu menulis `supabase/seed.json`. Gunakan `npm run seed:convert -- --out path/ke/file.json` bila ingin output lain.
3. **Masukkan ke Supabase.** Jalankan:

   ```bash
   npm run seed
   ```

   Skrip memakai `SUPABASE_SERVICE_ROLE_KEY` dan melakukan upsert berdasarkan `slug`. Perintah ini juga memasukkan artikel jika `supabase/articles.seed.json` tersedia. Untuk hanya memasukkan artikel:

   ```bash
   npm run seed:articles
   ```

Hanya baris dengan `is_published = true` yang tampil di situs dan masuk sitemap. Jalankan skrip seed dari mesin lokal, bukan dari browser.

## Skrip npm

| Skrip | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan. |
| `npm run build` | Build produksi. |
| `npm run start` | Menjalankan hasil build produksi. |
| `npm run lint` | Menjalankan ESLint. |
| `npm run test` | Menjalankan unit test Vitest. |
| `npm run try:itinerary` | Menjalankan contoh generator itinerary lewat CLI (`scripts/try-itinerary.ts`). |
| `npm run seed:convert` | Mengonversi spreadsheet menjadi `supabase/seed.json`. |
| `npm run seed` | Upsert tempat (dan artikel bila ada) ke Supabase. |
| `npm run seed:articles` | Upsert hanya artikel dari `supabase/articles.seed.json`. |

## Struktur folder

```text
explore-tarakan/
├─ messages/                 # Terjemahan id.json dan en.json (kunci harus sama)
├─ public/
│  ├─ brand/                  # Logo dan segel raster draf
│  └─ mascot/                 # 9 pose WebP final + placeholder SVG cadangan
├─ scripts/
│  ├─ seed.mjs               # Seed Supabase
│  ├─ xlsx-to-seed.mjs       # Konversi spreadsheet
│  └─ try-itinerary.ts       # Uji cepat generator itinerary
├─ supabase/
│  ├─ schema.sql             # Tabel, RLS, trigger, GRANT
│  ├─ seed.json              # Data tempat
│  └─ articles.seed.json     # Data artikel
├─ data/                     # Template spreadsheet
└─ src/
   ├─ app/
   │  ├─ [locale]/           # Layout, beranda, not-found, OG image, halaman fitur
   │  ├─ sitemap.ts          # sitemap.xml
   │  ├─ robots.ts           # robots.txt
   │  └─ globals.css
   ├─ components/            # UI, layout, destinasi, kuliner, peta, itinerary, maskot
   ├─ content/               # Konten statis (info praktis)
   ├─ i18n/                  # Routing dan navigasi next-intl
   ├─ lib/                   # Data Supabase, itinerary, SEO, util
   ├─ types/                 # Tipe Place, Article, Itinerary
   └─ proxy.ts               # Middleware next-intl (redirect locale)
```

## SEO, aksesibilitas, dan performa

- `sitemap.xml` dibuat dari `src/app/sitemap.ts` dan memuat halaman statis serta URL tempat/artikel `is_published = true` untuk **setiap** locale. Basis URL diambil dari `NEXT_PUBLIC_SITE_URL`.
- `robots.txt` mengizinkan seluruh situs kecuali halaman hasil itinerary (`/id/itinerary/result` dan `/en/itinerary/result`). Halaman hasil juga diberi metadata `noindex`.
- Setiap halaman memiliki canonical dan hreflang `id`, `en`, serta `x-default` melalui helper `src/lib/site.ts`.
- Atribut `<html lang>` mengikuti locale aktif.
- Open Graph image default dibuat dengan `next/og` (`src/app/[locale]/opengraph-image.tsx`) memakai nama situs dan token warna PRD. Halaman detail memakai gambar sampul bila tersedia.
- Gambar memakai `next/image` dengan `sizes` yang sesuai; `priority` hanya untuk gambar di atas lipatan, sisanya lazy-load.
- Leaflet hanya dimuat dinamis di halaman peta dan peta mini.
- Fokus keyboard, skip link, label form, dan alt text sudah disediakan. Warna teks sekunder dinaikkan agar kontras minimal 4,5:1.

## Mengganti maskot dan logo

- **Maskot:** kesembilan pose saat ini aktif memakai aset WebP final 640×640 di `public/mascot/` melalui `MASCOT_MANIFEST` di `src/lib/mascot.ts`. File SVG placeholder tetap disimpan di folder yang sama sebagai cadangan, dan entri pose dapat diubah ke `"svg"` bila perlu. Untuk mengganti aset satu pose:
  1. Simpan file `<nama-pose>.webp` berukuran 640×640 px, latar transparan, tanpa bayangan lantai, di `public/mascot/`. Nama file harus sama dengan kode pose (mis. `beki-wave.webp`).
  2. Pastikan entri pose tersebut di `MASCOT_MANIFEST` bernilai `{ extension: "webp" }`.
  3. Jalankan `npm run test`. Tes memastikan semua pose memakai `"webp"`, setiap file `.webp` yang namanya cocok dengan pose terdaftar di manifest, file yang dideklarasikan ada, dan ukurannya dalam batas (WebP maksimal 100 KB, SVG cadangan maksimal 30 KB).
  Alt text ada di namespace `Mascot` pada kedua file `messages/*.json`. Jika menambah pose baru, tambahkan juga di `MASCOT_POSES`/`MASCOT_MANIFEST`, kedua file terjemahan, dan folder `public/mascot/`.
- **Logo dan favicon:** logo saat ini memakai simbol ExploreTarakan berupa draf raster. `src/components/layout/brand.tsx` menampilkan `/brand/logo-mark.webp` di navbar dan footer, `/tentang` menampilkan `/brand/logo-seal.webp`, sedangkan favicon dan ikon aplikasi memakai `src/app/favicon.ico`, `src/app/icon.png`, dan `src/app/apple-icon.png`. Ganti file-file tersebut dengan logo vektor final saat tersedia, lalu regenerasi ukuran favicon/ikon; pertahankan `aria-label` dari terjemahan `Nav.brand` dan alt logo di `About.sealAlt`.
- Jangan mengubah token warna/font di `src/app/globals.css` tanpa memperbarui panduan desain.

## Gambar tempat

- Jika `cover_image` kosong, `null`, atau menunjuk ke placeholder seed (`/places/placeholder-*.jpg`), komponen `PlaceImage` menampilkan fallback CSS/SVG bawaan dan **tidak** meminta file yang tidak ada.
- Data seed contoh sengaja memakai path `/places/placeholder-*.jpg` yang tidak disertakan di `public/`. Untuk data asli, isi `cover_image` dan `gallery` dengan file yang benar-benar ada:
  - Simpan file lokal di `public/places/` lalu isi `cover_image` dengan `/places/nama-file.jpg`, atau
  - Unggah ke Supabase Storage dan isi dengan URL publik. `next.config.ts` sudah mengizinkan host `*.supabase.co` dengan path `/storage/v1/object/public/**`.
- Gunakan foto asli atau berlisensi jelas. Jangan memakai foto internet tanpa izin (lihat PRD bagian 19).

## Daftar placeholder konten yang harus diisi

Cari penanda `[ISI: ...]` dan `[FILL IN: ...]`, lalu ganti dengan konten terverifikasi:

| Lokasi | Placeholder |
| --- | --- |
| `messages/id.json`, `messages/en.json` → `About` | `aboutBody`, `originBody`, tiga item `goals`, `feedbackDescription`, `feedbackCta`, `feedbackNote` |
| `src/content/practical-info.ts` | Intro, semua bagian (cara menuju Tarakan, transportasi lokal, kontak penting, tips), dan deskripsi/pesan penginapan |
| `supabase/seed.json` | Data contoh tempat; ganti dengan data asli dan atur `is_published` |
| `supabase/articles.seed.json` | Data contoh artikel; ganti dengan artikel asli |
| `public/places/` atau Supabase Storage | File gambar sampul dan galeri |
| `.env.local` / Vercel | `NEXT_PUBLIC_SITE_URL` dengan domain produksi dan `NEXT_PUBLIC_FEEDBACK_URL` dengan tautan formulir umpan balik |

Jangan mengarang fakta tentang Tarakan atau tempat mana pun. Setiap klaim (jam buka, harga, alamat, koordinat, kontak) harus diverifikasi dan dicantumkan sumbernya.

## Pengujian

```bash
npm run test      # unit test Vitest
npm run lint      # ESLint
npx tsc --noEmit  # pemeriksaan tipe
npm run build     # build produksi
```

Unit test mencakup:

- Perhitungan jarak haversine dan penjadwalan itinerary (termasuk jam buka dan determinisme `seed`).
- Parsing/serialisasi parameter URL itinerary.
- Katalog pose maskot.
- Kesamaan kunci `messages/id.json` dan `messages/en.json`, serta tidak adanya string kosong.

Untuk uji manual, periksa tampilan pada lebar 360 px dan 390 px. Lighthouse mobile dapat dijalankan dari Chrome DevTools pada beranda, `/destinasi`, dan `/itinerary`.

## Deploy ke Vercel

1. Push repositori ke GitHub/GitLab.
2. **Buat proyek Supabase terpisah untuk produksi.** Jangan memakai proyek pengembangan untuk data produksi.
3. Jalankan `supabase/schema.sql` (termasuk blok `GRANT`) di SQL Editor proyek produksi.
4. Isi data produksi. Jalankan seed dengan variabel lingkungan produksi dari mesin lokal, atau impor data lewat SQL Editor. Pastikan hanya data yang sudah diverifikasi yang `is_published = true`.
5. Impor repositori di [Vercel](https://vercel.com) sebagai proyek Next.js.
6. Tambahkan Environment Variables di Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (domain produksi, mis. `https://explore-tarakan.vercel.app`)
   - `NEXT_PUBLIC_FEEDBACK_URL` (tautan formulir umpan balik; boleh dikosongkan untuk menyembunyikan tombol)
   - `SUPABASE_SERVICE_ROLE_KEY` hanya jika Anda menjalankan seed otomatis di CI. Untuk aplikasi runtime, service role tidak diperlukan; simpan kunci ini di mesin lokal.
7. Deploy. Setelah domain final diketahui, perbarui `NEXT_PUBLIC_SITE_URL` lalu redeploy agar canonical, sitemap, dan Open Graph memakai URL yang benar.
8. Verifikasi `/sitemap.xml` dan `/robots.txt` di domain produksi.

## Atribusi

- Peta memakai tile OpenStreetMap dan menampilkan atribusi di dalam peta.
- Ikon UI memakai Lucide.
- Font dimuat melalui `next/font` (Poppins dan Inter).
- Foto dan aset akhir harus milik sendiri atau berlisensi jelas; cantumkan kredit sesuai ketentuan lisensi.
