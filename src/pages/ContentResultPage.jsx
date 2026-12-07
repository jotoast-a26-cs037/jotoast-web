import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Download,
  ThumbsUp,
  ThumbsDown,
  ArrowLeft,
  AlertCircle,
  Scissors,
  Mic,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VerticalVideoPreview } from "@/components/content/VerticalVideoPreview";
import { CopyableTextCard } from "@/components/content/CopyableTextCard";
import { getContent, rateContent, apiErrorMessage } from "@/lib/contentApi";
import { cn } from "@/lib/utils";

const NAMA_TRANSISI = {
  cut: "Potong langsung",
  slide: "Geser",
  flash: "Kilat",
  fade: "Memudar",
  zoom: "Zoom",
};

const nomorVideo = (id) => String(id ?? "").match(/\d+/)?.[0] ?? id;

// Bagian yang bisa dibuka-tutup (tampilan saja)
function Lipat({ icon: Icon, title, hint, open, onToggle, children }) {
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 text-left rounded-xl border border-border bg-card px-4 py-3.5 shadow-xs cursor-pointer hover:border-primary/40 transition-colors"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {Icon && <Icon className="size-4 text-primary shrink-0" />}
          <span className="min-w-0">
            <span className="block text-sm font-bold text-foreground">{title}</span>
            {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
          </span>
        </span>
        <ChevronDown
          className={cn("size-4 text-muted-foreground shrink-0 transition-transform", open && "rotate-180")}
        />
      </button>
      {open && children}
    </div>
  );
}

export default function ContentResultPage() {
  const navigate = useNavigate();
  const [contentId] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("currentContentJob") || "{}").id || null;
    } catch {
      return null;
    }
  });
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [rating, setRating] = useState(null); // 'like' | 'dislike' | null
  const [notice, setNotice] = useState("");
  const [naskahBuka, setNaskahBuka] = useState(false);
  const [rencanaBuka, setRencanaBuka] = useState(false);

  useEffect(() => {
    if (!contentId) return;
    let cancelled = false;
    getContent(contentId)
      .then((item) => {
        if (cancelled) return;
        if (item.status !== "berhasil") {
          navigate("/process", { replace: true });
          return;
        }
        setData(item);
        setRating(item.rating ?? null);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(apiErrorMessage(err, "Gagal memuat hasil konten."));
      });
    return () => {
      cancelled = true;
    };
  }, [contentId, navigate]);

  if (!contentId || loadError) {
    return (
      <div className="max-w-md mx-auto text-center flex flex-col gap-3 py-10">
        <p className="text-sm text-muted-foreground">
          {loadError || "Belum ada hasil konten yang bisa ditampilkan."}
        </p>
        <Button onClick={() => navigate("/create")} className="cursor-pointer">
          Buat Konten
        </Button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-xs text-muted-foreground">
        Memuat hasil konten...
      </div>
    );
  }

  const clips = data.editingConcept?.clips ?? [];
  const videoReady = Boolean(data.videoUrl) && !data.videoUrl.includes("example.invalid");

  const handleDownload = () => {
    if (!videoReady) {
      setNotice("Video hasil render belum tersedia. Coba lagi sebentar lagi.");
      return;
    }
    window.open(data.videoUrl, "_blank", "noopener");
  };

  const handleRate = async (value) => {
    setRating(value); // tampil langsung, simpan ke server di belakang
    try {
      await rateContent(contentId, value);
    } catch {
      // gagal menyimpan penilaian tidak boleh mengganggu halaman
    }
  };

  const generatedAt = data.createdAt
    ? new Date(data.createdAt).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })
    : "-";

  return (
    <div className="flex flex-col gap-6 pb-24 sm:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/create"
            className="text-xs text-primary hover:underline inline-flex items-center gap-1 font-medium mb-1.5"
          >
            <ArrowLeft className="size-3" /> Buat Konten Lain
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <CheckCircle2 className="size-6 sm:size-7 text-emerald-600 shrink-0" />
            Videomu sudah jadi!
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            {data.input?.productName} • dibuat {generatedAt}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Unduh videonya, salin caption, lalu posting.
          </p>
        </div>

        <Button
          onClick={handleDownload}
          className="hidden sm:inline-flex gap-2 h-10 px-6 shadow-md shadow-primary/20 text-sm font-semibold cursor-pointer shrink-0"
        >
          <Download className="size-4" />
          <span>Unduh Video</span>
        </Button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800">
          <AlertCircle className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kiri: pratinjau vertikal */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <VerticalVideoPreview
            headerTitle="Pratinjau video"
            productName={data.input?.productName}
            audioTitle=""
            videoUrl={videoReady ? data.videoUrl : null}
          />
        </div>

        {/* Kanan: caption, naskah, rencana potongan, penilaian */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <CopyableTextCard
            title="Caption siap posting"
            description="Salin lalu tempel di Instagram Reels atau TikTok."
            content={data.caption}
            variant="slate"
            hashtagChips
            copyLabel="Salin Caption"
            ariaLabel="Salin caption media sosial ke papan klip"
          />

          <Lipat
            icon={Mic}
            title="Lihat naskah suara"
            hint="Narasi yang dibacakan di video"
            open={naskahBuka}
            onToggle={() => setNaskahBuka((v) => !v)}
          >
            <CopyableTextCard
              title="Naskah suara"
              description="Narasi yang dibacakan di video."
              content={data.script}
              variant="amber"
              copyLabel="Salin Naskah"
              ariaLabel="Salin naskah suara ke papan klip"
            />
          </Lipat>

          <Lipat
            icon={Scissors}
            title="Lihat rencana potongan video"
            hint={`${clips.length} potongan${data.usedFallback ? " • rencana standar" : ""}`}
            open={rencanaBuka}
            onToggle={() => setRencanaBuka((v) => !v)}
          >
            <div className="flex flex-col gap-2">
              {clips.length === 0 ? (
                <p className="text-xs text-muted-foreground">Belum ada potongan.</p>
              ) : (
                clips.map((c, i) => {
                  const transisi = NAMA_TRANSISI[c.transition] ?? null;
                  return (
                    <div
                      key={`${c.clipId}-${i}`}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-border bg-card text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">
                          {i + 1}. Dari video {nomorVideo(c.clipId)} · detik {c.startSeconds}–{c.endSeconds}
                        </p>
                        {c.overlayText && (
                          <p className="text-muted-foreground truncate">
                            Teks di layar: “{c.overlayText}”
                          </p>
                        )}
                      </div>
                      {transisi && (
                        <Badge variant="outline" className="text-[10px] shrink-0">
                          {transisi}
                        </Badge>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </Lipat>

          {/* Penilaian */}
          <Card className="border-border shadow-xs bg-muted/40">
            <CardContent className="py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-foreground">Hasilnya sudah sesuai?</p>
                <p
                  className={cn(
                    "text-[11px] mt-0.5",
                    rating ? "text-emerald-700 font-medium" : "text-muted-foreground"
                  )}
                  aria-live="polite"
                >
                  {rating
                    ? "Terima kasih, masukanmu sudah kami catat."
                    : "Masukanmu membantu kami memperbaiki hasil berikutnya."}
                </p>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  variant={rating === "like" ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleRate("like")}
                  className="text-xs h-9 sm:h-8 gap-1.5 cursor-pointer flex-1 sm:flex-none"
                >
                  <ThumbsUp className="size-3.5" />
                  <span>Sesuai</span>
                </Button>
                <Button
                  variant={rating === "dislike" ? "destructive" : "outline"}
                  size="sm"
                  onClick={() => handleRate("dislike")}
                  className="text-xs h-9 sm:h-8 gap-1.5 cursor-pointer flex-1 sm:flex-none"
                >
                  <ThumbsDown className="size-3.5" />
                  <span>Kurang Sesuai</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tombol unduh yang tetap terlihat di HP */}
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button
          onClick={handleDownload}
          className="w-full h-11 gap-2 text-sm font-semibold shadow-md shadow-primary/20 cursor-pointer"
        >
          <Download className="size-4" />
          <span>Unduh Video</span>
        </Button>
      </div>
    </div>
  );
}