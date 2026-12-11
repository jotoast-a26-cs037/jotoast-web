// Tiga tujuan promosi. Tiap pilihan mengubah ajakan di akhir video, naskah, dan caption.
export const TUJUAN_PROMOSI = [
  {
    id: "menu-baru",
    label: "Perkenalkan menu baru",
    value: "Perkenalkan menu baru",
    hint: "Video ditutup dengan ajakan mencoba menu ini.",
  },
  {
    id: "datang",
    label: "Ajak datang ke toko",
    value: "Ajak datang ke toko",
    hint: "Video ditutup dengan ajakan mampir ke toko.",
  },
  {
    id: "online",
    label: "Dorong pesan online",
    value: "Dorong pesan online lewat WhatsApp",
    hint: "Video ditutup dengan ajakan memesan lewat WhatsApp.",
  },
];

export const TUJUAN_BAWAAN = TUJUAN_PROMOSI[0].value;

// Nilai lama (preset, riwayat, "Buat Variasi") dipetakan ke salah satu dari tiga pilihan.
export function normTujuan(v) {
  const s = String(v || "").toLowerCase();
  if (/\bwa\b|whatsapp|online|pesan/.test(s)) return TUJUAN_PROMOSI[2].value;
  if (/datang|mampir|toko|kunjung/.test(s)) return TUJUAN_PROMOSI[1].value;
  return TUJUAN_BAWAAN;
}
