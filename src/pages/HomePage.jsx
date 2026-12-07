import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getToken } from "@/lib/auth";
import logoHeader from "@/assets/jotoast-logo-header.png";
import logoBesar from "@/assets/jotoast-logo.png";
import { PanduanButton } from "@/components/PanduanSlides";

const CELOTEH = [
  "Hiyaa! Ayo upload klipmu!",
  "Konten kenyal, bukan keras!",
  "Roti kuat, promosi kuat!",
  "Jangan lupa makan dulu ya!",
  "Satu, dua... posting!",
];

const LANGKAH = [
  {
    judul: "Unggah video mentah",
    isi: "Pilih beberapa klip dari dapur: proses masak, penyajian, dan makanan jadi.",
  },
  {
    judul: "Ceritakan produknya",
    isi: "Tulis nama menu dan tujuan promosi. Ketik beberapa huruf, nama menu muncul sendiri.",
  },
  {
    judul: "Terima video siap posting",
    isi: "JoReel memilih potongan terbaik, menyusun naskah dan suara, lalu menulis caption.",
  },
];

export default function HomePage() {
  const sudahMasuk = !!getToken();
  const [tinju, setTinju] = useState(0);
  const [ucap, setUcap] = useState("");

  const onTinju = () => {
    setTinju((n) => n + 1);
    setUcap(CELOTEH[Math.floor(Math.random() * CELOTEH.length)]);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logoHeader} alt="" className="h-9 w-auto" />
          <span className="font-heading font-extrabold text-2xl tracking-tight">JoReel</span>
        </Link>
        {!sudahMasuk && (
          <Link
            to="/login"
            className="inline-flex items-center h-9 px-4 rounded-lg border border-foreground/30 text-sm font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
          >
            Masuk
          </Link>
        )}
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 pt-12 sm:pt-20 pb-16">
        <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-5 sm:gap-12">
          <div className="flex-1">
            <h1 className="jo-fade-up font-heading font-extrabold tracking-tight text-4xl sm:text-6xl leading-[1.05] max-w-3xl">
              Video mentah dari dapurmu, jadi Reels siap posting.
            </h1>
            <p className="jo-fade-up jo-delay-1 mt-5 text-base sm:text-lg text-foreground/75 max-w-xl leading-relaxed">
              Unggah beberapa klip, ceritakan menunya, dan JoReel menyusun video vertikal lengkap dengan naskah dan caption.
            </p>
          </div>
          <div className="jo-fade-up jo-delay-1 relative self-start sm:self-center">
            {ucap && (
              <div key={tinju} className="jo-pop absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-foreground text-background text-xs font-semibold px-3 py-1.5">
                {ucap}
                <span className="absolute left-1/2 -bottom-1 size-2 -translate-x-1/2 rotate-45 bg-foreground" />
              </div>
            )}
            <button
              type="button"
              onClick={onTinju}
              aria-label="Colek maskot Jo Toast"
              className="block cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-2xl"
            >
              <img
                key={tinju}
                src={logoBesar}
                alt="Maskot Jo Toast: roti bersarung tinju"
                className={"w-32 sm:w-64 lg:w-72 h-auto " + (tinju ? "jo-jab" : "jo-bob")}
              />
            </button>
          </div>
        </div>

        <div className="jo-fade-up jo-delay-2 mt-8 flex flex-wrap items-center gap-4">
          <Link to={sudahMasuk ? "/create" : "/login"}>
            <Button className="h-12 px-7 text-sm font-semibold gap-2 cursor-pointer">
              <span>{sudahMasuk ? "Buat video baru" : "Masuk untuk mulai"}</span>
              <ArrowRight className="size-4" />
            </Button>
          </Link>
          <PanduanButton akhirTo={sudahMasuk ? "/create" : "/login"} akhirLabel={sudahMasuk ? "Mulai buat video" : "Masuk untuk mulai"} />
          {sudahMasuk && (
            <Link
              to="/history"
              className="text-sm font-medium underline underline-offset-4 hover:text-primary"
            >
              Lihat riwayat
            </Link>
          )}
        </div>

        <ol className="jo-fade-up jo-delay-3 mt-16 sm:mt-24 grid gap-10 sm:grid-cols-3 border-t border-border pt-10">
          {LANGKAH.map((l, i) => (
            <li key={l.judul}>
              <span className="font-heading text-3xl font-extrabold text-primary">{i + 1}</span>
              <h2 className="mt-2 text-lg font-bold">{l.judul}</h2>
              <p className="mt-1.5 text-sm sm:text-base text-foreground/75 leading-relaxed">{l.isi}</p>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}