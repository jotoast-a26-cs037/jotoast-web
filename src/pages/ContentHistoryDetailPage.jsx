import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Film,
  Sparkles,
  Trash2,
  AlertCircle,
  ChevronDown,
  Loader2,
  CalendarDays,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { VerticalVideoPreview } from "@/components/content/VerticalVideoPreview";
import { CopyableTextCard } from "@/components/content/CopyableTextCard";
import { getContent, deleteContent, apiErrorMessage } from "@/lib/contentApi";

const formatDuration = (s) => {
  const t = Math.round(s || 0);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

// Pisahkan caption menjadi teks dan hashtag supaya hashtag tampil sebagai chip.
const splitCaption = (caption = "") => {
  const tags = caption.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  const text = caption
    .replace(/#[\p{L}\p{N}_]+/gu, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { text, tags: [...new Set(tags)] };
};

function Collapsible({ title, hint, children }) {
  const [open, setOpen] = useState(false);
  return (
    <Card className="border-slate-200/80 shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 text-left px-5 py-4 cursor-pointer"
      >
        <span>
          <span className="block text-sm font-bold text-slate-800">{title}</span>
          {hint && <span className="block text-xs text-slate-500 mt-0.5">{hint}</span>}
        </span>
        <ChevronDown
          className={`size-4 text-slate-400 shrink-0 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && <CardContent className="pt-0 pb-4 jo-fade-up">{children}</CardContent>}
    </Card>
  );
}

export default function ContentHistoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [realSeconds, setRealSeconds] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getContent(id)
      .then((res) => {
        if (!cancelled) setItem(res);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="size-6 animate-spin text-primary" />
        <span>Sebentar ya, videomu sedang dibuka...</span>
      </div>
    );
  }

  if (notFound || !item || item.status !== "berhasil") {
    const notDone = item && item.status !== "berhasil";
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-4 jo-fade-up">
        <div className="size-14 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
          <Film className="size-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {notDone ? "Video ini belum selesai dibuat" : "Video tidak ditemukan"}
          </h2>
          <p className="text-sm text-slate-500 mt-1 max-w-sm">
            {notDone
              ? "Video ini masih diproses atau gagal dibuat. Kamu bisa kembali ke Riwayat dan coba buat lagi."
              : "Video ini mungkin sudah dihapus. Kembali ke Riwayat untuk melihat video lainnya."}
          </p>
        </div>
        <Link to="/history">
          <Button variant="outline" className="gap-2 text-sm h-10 px-4">
            <ArrowLeft className="size-4" />
            <span>Kembali ke Riwayat</span>
          </Button>
        </Link>
      </div>
    );
  }

  const input = item.input ?? {};
  const clips = item.editingConcept?.clips ?? [];
  const plannedSeconds =
    item.editingConcept?.totalDurationSeconds ??
    clips.reduce((sum, c) => sum + Math.max((c.endSeconds ?? 0) - (c.startSeconds ?? 0), 0), 0);
  // Durasi diambil dari video asli; rencana potongan hanya cadangan.
  const duration = formatDuration(realSeconds ?? plannedSeconds);
  const createdAt = item.createdAt
    ? new Date(item.createdAt).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })
    : "-";
  const videoReady = Boolean(item.videoUrl) && !item.videoUrl.includes("example.invalid");
  const { text: captionText, tags } = splitCaption(item.caption ?? "");

  const handleCreateVariation = () => {
    sessionStorage.setItem(
      "currentContentJob",
      JSON.stringify({
        productName: input.productName,
        description: input.description,
        promotionGoal: input.promoGoal,
      })
    );
    navigate("/create");
  };

  const handleDeleteHistory = async () => {
    setDeleting(true);
    try {
      await Promise.all([deleteContent(item.id), new Promise((r) => setTimeout(r, 800))]);
      navigate("/history");
    } catch (err) {
      setDeleting(false);
      setDialogOpen(false);
      setNotice(apiErrorMessage(err, "Video belum berhasil dihapus. Coba lagi ya."));
    }
  };

  const handleDownload = () => {
    if (!videoReady) {
      setNotice("Videonya belum siap diunduh. Coba lagi sebentar lagi ya.");
      return;
    }
    window.open(item.videoUrl, "_blank", "noopener");
  };

  return (
    <div className="flex flex-col gap-6 jo-fade-up">
      {/* Judul & aksi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/history"
            className="text-sm text-primary hover:underline inline-flex items-center gap-1 font-medium mb-1"
          >
            <ArrowLeft className="size-3.5" /> Kembali ke Riwayat
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {input.productName}
          </h1>
          <p className="text-sm text-slate-500 mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" /> Dibuat {createdAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" /> Durasi {duration}
            </span>
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={handleCreateVariation}
            className="h-10 text-sm gap-1.5 border-primary/30 text-primary hover:bg-primary/5 cursor-pointer w-full sm:w-auto"
          >
            <Sparkles className="size-4" />
            <span>Buat Video Serupa</span>
          </Button>

          <AlertDialog
            open={dialogOpen}
            onOpenChange={(v) => {
              if (!deleting) setDialogOpen(v);
            }}
          >
            <AlertDialogTrigger
              className="h-10 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-sm inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer w-full sm:w-auto"
              aria-label={`Hapus video ${input.productName}`}
            >
              <Trash2 className="size-4" />
              <span>Hapus</span>
            </AlertDialogTrigger>
            <AlertDialogContent className="sm:max-w-md">
              {deleting ? (
                <div className="flex flex-col items-center gap-3 py-6 jo-pop" role="status">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <p className="text-sm font-semibold text-slate-800">Menghapus video...</p>
                </div>
              ) : (
                <>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-base text-slate-900">
                      Hapus video ini?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-sm text-slate-500">
                      <b>{input.productName}</b> akan dihapus dari riwayat dan tidak bisa
                      dikembalikan. Naskah dan caption-nya juga ikut hilang.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-0">
                    <AlertDialogCancel className="text-sm h-10 cursor-pointer w-full sm:w-auto">
                      Batal
                    </AlertDialogCancel>
                    <Button
                      onClick={handleDeleteHistory}
                      className="text-sm h-10 bg-destructive text-white hover:bg-destructive/90 cursor-pointer w-full sm:w-auto"
                    >
                      Ya, hapus
                    </Button>
                  </AlertDialogFooter>
                </>
              )}
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {notice && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 rounded-lg border border-amber-200 bg-amber-50 text-sm text-amber-800 jo-pop"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Dipakai hanya untuk membaca durasi asli video */}
      {videoReady && (
        <video
          src={item.videoUrl}
          preload="metadata"
          muted
          className="hidden"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setRealSeconds(d);
          }}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kiri: video */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <VerticalVideoPreview
            headerTitle="Videomu"
            badgeLabel=""
            productName={input.productName}
            audioTitle=""
            duration={duration}
            resolution=""
            formatLabel=""
            downloadButtonText="Unduh Video"
            backgroundClass="from-amber-400 to-orange-600"
            videoUrl={videoReady ? item.videoUrl : null}
            onDownload={handleDownload}
          />
        </div>

        {/* Kanan */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Caption + hashtag */}
          <Card className="border-slate-200/80 shadow-xs jo-fade-up jo-delay-1">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-800">
                Caption untuk Instagram & TikTok
              </CardTitle>
              <p className="text-xs text-slate-500">Tinggal salin dan tempel saat posting.</p>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-3">
              <CopyableTextCard
                title="Caption"
                description=""
                content={captionText}
                variant="slate"
                copyLabel="Salin Caption"
                ariaLabel="Salin caption ke papan klip"
              />
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(t)}
                      title="Klik untuk menyalin"
                      className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tujuan promosi */}
          {(input.description || input.promoGoal) && (
            <Card className="border-slate-200/80 shadow-xs jo-fade-up jo-delay-2">
              <CardContent className="pt-5 flex flex-col gap-3 text-sm">
                {input.description && (
                  <div>
                    <span className="text-slate-400 font-medium">Cerita menu</span>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">{input.description}</p>
                  </div>
                )}
                {input.promoGoal && (
                  <div>
                    <span className="text-slate-400 font-medium">Tujuan promosi</span>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">{input.promoGoal}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Naskah suara (dilipat) */}
          <Collapsible title="Naskah suara" hint="Kalimat yang dibacakan di video">
            <CopyableTextCard
              title="Naskah suara"
              description=""
              content={item.script}
              variant="amber"
              copyLabel="Salin Naskah"
              ariaLabel="Salin naskah suara ke papan klip"
            />
          </Collapsible>

          {/* Rencana potongan (dilipat) */}
          {clips.length > 0 && (
            <Collapsible
              title="Rencana potongan video"
              hint={`${clips.length} potongan, disusun otomatis`}
            >
              <ol className="flex flex-col gap-2">
                {clips.map((c, i) => (
                  <li
                    key={`${c.clipId}-${i}`}
                    className="flex items-start gap-3 text-sm rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <span className="size-6 shrink-0 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-slate-700">
                        {formatDuration(c.startSeconds)} – {formatDuration(c.endSeconds)}
                      </span>
                      {c.overlayText && (
                        <span className="block text-slate-500 truncate">
                          Teks: &ldquo;{c.overlayText}&rdquo;
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            </Collapsible>
          )}
        </div>
      </div>
    </div>
  );
}
