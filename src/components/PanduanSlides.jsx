import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { Video, PenLine, Target, Hourglass, Download, ChevronLeft, ChevronRight, X, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SLIDE = [
  {
    ikon: Video,
    judul: "Siapkan klip dari dapur",
    isi: "Rekam proses masak, penyajian, dan makanan jadi. Boleh beberapa klip sekaligus (maksimal 5).",
    tips: "Close-up keju melar atau suapan paling menarik. Hindari tangan yang menutupi layar.",
  },
  {
    ikon: PenLine,
    judul: "Ceritakan menunya",
    isi: "Pilih nama menu dari daftar, lalu tulis rasa, tekstur, atau bahan khasnya.",
    tips: "Menu baru yang belum ada di daftar? Tulis saja namanya sendiri.",
  },
  {
    ikon: Target,
    judul: "Pilih tujuan promosi",
    isi: "Ketuk salah satu: menu baru, promo diskon, proses dapur, ajak datang, atau pesan online.",
    tips: "Pilihan ini juga menentukan jenis kontennya, jadi tidak perlu membuka pengaturan lanjutan.",
  },
  {
    ikon: Hourglass,
    judul: "Tunggu JoReel bekerja",
    isi: "Video diunggah, dipilih potongan terbaiknya, lalu disusun lengkap dengan naskah dan suara.",
    tips: "Prosesnya butuh beberapa menit. Jangan tutup halaman sampai selesai.",
  },
  {
    ikon: Download,
    judul: "Unduh dan posting",
    isi: "Putar hasilnya, salin caption, lalu unggah ke Instagram Reels atau TikTok.",
    tips: "Kurang puas? Buat variasi atau beri nilai agar hasil berikutnya lebih baik.",
  },
];

export default function PanduanSlides({ akhirTo = "/create", akhirLabel = "Mulai buat video", onSelesai }) {
  const [i, setI] = useState(0);
  const [arah, setArah] = useState("next");
  const sentuh = useRef(null);
  const terakhir = i === SLIDE.length - 1;
  const s = SLIDE[i];
  const Ikon = s.ikon;

  const ke = (n) => {
    if (n < 0 || n > SLIDE.length - 1 || n === i) return;
    setArah(n > i ? "next" : "prev");
    setI(n);
  };

  return (
    <div
      className="w-full max-w-md mx-auto rounded-2xl border border-border bg-card shadow-lg overflow-hidden outline-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") ke(i + 1);
        if (e.key === "ArrowLeft") ke(i - 1);
      }}
      onTouchStart={(e) => (sentuh.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (sentuh.current == null) return;
        const dx = e.changedTouches[0].clientX - sentuh.current;
        if (Math.abs(dx) > 50) ke(dx < 0 ? i + 1 : i - 1);
        sentuh.current = null;
      }}
      aria-roledescription="carousel"
      aria-label="Panduan penggunaan JoReel"
    >
      {/* Isi slide: hanya bagian ini yang beranimasi, kartu dan tombol tetap diam */}
      <div
        key={i}
        className={cn(
          "p-6 sm:p-8 min-h-[300px] flex flex-col",
          arah === "next" ? "jo-slide-next" : "jo-slide-prev"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="size-14 shrink-0 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Ikon className="size-7" />
          </div>
          <span className="text-xs font-medium text-muted-foreground">Langkah {i + 1} dari {SLIDE.length}</span>
        </div>
        <h3 className="mt-5 font-heading text-2xl font-extrabold leading-tight text-foreground">{s.judul}</h3>
        <p className="mt-2 text-sm text-foreground/75 leading-relaxed">{s.isi}</p>
        <p className="mt-auto pt-4 text-xs rounded-lg bg-muted px-3 py-2 leading-relaxed">
          <span className="font-semibold">Tips: </span>{s.tips}
        </p>
      </div>

      {/* Navigasi di dalam kartu */}
      <div className="flex items-center justify-between gap-3 border-t border-border bg-card px-4 py-3">
        <Button type="button" variant="ghost" size="sm" onClick={() => ke(i - 1)} disabled={i === 0} className="gap-1 cursor-pointer text-foreground disabled:opacity-40">
          <ChevronLeft className="size-4" /> Kembali
        </Button>
        <div className="flex gap-1.5" role="tablist" aria-label="Pilih langkah">
          {SLIDE.map((_, n) => (
            <button
              key={n}
              type="button"
              role="tab"
              aria-selected={n === i}
              aria-label={`Langkah ${n + 1}`}
              onClick={() => ke(n)}
              className={cn("h-2 rounded-full transition-all cursor-pointer", n === i ? "w-6 bg-primary" : "w-2 bg-border hover:bg-muted-foreground/40")}
            />
          ))}
        </div>
        {terakhir ? (
          <Link to={akhirTo} onClick={onSelesai}>
            <Button type="button" size="sm" className="cursor-pointer">{akhirLabel}</Button>
          </Link>
        ) : (
          <Button type="button" size="sm" onClick={() => ke(i + 1)} className="gap-1 cursor-pointer">
            Lanjut <ChevronRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

/** Tombol "Cara pakai" yang membuka panduan dalam jendela. */
export function PanduanButton({ akhirTo, akhirLabel, className, children = "Cara pakai" }) {
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e) => e.key === "Escape" && setBuka(false);
    document.addEventListener("keydown", onKey);
    const lama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = lama;
    };
  }, [buka]);

  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        className={cn("inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4 hover:text-primary cursor-pointer", className)}
      >
        <BookOpen className="size-4" /> {children}
      </button>
      {buka && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Panduan penggunaan"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onClick={() => setBuka(false)}
        >
          <div className="jo-pop relative w-full max-w-md my-auto" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setBuka(false)}
              aria-label="Tutup panduan"
              className="absolute -top-3 -right-3 z-10 size-9 rounded-full bg-card border border-border shadow flex items-center justify-center cursor-pointer"
            >
              <X className="size-4" />
            </button>
            <PanduanSlides akhirTo={akhirTo} akhirLabel={akhirLabel} onSelesai={() => setBuka(false)} />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}