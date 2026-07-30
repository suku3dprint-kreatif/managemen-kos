# Kost Biru MU 21 - Sistem Manajemen Kos

Aplikasi web manajemen kos untuk **Kost Biru MU 21** (Jl. Margo Utomo No.21, Jetis, Mulyoagung, Kec. Dau, Kabupaten Malang). Akses langsung tanpa login, untuk pemilik/admin kos.

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- TailwindCSS
- lucide-react (icons)
- React Context API + localStorage (data persistence, offline-capable)
- papaparse (CSV export), jsPDF + jspdf-autotable (PDF export)

## Fitur

1. **Dashboard** — metrik okupansi, pendapatan, tunggakan, tren pendapatan
2. **Penyewa** — CRUD penyewa dengan validasi, search/filter/sort
3. **Kamar** — 17 kamar (101 kamar pemilik), tier harga 1/3 bulan, edit per kamar & bulk per lantai
4. **Pembayaran** — pencatatan manual dengan status otomatis (Lunas/Terlambat/Belum)
5. **Chat** — pesan pribadi per penyewa & broadcast ke semua penyewa
6. **Laporan** — Ringkas, Detail, Analisis (tren 12 bulan) + export CSV & PDF
7. **Backup/Restore** — export/import seluruh data sebagai JSON

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm run start
```

## Deploy

Deploy langsung ke [Vercel](https://vercel.com) — hubungkan repo GitHub ini, auto-deploy setiap push.

Data disimpan di localStorage browser (tidak butuh database/backend). Gunakan fitur Backup secara berkala untuk mengunduh cadangan data.
