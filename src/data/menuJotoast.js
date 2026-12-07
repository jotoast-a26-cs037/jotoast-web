// Daftar menu Jo Toast untuk saran nama produk.
// Sumber: daftar menu resmi di foto menu (33 pilihan). Nama dibuat unik per kategori.
// Harga hanya untuk data internal, tidak ditampilkan di dropdown.
export const MENU_JOTOAST = [
  {"nama": "Toast Tawar Sausage and Cheese", "kategori": "Toast Tawar", "harga": 12000},
  {"nama": "Toast Tawar Beef and Cheese", "kategori": "Toast Tawar", "harga": 10000},
  {"nama": "Toast Tawar Milky Crunchy", "kategori": "Toast Tawar", "harga": 8000},
  {"nama": "Toast Tawar Tiramisu Crunchy", "kategori": "Toast Tawar", "harga": 8000},
  {"nama": "Toast Tawar Chocolate Crunchy", "kategori": "Toast Tawar", "harga": 8000},
  {"nama": "Toast Tawar Matcha Crunchy", "kategori": "Toast Tawar", "harga": 8000},
  {"nama": "Toast Tawar Cheese and Milk", "kategori": "Toast Tawar", "harga": 8000},
  {"nama": "Toast Tawar Original", "kategori": "Toast Tawar", "harga": 6000},
  {"nama": "Toast Coklat Milky Crunchy", "kategori": "Toast Coklat", "harga": 9000},
  {"nama": "Toast Coklat Tiramisu Crunchy", "kategori": "Toast Coklat", "harga": 9000},
  {"nama": "Toast Coklat Chocolate Crunchy", "kategori": "Toast Coklat", "harga": 9000},
  {"nama": "Toast Coklat Matcha Crunchy", "kategori": "Toast Coklat", "harga": 9000},
  {"nama": "Toast Coklat Cheese and Milk", "kategori": "Toast Coklat", "harga": 9000},
  {"nama": "Toast Coklat Original", "kategori": "Toast Coklat", "harga": 6000},
  {"nama": "Toast Pandan Milky Crunchy", "kategori": "Toast Pandan", "harga": 8000},
  {"nama": "Toast Pandan Tiramisu Crunchy", "kategori": "Toast Pandan", "harga": 8000},
  {"nama": "Toast Pandan Chocolate Crunchy", "kategori": "Toast Pandan", "harga": 8000},
  {"nama": "Toast Pandan Matcha Crunchy", "kategori": "Toast Pandan", "harga": 8000},
  {"nama": "Toast Pandan Cheese and Milk", "kategori": "Toast Pandan", "harga": 8000},
  {"nama": "Toast Pandan Original", "kategori": "Toast Pandan", "harga": 6000},
  {"nama": "Topping Keju", "kategori": "Topping", "harga": 2000},
  {"nama": "Coffee Caramel", "kategori": "Coffee", "harga": 12000},
  {"nama": "Coffee Pandan", "kategori": "Coffee", "harga": 12000},
  {"nama": "Coffee Hazelnut", "kategori": "Coffee", "harga": 12000},
  {"nama": "Coffee Butterscotch", "kategori": "Coffee", "harga": 12000},
  {"nama": "Coffee Milk", "kategori": "Coffee", "harga": 10000},
  {"nama": "Rice Bowl Chicken Pop (Lada Hitam)", "kategori": "Rice Bowl Lada Hitam", "harga": 10000},
  {"nama": "Rice Bowl Chicken Pop with Egg (Lada Hitam)", "kategori": "Rice Bowl Lada Hitam", "harga": 13000},
  {"nama": "Rice Bowl Beef Slice with Egg (Lada Hitam)", "kategori": "Rice Bowl Lada Hitam", "harga": 14000},
  {"nama": "Rice Bowl Mix (Lada Hitam)", "kategori": "Rice Bowl Lada Hitam", "harga": 15000},
  {"nama": "Rice Bowl Chicken Pop (Sambal Korek)", "kategori": "Rice Bowl Sambal Korek", "harga": 12000},
  {"nama": "Rice Bowl Chicken Pop with Egg (Sambal Korek)", "kategori": "Rice Bowl Sambal Korek", "harga": 15000},
  {"nama": "Rice Bowl Mix (Sambal Korek)", "kategori": "Rice Bowl Sambal Korek", "harga": 17000}
];

export const TUJUAN_PROMOSI = [
  { label: "Perkenalkan menu baru", value: "Memperkenalkan menu baru kepada calon pelanggan.", jenisKonten: "Rekomendasi Menu Favorit" },
  { label: "Promo diskon", value: "Mengumumkan promo dan mengajak pelanggan memanfaatkannya sebelum berakhir.", jenisKonten: "Promo Menu Makan Siang" },
  { label: "Tampilkan proses dapur", value: "Menunjukkan proses memasak dan penyajian agar pelanggan percaya pada kualitasnya.", jenisKonten: "Behind The Scenes (Cara Penyajian)" },
  { label: "Ajak datang ke toko", value: "Mengajak pelanggan datang langsung ke Jo Toast.", jenisKonten: "Rekomendasi Menu Favorit" },
  { label: "Dorong pesan online", value: "Mengajak pelanggan memesan lewat aplikasi antar online.", jenisKonten: "Promo Menu Makan Siang" },
];

const URUTAN_KATEGORI = [
  "Toast Tawar",
  "Toast Coklat",
  "Toast Pandan",
  "Topping",
  "Coffee",
  "Rice Bowl Lada Hitam",
  "Rice Bowl Sambal Korek",
];

// Menu yang cocok dengan ketikan, dikelompokkan per kategori.
// Ketikan kosong = semua menu. Kata boleh cocok dengan nama atau kategori.
export function kelompokMenu(teks) {
  const kata = (teks || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const cocok = MENU_JOTOAST.filter((m) => {
    const n = (m.nama + " " + m.kategori).toLowerCase();
    return kata.every((k) => n.includes(k));
  });
  return URUTAN_KATEGORI.map((kategori) => ({
    kategori,
    items: cocok.filter((m) => m.kategori === kategori),
  })).filter((g) => g.items.length > 0);
}

// Tetap disediakan untuk kode lama.
export function cariMenu(teks, batas = 6) {
  return kelompokMenu(teks).flatMap((g) => g.items).slice(0, batas);
}