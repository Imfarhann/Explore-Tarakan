# ExploreTarakan

Panduan wisata mobile-first untuk Kota Tarakan, Kalimantan Utara. Proyek ini dibangun bertahap mengikuti `PRD.md`; tahap 1 berfokus pada fondasi aplikasi, sedangkan tahap 2 menyiapkan skema database dan data seed.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- shadcn/ui (Base UI, preset Nova)
- next-intl dengan locale `id` (default) dan `en`
- Supabase (PostgreSQL) dengan Row Level Security
- Font: Poppins (judul) dan Inter (isi) melalui `next/font`

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Rute akan otomatis diarahkan ke locale default:

- `http://localhost:3000/id` — Bahasa Indonesia
- `http://localhost:3000/en` — English

Perintah lain:

```bash
npm run build     # build produksi
npm run start     # jalankan hasil build
npm run lint      # ESLint
npm run seed      # masukkan supabase/seed.json ke database
npx tsc --noEmit  # cek tipe
```

## Struktur folder

```text
explore-tarakan/
  messages/
    id.json                     # terjemahan Bahasa Indonesia
    en.json                     # terjemahan Bahasa Inggris
  public/                       # aset statis
  supabase/
    schema.sql                  # tabel places, articles, itineraries + RLS
    seed.json                   # 10 tempat contoh (placeholder)
  scripts/
    seed.mjs                    # skrip npm run seed
  src/
    app/
      globals.css               # token Tailwind + palet mangrove/kepiting
      [locale]/
        layout.tsx              # root layout: font, provider i18n, navbar, footer
        page.tsx                # beranda sementara (tahap 1)
        destinasi/page.tsx      # placeholder tahap berikutnya
        kuliner/page.tsx
        peta/page.tsx
        itinerary/page.tsx
        sejarah-budaya/page.tsx
        info-praktis/page.tsx
        tentang/page.tsx
    components/
      layout/
        navbar.tsx              # navbar responsif + menu mobile (Sheet)
        footer.tsx              # footer responsif
        brand.tsx               # logo/wordmark
        locale-switcher.tsx     # pengalih bahasa ID/EN
        nav-links.ts            # konfigurasi tautan navigasi
        coming-soon.tsx         # tampilan placeholder halaman
        button-classes.ts       # gaya tombol CTA
      ui/                       # komponen shadcn/ui
    i18n/
      routing.ts                # daftar locale dan prefiks /id, /en
      navigation.ts             # Link/useRouter yang sadar locale
      request.ts                # pemuatan pesan terjemahan
    lib/
      supabase.ts               # klien Supabase browser/server
      utils.ts                  # helper cn()
    types/
      place.ts                  # tipe Place dan opening hours
      itinerary.ts              # tipe input, stop, dan hasil itinerary
    proxy.ts                    # proxy next-intl (pengganti middleware di Next 16)
  components.json               # konfigurasi shadcn/ui
  next.config.ts                # plugin next-intl + konfigurasi Next
```

## Catatan tahap 1

- Navbar dan footer responsif mulai lebar 360px. Menu lengkap tersedia lewat tombol menu di layar kecil.
- Semua teks antarmuka berasal dari `messages/id.json` dan `messages/en.json`.
- Halaman selain beranda masih berupa placeholder; fitur destinasi, peta, kuliner, dan itinerary dikerjakan pada tahap berikutnya.
- Palet mengikuti PRD: hijau mangrove `#1F5E3B`, hijau muda `#7BB661`, oranye kepiting `#F28C28`, krem `#FFF8EC`, dan tinta `#1B2A22`.
- UI destinasi, peta Leaflet, dan maskot belum dikerjakan pada tahap ini.

## Catatan tahap 2

- `supabase/schema.sql` membuat tabel `places`, `articles`, dan `itineraries` beserta Row Level Security.
- Publik hanya bisa membaca `places` dan `articles` yang `is_published = true`; penulisan lewat service role atau dashboard Supabase.
- `itineraries` boleh dibaca dan ditambah publik tanpa login, tanpa data pribadi.
- `supabase/seed.json` berisi 10 tempat contoh dengan koordinat, alamat, jam buka, dan harga placeholder. Semua `is_published = false`.
- Salin `.env.example` menjadi `.env.local`, isi kredensial Supabase, lalu jalankan `npm run seed`.
