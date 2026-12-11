# jotoast-web

Frontend aplikasi Jotoast AI Studio (Tim A26-CS037), dibuat dengan React dan Vite.
Pemilik UMKM Jo Toast mengunggah video mentah, mengisi formulir, lalu menerima
konsep editing, naskah, caption, dan video vertikal 9:16 yang siap diposting.

Repo ini bagian dari sistem yang lebih besar. Gambaran lengkap dan cara
menjalankan semua layanan ada di repo `jotoast-docs`.

## Fitur

- Login pemilik (token dari `jotoast-api`).
- **Buat Video**: unggah video mentah dan isi formulir konten.
- **Riwayat**: daftar konten beserta statusnya (menunggu, memproses, berhasil, gagal).
- Halaman hasil: putar video, lihat naskah dan caption, unduh, beri rating, coba ulang.
- **Analitik**: menu yang membuka dasbor Streamlit tim Data Science di tab baru.
- Konfirmasi saat keluar ("Keluar dari JoReel?").
- Tampilan responsif, termasuk menu hamburger di HP.

## Teknologi

React, Vite, ESLint. React Compiler aktif (dari template, memengaruhi kecepatan dev dan build).

## Menjalankan

Prasyarat: Node.js (diuji dengan v22) dan `jotoast-api` yang sudah berjalan.

```bash
npm install
```

Buat file `.env.local` (jangan di-commit):

```
VITE_BASE_URL=http://localhost:3000/api/v1
# opsional, bawaannya https://jotoast-dashboard.streamlit.app/
VITE_DASHBOARD_URL=https://jotoast-dashboard.streamlit.app/
```

```bash
npm run dev        # buka http://localhost:5173
npm run build      # build produksi ke folder dist
npm run lint
```

## Struktur

```
src/
  components/
    layout/    AppLayout.jsx (rangka halaman, menu, konfirmasi keluar)
    ...        [CEK: lengkapi sesuai isi folder, mis. pages, services]
```

## Catatan

- Dasbor Streamlit yang tertidur butuh beberapa detik untuk bangun saat pertama dibuka.
- Lencana harga belum tampil karena `price` belum bisa dikirim lewat API (lihat `jotoast-api`).

## Deploy

[CEK: isi tautan situs setelah deploy ke Render, atau hapus bagian ini.]

## Aturan tim

- Jangan commit `.env` atau `.env.local`.
- Perubahan lewat branch dan Pull Request.