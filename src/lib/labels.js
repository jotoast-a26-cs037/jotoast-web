// Label ramah untuk nilai yang disimpan di database.
// Nilai asli tetap dikirim ke API; ini hanya untuk tampilan.
export const LABEL_JENIS_KONTEN = {
  "Review Menu & Mukbang": "Review Menu & Mukbang",
  "Behind The Scenes (Cara Penyajian)": "Proses di Dapur",
  "Promo Menu Makan Siang": "Promo Makan Siang",
  "Rekomendasi Menu Favorit": "Rekomendasi Menu",
};

export const LABEL_PLATFORM = {
  "Instagram Reels": "Instagram",
  Instagram: "Instagram",
  TikTok: "TikTok",
};

export const LABEL_GAYA_VIDEO = {
  "Estetik & Cinematic": "Estetik & Sinematik",
  "Cepat & Energetik": "Cepat & Energik",
  "Storytelling & Santai": "Bercerita & Santai",
  "Minimalis & Modern": "Minimalis & Elegan",
};

export const labelJenisKonten = (v) => LABEL_JENIS_KONTEN[v] ?? v;
export const labelPlatform = (v) => LABEL_PLATFORM[v] ?? v;
export const labelGayaVideo = (v) => LABEL_GAYA_VIDEO[v] ?? v;
