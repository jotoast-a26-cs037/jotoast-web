import { useEffect, useState } from "react";
import logo from "@/assets/jotoast-logo.png";

const PESAN_LUCU = [
  "Roti lagi pemanasan tinju...",
  "Memilih potongan terbaik dari klipmu",
  "Menyusun naskah yang bikin lapar",
  "Menyiapkan suara dan caption",
  "Sabar ya, hampir matang!",
];

/**
 * Animasi tunggu: maskot menonjok sambil berganti pesan.
 * `pesan` (opsional) menimpa pesan berputar, misalnya status asli dari API.
 * Pesan berputar hanya hiburan, bukan indikator progres sungguhan.
 */
export default function MascotLoader({ pesan, className = "" }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (pesan) return;
    const t = setInterval(() => setI((n) => (n + 1) % PESAN_LUCU.length), 2600);
    return () => clearInterval(t);
  }, [pesan]);

  const teks = pesan || PESAN_LUCU[i];

  return (
    <div
      role="status"
      aria-live="polite"
      className={"flex flex-col items-center text-center gap-5 py-6 " + className}
    >
      <div className="relative">
        <img src={logo} alt="" className="w-48 sm:w-56 h-auto jo-jab-loop" />
        <span className="jo-spark absolute -left-3 top-8 block h-0 w-0 border-y-[7px] border-l-[22px] border-y-transparent border-l-primary -rotate-12" />
        <span className="jo-spark absolute -left-5 top-16 block h-0 w-0 border-y-[7px] border-l-[24px] border-y-transparent border-l-primary" style={{ animationDelay: "0.15s" }} />
      </div>
      <p key={teks} className="jo-pop text-base sm:text-lg font-semibold text-foreground min-h-[1.75rem]">
        {teks}
      </p>
      <div className="flex gap-2" aria-hidden="true">
        {[0, 1, 2].map((d) => (
          <span key={d} className="jo-dot size-2.5 rounded-full bg-primary" style={{ animationDelay: `${d * 0.18}s` }} />
        ))}
      </div>
    </div>
  );
}
