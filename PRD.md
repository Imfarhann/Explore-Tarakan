# PRD: ExploreTarakan

*Smart Tourism Platform untuk Kota Tarakan, versi 1.0 (MVP). Dokumen ini ditulis agar bisa langsung dipakai sebagai konteks untuk AI coding agent (OpenCode).*

## 1. Ringkasan

ExploreTarakan adalah website mobile-first yang membantu wisatawan lokal dan luar daerah mengenal Tarakan dan merencanakan perjalanan. Pembeda utamanya adalah **generator itinerary** yang memperhitungkan minat, durasi, budget, jarak, dan jam buka, serta **konten lokal** yang kuat (mangrove, kuliner kepiting, sejarah Perang Dunia II, pulau sekitar).

**Tujuan proyek**

- Mengenalkan Tarakan kepada wisatawan.
- Menjadi portofolio teknis yang kuat.
- Bermanfaat nyata bagi pengguna (bukan sekadar demo).

**Bukan tujuan (non-goals) untuk MVP**

- Monetisasi, pemesanan hotel/tiket, pembayaran.
- Akun pengguna, review, dan komentar.
- Direktori penginapan dan transportasi lengkap (data cepat basi).
- Aplikasi native.

## 2. Pengguna Target

| Persona | Kebutuhan | Perilaku |
| --- | --- | --- |
| Wisatawan luar daerah (domestik) | Tahu apa yang layak dikunjungi, rencana 1-3 hari | Pakai HP, cari lewat Google/TikTok |
| Wisatawan asing / ekspatriat | Informasi dalam bahasa Inggris | Pakai peta, butuh info akses |
| Warga lokal / mahasiswa | Ide tempat akhir pekan, kuliner baru | Cepat, hemat, berkelompok |
| Pengunjung bisnis/dinas singkat | Rencana setengah hari | Waktu terbatas |

## 3. Masalah yang Diselesaikan

1. Informasi wisata Tarakan tersebar (Google Maps, Instagram, TikTok, situs pemerintah) dan tidak terstruktur.
2. Wisatawan sulit menyusun rencana perjalanan yang realistis (jarak, jam buka, waktu tempuh).
3. Konten sejarah dan budaya lokal kurang terangkat.

## 4. Fitur MVP

### F1. Beranda

- Hero dengan pencarian cepat dan CTA "Buat Itinerary".
- Section: Destinasi Unggulan, Kuliner Wajib Coba, Sejarah & Budaya.
- **Kriteria penerimaan:** halaman termuat < 3 detik di koneksi 4G; tampil baik di layar 360px.

### F2. Daftar & Detail Destinasi

- Daftar dengan filter kategori (alam, sejarah, kuliner, belanja, religi, pulau) dan pencarian teks.
- Halaman detail: judul, galeri foto, deskripsi, jam buka, harga tiket, estimasi durasi kunjungan, fasilitas, cara menuju lokasi, tips, lokasi di peta, tempat terdekat.
- **Kriteria penerimaan:** setiap destinasi punya slug unik (`/destinasi/[slug]`); data tampil dalam ID dan EN.

### F3. Peta Interaktif

- Peta (Leaflet + OpenStreetMap) menampilkan seluruh titik dengan marker per kategori.
- Klik marker membuka kartu ringkas dengan tombol ke halaman detail.
- Filter kategori memengaruhi marker.
- **Kriteria penerimaan:** tanpa API berbayar; marker tidak menumpuk (clustering); tombol "Buka di Google Maps" untuk navigasi.

### F4. Kuliner & Rekomendasi Tempat Makan

- Daftar tempat makan dengan kategori (seafood, kepiting, kopi, jajanan, sarapan), kisaran harga, jam buka, menu andalan.
- Dapat difilter berdasarkan kisaran harga dan jenis.

### F5. Generator Itinerary (fitur unggulan)

**Input:** jumlah hari (1-3), minat (multi-pilih), budget per hari (hemat / sedang / bebas), moda transportasi (motor / mobil / ojek-taksi online), jam mulai, jumlah orang (opsional), dan tanggal mulai (opsional, default hari ini menurut zona waktu WITA; hari ke-N = tanggal mulai + N-1 hari, dipakai untuk memilih jam buka per hari).

**Output:** rencana per hari berisi urutan tempat dengan jam kedatangan, durasi, estimasi jarak/waktu tempuh antar titik, dan 1 pilihan makan siang/malam per hari.

**Logika (rule-based, tanpa AI untuk MVP):**

1. Filter tempat berdasarkan minat dan budget.
2. Beri skor: kecocokan minat (bobot tinggi), popularitas (`popularity` 1-5), dan kedekatan geografis.
3. Kelompokkan per hari menggunakan jarak (haversine) agar rute tidak bolak-balik.
4. Urutkan dalam hari dengan nearest neighbor sederhana, mulai dari titik terdekat ke penginapan/pusat kota.
5. Susun jadwal: mulai dari jam mulai, tambah durasi kunjungan + waktu tempuh; lewati tempat yang tutup pada jam itu.
6. Sisipkan slot makan siang (11:30-13:30) dan makan malam (18:00-20:00) dari kategori kuliner terdekat.
7. Maksimal 4-5 aktivitas per hari.

**Kriteria penerimaan:** hasil dapat dibagikan lewat URL (parameter di query string); tersedia tombol "Acak ulang" dan "Cetak/Simpan PDF"; tidak ada tempat yang dijadwalkan di luar jam buka.

### F6. Sejarah & Budaya

- Halaman artikel pendek: sejarah Tarakan, peninggalan Perang Dunia II, budaya suku Tidung, kuliner khas, dan cerita mangrove.
- Terhubung ke destinasi terkait.

### F7. Informasi Praktis

- Cara menuju Tarakan (bandara, pelabuhan), transportasi lokal umum, kontak penting, tips (cuaca, waktu terbaik berkunjung).
- Daftar penginapan **versi ringan** (nama, area, kisaran harga, tautan Google Maps), tanpa fitur booking.

### F8. Dwibahasa (ID/EN)

- Seluruh antarmuka dan konten destinasi tersedia dalam Indonesia dan Inggris, dengan switcher bahasa.

### F9. Maskot & Identitas Visual

Maskot utama **Beki, bekantan** (monyet hidung panjang khas mangrove Kalimantan), ditemani **Kiti, kepiting kecil** yang hanya muncul di bagian kuliner. Keduanya membuat situs mudah diingat dan menjadi pemandu, bukan sekadar hiasan.

**Karakter**

| Karakter | Peran | Kepribadian | Muncul di |
| --- | --- | --- | --- |
| Beki (bekantan) | Pemandu utama seluruh situs | Ramah, penasaran, suka bercerita sejarah dan alam | Seluruh situs |
| Kiti (kepiting) | Pendamping kecil khusus kuliner | Lucu, rakus, selalu lapar | `/kuliner`, slot makan di itinerary |

Nama "Beki" dan "Kiti" bersifat sementara dan boleh diganti.

**Gaya visual (diputuskan):** 3D stylized (kartun 3D yang ramah), dipilih dari beberapa gambar referensi buatan generator AI. Beki memakai topi safari, rompi safari, dan kamera di dada; Kiti memakai topi koki putih dan kain kuning berlambang sendok-garpu. Detail, daftar pose beserta statusnya, dan masalah yang harus diperbaiki (teks pada pakaian, model topi, bayangan lantai, landmark, warna logo) ada di dokumen *Brief Visual: Maskot Beki & Kiti*.

**Daftar pose (aset WebP gaya 3D; placeholder SVG dipakai sementara)**

| Kode | Karakter | Pose | Dipakai di |
| --- | --- | --- | --- |
| beki-wave | Beki | Melambai | Hero beranda |
| beki-point | Beki | Menunjuk | Peta, hasil itinerary |
| beki-camera | Beki | Membawa kamera | Detail destinasi, galeri |
| beki-book | Beki | Memegang buku | Sejarah & budaya |
| beki-think | Beki | Berpikir | Loading, form itinerary |
| beki-lost | Beki | Bingung | Halaman 404, hasil kosong |
| kiti-eat | Kiti | Membawa piring makanan atau tutup saji | Header kuliner |
| kiti-happy | Kiti | Melompat senang | Slot makan di itinerary |

**Penempatan & perilaku**

- Beki tampil di hero beranda dan memberi speech bubble pendek di hasil itinerary (contoh: "Hari pertama kita ke mangrove dulu, ya!").
- Kiti hanya muncul di halaman kuliner dan slot makan itinerary, maksimal 1 kemunculan per layar agar tidak mengganggu.
- Tips lokal singkat (misalnya waktu terbaik ke mangrove) boleh dibawakan Beki, maksimal 1 per halaman.
- Logo dan favicon memakai kepala Beki; palet warna mengikuti warna hutan mangrove (hijau tua, hijau muda) dan aksen oranye kepiting.
- Halaman `/tentang` menceritakan asal-usul Beki dan Kiti singkat (2-3 paragraf, ID/EN).

**Persyaratan teknis**

- Aset final berformat **WebP transparan** 640×640 px bergaya 3D stylized (anggaran awal sekitar 100 KB per file, angka tebakan awal), disimpan di `public/mascot/`. Placeholder SVG (< 30 KB) dipakai sementara; kode memakai manifest per pose sehingga pose diganti satu per satu.
- Komponen `<Mascot pose="beki-wave" size="md" />` yang bisa dipakai ulang, dengan `alt` text yang sesuai bahasa aktif.
- Animasi hanya CSS ringan (mengambang pelan, berkedip) dan **dimatikan** bila pengguna memilih `prefers-reduced-motion`.
- Teks speech bubble masuk file terjemahan (`messages/id.json`, `messages/en.json`).
- Maskot tidak boleh menutupi konten utama atau tombol di layar 360px.

**Kriteria penerimaan:** 9 pose tersedia (termasuk `beki-chat` yang belum dipasang) dan konsisten secara gaya; tidak ada huruf pada pakaian atau topi; latar transparan tanpa bayangan lantai; maskot muncul di semua tempat yang tercantum; skor Lighthouse tetap >= 90; hasil gambar orisinal (digambar sendiri, oleh teman desainer, atau hasil AI yang sudah dirapikan dan dicek syarat layanannya), tanpa meniru karakter berhak cipta.

**Catatan untuk OpenCode:** aset final adalah WebP 640×640 transparan, bukan SVG. Kode memakai manifest per pose (`src/lib/mascot.ts`) yang bawaannya `svg`, sehingga pose bisa diganti satu per satu dengan menaruh file `.webp` lalu mengubah manifest. Komponen `<Mascot />` memakai `next/image`, dan `priority` hanya untuk maskot hero. Aset gambar tetap diganti manual oleh pemilik proyek; jangan minta OpenCode menggambar karakternya.

## 5. Model Data (Supabase / PostgreSQL)

**places**

- id (uuid), slug (unique), type (`attraction` | `food` | `lodging`), category, name\_id, name\_en, summary\_id, summary\_en, description\_id, description\_en
- lat, lng, address, price\_min, price\_max, price\_level (1-3)
- opening\_hours (jsonb: kunci mon..sun; \["HH:MM","HH:MM"\] = buka, null = tutup, kunci tidak ada = belum diketahui), visit\_duration\_min (menit)
- popularity (1-5), tags (text\[\]), tips\_id, tips\_en
- cover\_image, gallery (text\[\]), maps\_url, is\_published, updated\_at

**articles** (sejarah & budaya)

- id, slug, title\_id, title\_en, body\_id, body\_en (markdown), cover\_image, related\_place\_ids (uuid\[\]), is\_published (boolean, default false), updated\_at (timestamptz, otomatis lewat trigger seperti places)

**itineraries** (opsional untuk berbagi, tanpa login)

- id (short code), params (jsonb), result (jsonb), created\_at

## 6. Struktur Halaman (Routes)

- `/` Beranda
- `/destinasi` dan `/destinasi/[slug]`
- `/kuliner` dan `/kuliner/[slug]`
- `/peta`
- `/itinerary` (form) dan `/itinerary/result?...` (hasil dihitung ulang dari parameter URL, jadi bisa dibagikan tanpa database)
- `/sejarah-budaya` dan `/sejarah-budaya/[slug]`
- `/info-praktis`
- `/tentang` (cerita proyek, asal-usul maskot Beki dan Kiti, kontak/umpan balik)
- Prefiks bahasa: `/id/...` dan `/en/...`

## 7. Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS (+ shadcn/ui)
- **Database:** Supabase (PostgreSQL); untuk awal boleh juga file JSON/seed yang nanti dimigrasikan
- **Peta:** Leaflet + react-leaflet + OpenStreetMap
- **i18n:** next-intl
- **Deploy:** Vercel
- **Gambar:** Next/Image; simpan di Supabase Storage atau folder `public/`

## 8. Persyaratan Non-Fungsional

- Mobile-first, responsif mulai lebar 360px.
- Skor Lighthouse Performance dan Accessibility >= 90.
- SEO dasar: metadata per halaman, sitemap, Open Graph image, `lang` yang benar.
- Aksesibilitas: alt text pada gambar, kontras warna memadai, navigasi keyboard.
- Tanpa data pribadi pengguna pada MVP (privasi sederhana).
- Kode rapi, ada README, dan skrip seed data.

## 9. Rencana Konten (Data Awal)

Target minimal sebelum peluncuran:

- 15-20 destinasi (alam, sejarah, pulau, religi).
- 15 tempat makan (termasuk kepiting, seafood, kopi, jajanan).
- 5 artikel sejarah dan budaya.
- 5-8 penginapan versi ringan.

Prinsip: verifikasi jam buka dan harga tiket secara langsung/online, foto asli lebih baik daripada foto internet (hindari pelanggaran hak cipta), cantumkan tanggal terakhir diperbarui.

## 10. Metrik Keberhasilan

- 20+ penguji menyelesaikan pembuatan itinerary tanpa bantuan.
- Rata-rata skor kepuasan penguji >= 4/5.
- Waktu rata-rata membuat itinerary < 2 menit.
- Situs terindeks di Google dan dapat diakses publik.

## 11. Risiko & Mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Data jam buka/harga cepat basi | Tampilkan "terakhir diperbarui"; fokus pada tempat yang stabil |
| Konten kurang lengkap | Mulai dari 15 destinasi berkualitas, bukan 100 yang tipis |
| Itinerary terasa tidak realistis | Uji manual dengan 5 skenario, sesuaikan estimasi waktu tempuh |
| Scope membengkak | Pegang daftar non-goals; fitur baru masuk v1.1 |

## 12. Roadmap

- **Minggu 1:** setup proyek, desain UI dasar, skema database, seed 10 tempat.
- **Minggu 2:** daftar & detail destinasi, kuliner, peta.
- **Minggu 3:** generator itinerary + halaman hasil yang bisa dibagikan.
- **Minggu 4:** sejarah & budaya, info praktis, i18n, polish, SEO.
- **Minggu 5:** uji coba dengan pengguna, perbaikan, deploy, studi kasus portofolio.

**Pasca-MVP (v1.1+):** saran itinerary berbasis AI/LLM, info cuaca, mode offline (PWA), kontribusi komunitas dengan moderasi, direktori transportasi.

## 13. Panduan untuk OpenCode

**Aturan umum**

- Gunakan TypeScript, App Router, dan komponen kecil yang dapat dipakai ulang.
- Pisahkan logika itinerary ke modul murni (`lib/itinerary/`) agar mudah diuji unit.
- Semua teks UI lewat file terjemahan (`messages/id.json`, `messages/en.json`), jangan hardcode.
- Jangan menambah fitur di luar PRD tanpa konfirmasi.
- Fungsi murni di `lib/itinerary/` tidak boleh mengimpor Supabase, React, atau Next.js, dan tidak boleh memuat teks tampilan.

**Urutan pengerjaan yang disarankan (satu prompt per tahap)**

1. Inisialisasi Next.js + Tailwind + shadcn/ui + next-intl, buat layout, navbar, footer.
2. Buat skema database dan file seed berisi 10 tempat contoh.
3. Bangun halaman daftar dan detail destinasi.
4. Bangun peta Leaflet dengan clustering dan filter kategori.
5. Bangun halaman kuliner dengan filter harga dan jenis.
6. Implementasi `lib/itinerary/` (haversine, skoring, pengelompokan hari, penjadwalan) beserta unit test.
7. Bangun form dan halaman hasil itinerary yang bisa dibagikan lewat URL.
8. Tambahkan artikel sejarah & budaya dan info praktis.
9. Terjemahan EN, SEO, optimasi performa, dan README.
10. Maskot (F9): buat komponen `<Mascot />` dengan placeholder SVG, pasang di hero, hasil itinerary, header kuliner, halaman 404, dan `/tentang`; aset final diganti manual oleh pemilik proyek.

**Contoh prompt tahap awal**

> Baca PRD.md. Kerjakan tahap 1 saja: inisialisasi proyek Next.js (App Router, TypeScript), Tailwind, shadcn/ui, dan next-intl dengan locale `id` dan `en`. Buat layout dengan navbar dan footer yang responsif mulai 360px. Jangan mengerjakan fitur lain. Setelah selesai, jelaskan struktur folder dan cara menjalankannya.

**Definition of Done per tahap:** berjalan tanpa error (`npm run dev` dan `npm run build`), lolos lint, tampil benar di lebar 360px dan desktop, dan perubahan dijelaskan singkat.

## 14. Struktur Folder & Setup

Pakai struktur berikut agar OpenCode konsisten:

```text
explore-tarakan/
  PRD.md
  README.md
  .env.local            (tidak di-commit)
  messages/
    id.json
    en.json
  public/
    mascot/             (WebP 3D Beki & Kiti; placeholder SVG sementara)
    places/             (foto lokal jika tidak di Supabase Storage)
  supabase/
    schema.sql          (tabel + RLS)
    seed.json           (data awal tempat & artikel)
  src/
    app/[locale]/       (halaman sesuai bagian 6)
    components/         (ui/, map/, itinerary/, mascot/)
    lib/
      itinerary/        (haversine.ts, score.ts, schedule.ts, index.ts, *.test.ts)
      supabase.ts
      i18n.ts
    types/              (place.ts, itinerary.ts)
```

**Variabel lingkungan (`.env.local`)**

| Variabel | Fungsi | Catatan |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase | Aman untuk publik |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Kunci anon (baca data) | Aman untuk publik, dibatasi RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | Kunci admin untuk seed/menulis | **Rahasia**, hanya di server, jangan pernah di-commit |
| `NEXT_PUBLIC_SITE_URL` | URL situs untuk SEO dan tautan bagikan | Contoh: `https://exploretarakan.vercel.app` |

**Keamanan data (Row Level Security):** tabel `places` dan `articles` dapat dibaca publik hanya jika `is_published = true`; penulisan hanya lewat service role atau dashboard Supabase. Tabel `itineraries` boleh insert dan baca publik tanpa login, tetapi tanpa data pribadi.

**Izin tabel (GRANT), wajib untuk proyek Supabase baru:** sejak 30 Mei 2026 tabel baru di schema `public` tidak otomatis terbuka untuk Data API, sehingga tanpa `GRANT` muncul error `permission denied for table` (kode 42501). `supabase/schema.sql` harus memuat izin minimal berikut di akhirnya, dan jangan memakai `GRANT ALL`:

```sql
grant usage on schema public to anon, authenticated, service_role;
grant select on table public.places to anon, authenticated;
grant select on table public.articles to anon, authenticated;
grant select, insert on table public.itineraries to anon, authenticated;
grant select, insert, update, delete on table public.places to service_role;
grant select, insert, update, delete on table public.articles to service_role;
grant select, insert, update, delete on table public.itineraries to service_role;
```

Gunakan kunci `publishable` untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY` dan kunci `secret` untuk `SUPABASE_SERVICE_ROLE_KEY`; keduanya jangan tertukar, dan kunci secret jangan pernah dibagikan.

**Skrip yang harus ada di `package.json`:** `dev`, `build`, `lint`, `test`, dan `seed` (memasukkan `supabase/seed.json` ke database).

**Skrip tambahan:** `seed:convert` (mengubah spreadsheet di `data/` menjadi `supabase/seed.json`) dan `try:itinerary` (mencetak hasil itinerary dari data asli untuk uji manual).

## 15. Spesifikasi Detail Generator Itinerary

Bagian ini menjadi acuan implementasi `lib/itinerary/`. Semua angka berikut adalah **nilai awal yang disimpan di satu file konfigurasi** (`config.ts`) agar mudah diubah setelah diuji di lapangan.

**Tipe data utama**

```ts
type Interest = "alam" | "sejarah" | "kuliner" | "belanja" | "religi" | "pulau";
type BudgetTier = "hemat" | "sedang" | "bebas";
type Transport = "motor" | "mobil" | "online";

interface ItineraryInput {
  days: 1 | 2 | 3;
  interests: Interest[];
  budget: BudgetTier;
  transport: Transport;
  startTime: string;      // "08:00"
  people?: number;        // opsional, default 1
  startDate?: string;     // YYYY-MM-DD, default hari ini (WITA)
  seed?: number;          // untuk "Acak ulang"
}

interface ItineraryStop {
  placeId: string;
  arrive: string;         // "09:15"
  leave: string;          // "10:45"
  hoursVerified: boolean;   // false = jam buka belum terverifikasi
  travelFromPrevMin: number;
  distanceFromPrevKm: number;
  kind: "attraction" | "meal";
}

interface ItineraryDay { day: number; date: string; stops: ItineraryStop[]; totalKm: number; }

interface ItineraryWarning {
  code: "NO_MATCH" | "NOT_ENOUGH_CANDIDATES" | "DAY_UNDERFILLED" | "HOURS_UNVERIFIED" | "ISLAND_FULL_DAY";
  params?: Record<string, string | number>;   // contoh: { day: 2, count: 1 }
}

interface ItineraryResult {
  status: "ok" | "partial" | "no_match";
  days: ItineraryDay[];
  warnings: ItineraryWarning[];   // kode saja, UI yang menerjemahkan
}
```

**Asumsi perhitungan (konfigurasi awal, perlu divalidasi lokal)**

| Parameter | Nilai awal |
| --- | --- |
| Jarak | haversine × 1,3 (faktor jalan berkelok) |
| Kecepatan rata-rata motor | 30 km/jam |
| Kecepatan rata-rata mobil / taksi online | 25 km/jam |
| Maksimal aktivitas per hari | 4 tempat wisata + 2 makan |
| Jam makan siang | 11:30-13:30 |
| Jam makan malam | 18:00-20:00 |
| Batas selesai harian | 21:00 |
| Anggaran per orang per hari: hemat | sampai Rp100.000 (tiket + makan) |
| Anggaran per orang per hari: sedang | sampai Rp300.000 |
| Anggaran per orang per hari: bebas | tanpa batas |

**Rumus skor tempat**

```latex
skor = 0.5 \cdot kecocokanMinat + 0.3 \cdot (popularity / 5) + 0.2 \cdot kedekatan
```

- `kecocokanMinat` = jumlah tag tempat yang cocok dengan minat pengguna dibagi jumlah minat (0 sampai 1).
- `kedekatan` = 1 dikurangi jarak ke pusat kota ternormalisasi (0 sampai 1).
- Tempat dengan skor 0 pada minat dibuang dari kandidat.

**Langkah algoritma**

1. Ambil semua tempat `type = attraction` yang `is_published`, lalu filter berdasarkan budget dan minat.
2. Hitung skor, urutkan menurun, ambil sebanyak `days × 4` kandidat teratas.
3. Kelompokkan kandidat ke tiap hari dengan pengelompokan sederhana berbasis jarak (misalnya k-means ringan atau sapuan berdasarkan koordinat) supaya satu hari berisi tempat yang berdekatan.
4. Urutkan tempat dalam satu hari dengan nearest neighbor mulai dari titik terdekat ke pusat kota.
5. Jadwalkan mulai `startTime`: kedatangan = waktu selesai tempat sebelumnya + waktu tempuh; durasi = `visit_duration_min`.
6. Jika kedatangan jatuh di luar jam buka, geser ke slot lain atau tukar urutan; bila tetap tidak bisa, buang tempat itu dan ambil kandidat berikutnya.
7. Sisipkan 1 tempat makan siang dan 1 makan malam dari `type = food` terdekat dengan titik sebelumnya dan sesuai budget.
8. Hasil dibuat deterministik: input sama dan `seed` sama menghasilkan output sama. "Acak ulang" memakai seed baru.

**Aturan khusus**

- Tempat bertag `pulau` dianggap aktivitas satu hari penuh (butuh perjalanan laut), tidak digabung dengan tempat lain pada hari yang sama, dan tanpa slot makan (peringatan ISLAND\_FULL\_DAY).
- Tempat tanpa jam buka (`opening_hours` kosong atau tidak ada) dianggap buka sepanjang hari, tetapi ditandai hoursVerified = false; UI menampilkan "jam buka belum terverifikasi".
- Makna isi `opening_hours` per hari: `["08:00","17:00"]` = buka pada jam itu; `null` = tutup; kunci hari tidak ada di objek = belum diketahui (buka sepanjang hari, `hoursVerified = false`). Ini sama dengan aturan di spreadsheet: sel jam dikosongkan = belum diketahui, `tutup` = `null`.
- Biaya dihitung `price_max` × jumlah orang; batas anggaran per orang per hari dikalikan jumlah orang.
- Nilai bawaan bila data kosong: durasi kunjungan 90 menit, makan 60 menit, hari pulau 480 menit. Perjalanan ke tempat pertama dihitung dari pusat kota.
- Hari ke-N memakai `startDate` + (N-1) hari untuk memilih kunci hari (`mon` sampai `sun`).
- Fungsi di `lib/itinerary/` tidak boleh berisi teks tampilan. Peringatan dikembalikan sebagai kode dan parameter, dan UI menerjemahkannya lewat `messages/*.json`.

**Kasus tepi yang wajib ditangani**

- Tidak ada tempat yang cocok: tampilkan pesan ramah, Beki pose `beki-lost`, dan tawarkan melonggarkan filter.
- Tempat kurang dari yang dibutuhkan untuk jumlah hari yang dipilih: buat hari dengan lebih sedikit aktivitas, jangan duplikasi tempat.
- Input tidak valid atau parameter URL rusak: kembali ke form dengan nilai default.

**Parameter URL untuk berbagi:** `/itinerary/result?d=2&i=alam,sejarah&b=sedang&m=motor&s=08:00&p=2&date=2026-12-05&seed=42`. Hasil dihitung ulang dari parameter ini, jadi tabel `itineraries` hanya opsional untuk membuat kode pendek.

## 16. Contoh Data Seed

Contoh satu baris data di `supabase/seed.json`. **Seluruh nilai di bawah hanyalah placeholder**; ganti dengan data asli yang sudah diverifikasi (koordinat, jam buka, harga tiket) sebelum peluncuran.

```json
{
  "slug": "contoh-hutan-mangrove",
  "type": "attraction",
  "category": "alam",
  "name_id": "Contoh Kawasan Mangrove",
  "name_en": "Sample Mangrove Area",
  "summary_id": "Ringkasan satu kalimat.",
  "summary_en": "One-sentence summary.",
  "description_id": "Deskripsi lengkap...",
  "description_en": "Full description...",
  "lat": 0.0,
  "lng": 0.0,
  "address": "ISI ALAMAT",
  "price_min": 0,
  "price_max": 0,
  "price_level": 1,
  "opening_hours": {
    "mon": ["08:00", "17:00"],
    "tue": ["08:00", "17:00"],
    "sun": null
  },
  "visit_duration_min": 90,
  "popularity": 4,
  "tags": ["alam", "foto", "keluarga"],
  "tips_id": "Datang pagi hari.",
  "tips_en": "Go in the morning.",
  "cover_image": "/places/contoh.jpg",
  "gallery": [],
  "maps_url": "",
  "is_published": false
}
```

Catatan: `opening_hours` bernilai `null` untuk hari tutup, dan `is_published` tetap `false` sampai datanya terverifikasi.

## 17. Panduan Desain

Nilai awal agar tampilan konsisten; boleh disesuaikan setelah aset maskot final jadi.

| Elemen | Nilai |
| --- | --- |
| Hijau mangrove (utama) | `#1F5E3B` |
| Hijau muda (aksen) | `#7BB661` |
| Oranye kepiting (CTA, Kiti) | `#F28C28` |
| Krem (latar) | `#FFF8EC` |
| Tinta (teks) | `#1B2A22` |
| Font judul | Poppins (via `next/font`) |
| Font isi | Inter (via `next/font`) |
| Sudut kartu | `rounded-2xl` |
| Gaya | Hangat, ramah, banyak foto besar, ruang kosong lega |

Aturan: kontras teks terhadap latar minimal rasio 4,5:1; tombol minimal 44 px tingginya di layar sentuh; dukung mode terang (mode gelap opsional untuk v1.1).

## 18. Pengujian

- **Unit test (Vitest)** untuk `lib/itinerary/`: haversine akurat pada jarak yang diketahui; tidak ada tempat dijadwalkan di luar jam buka; hasil deterministik untuk `seed` yang sama; tidak ada duplikasi tempat dalam satu itinerary; kasus tepi pada bagian 15 tertangani.
- **Uji manual mobile:** tampilan di lebar 360 px dan 390 px pada Chrome DevTools, serta minimal 1 HP asli.
- **Uji pengguna:** 5 skenario itinerary (1 hari alam, 2 hari sejarah dan kuliner, 3 hari campuran, budget hemat, ke pulau) diperiksa manual apakah rute dan waktunya masuk akal.
- **Audit:** Lighthouse (Performance, Accessibility, SEO >= 90) dijalankan sebelum rilis.
- `npm run build` dan `npm run lint` harus lulus sebelum setiap penggabungan ke cabang utama.

## 19. Hak Cipta & Atribusi

- Peta wajib menampilkan atribusi **© OpenStreetMap contributors**.
- Tile publik OpenStreetMap cukup untuk trafik ringan (portofolio dan uji coba); bila trafik membesar, pindah ke penyedia tile lain.
- Foto: pakai foto sendiri atau berlisensi bebas, cantumkan kredit; jangan mengambil foto dari Google, Instagram, atau TikTok tanpa izin.
- Konten artikel sejarah ditulis dengan kata-kata sendiri dan mencantumkan sumber.
- Maskot Beki dan Kiti harus orisinal (jangan meniru karakter berhak cipta). Bila memakai generator gambar AI, baca syarat layanannya, simpan prompt dan riwayat pembuatan, dan pastikan hasilnya tidak mirip karakter lain.
- Jangan memakai logo atau merek tempat usaha selain untuk menyebut nama, dan minta izin bila memuat foto menu atau interior secara menonjol.

## 20. Checklist Persiapan Pemilik Proyek

Hal-hal berikut harus disiapkan manusia, bukan OpenCode:

- [ ] Akun GitHub dan repositori `explore-tarakan`.
- [ ] Akun Supabase dan proyek baru (catat URL, anon key, service role key).
- [ ] Akun Vercel yang terhubung ke GitHub.
- [ ] OpenCode terpasang dan terhubung ke penyedia model (kunci API sendiri).
- [ ] Salin PRD ini ke `PRD.md` di akar repositori.
- [ ] Daftar 15-20 destinasi dan 15 tempat makan beserta alamat dan koordinat.
- [ ] Jam buka dan harga tiket diverifikasi (telepon, kunjungan, atau sumber resmi) dengan tanggal pembaruan.
- [ ] Foto asli minimal 1 per destinasi (sebaiknya 3).
- [ ] 5 artikel sejarah dan budaya beserta sumbernya.
- [ ] Aset maskot Beki dan Kiti (9 pose WebP gaya 3D, lihat Brief Visual) atau rencana pembuatannya.
- [ ] Keputusan nama final maskot dan nama domain (opsional).
- [ ] Terjemahan bahasa Inggris (bisa dibantu AI, lalu dicek manual).
- [ ] 5-10 orang penguji untuk uji coba itinerary.

## 21. Pertanyaan Terbuka

- Nama final maskot: tetap Beki dan Kiti, atau diganti?
- Apakah jam buka dan harga ditampilkan dengan tanggal "terakhir diperbarui" per tempat, atau satu tanggal untuk seluruh situs?
- Apakah v1.0 perlu domain sendiri, atau cukup subdomain Vercel?
- Siapa yang membuat aset maskot: kamu sendiri, teman desainer, atau hasil AI yang digambar ulang?
