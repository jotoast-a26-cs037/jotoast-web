import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Download,
  ThumbsUp,
  ThumbsDown,
  ArrowLeft,
  AlertCircle,
  Scissors,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { VerticalVideoPreview } from "@/components/content/VerticalVideoPreview";
import { CopyableTextCard } from "@/components/content/CopyableTextCard";
import { getContent, rateContent, apiErrorMessage } from "@/lib/contentApi";

const formatDuration = (s) => {
  const t = Math.round(s || 0);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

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
        <p className="text-sm text-slate-600">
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
      <div className="min-h-[40vh] flex items-center justify-center text-xs text-slate-500">
        Memuat hasil konten...
      </div>
    );
  }

  const clips = data.editingConcept?.clips ?? [];
  const totalSeconds = clips.reduce(
    (sum, c) => sum + Math.max((c.endSeconds ?? 0) - (c.startSeconds ?? 0), 0),
    0
  );
  const videoReady = Boolean(data.videoUrl) && !data.videoUrl.includes("example.invalid");

  const handleDownload = () => {
    if (!videoReady) {
      setNotice("Video hasil render belum tersedia. Fitur render sedang dikerjakan.");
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
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to="/create"
              className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
            >
              <ArrowLeft className="size-3" /> Buat Konten Lain
            </Link>
            <span className="text-slate-300">•</span>
            <Badge
              variant="outline"
              className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200"
            >
              FR-05 & FR-06
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Hasil Konten Promosi Siap
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {data.input?.productName} • dibuat {generatedAt}
          </p>
        </div>

        <Button
          onClick={handleDownload}
          className="gap-2 h-11 sm:h-10 px-6 shadow-md shadow-primary/20 text-xs sm:text-sm font-semibold cursor-pointer w-full sm:w-auto shrink-0"
        >
          <Download className="size-4" />
          <span>Unduh Video (720x1280)</span>
        </Button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800">
          <AlertCircle className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kiri: preview vertikal */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <VerticalVideoPreview
            headerTitle="Preview Video Vertikal"
            badgeLabel="9:16 (720x1280)"
            productName={data.input?.productName}
            audioTitle="Musik latar belum ditambahkan"
            duration={formatDuration(totalSeconds)}
            resolution="HD 720p"
            formatLabel="Format: MP4 (H.264)"
            downloadButtonText="Simpan File"
            videoUrl={videoReady ? data.videoUrl : null}
            onDownload={handleDownload}
          />
        </div>

        {/* Kanan: naskah, caption, konsep editing, rating */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <CopyableTextCard
            title="Naskah Suara (Voiceover Script)"
            description="Digunakan untuk narasi audio atau pembacaan konten oleh kreator."
            content={data.script}
            variant="amber"
            copyLabel="Salin Naskah"
            ariaLabel="Salin naskah suara ke papan klip"
          />

          <CopyableTextCard
            title="Caption Instagram Reels & TikTok"
            description="Lengkap dengan hook, call to action, dan rekomendasi hashtag."
            content={data.caption}
            variant="slate"
            copyLabel="Salin Caption"
            ariaLabel="Salin caption media sosial ke papan klip"
          />

          {/* Konsep editing dari AI */}
          <Card className="border-slate-200/80 shadow-xs">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Scissors className="size-4 text-primary" />
                Konsep Editing dari AI
                <Badge variant="secondary" className="text-[10px] font-normal">
                  {clips.length} potongan • {Math.round(totalSeconds)} detik
                </Badge>
                {data.usedFallback && (
                  <Badge variant="outline" className="text-[10px] border-amber-300 text-amber-700">
                    Konsep default
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {clips.length === 0 ? (
                <p className="text-xs text-slate-500">Belum ada potongan.</p>
              ) : (
                clips.map((c, i) => (
                  <div
                    key={`${c.clipId}-${i}`}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {i + 1}. Klip {c.clipId}: {c.startSeconds}s - {c.endSeconds}s
                      </p>
                      {c.overlayText && (
                        <p className="text-slate-500 truncate">Teks: "{c.overlayText}"</p>
                      )}
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {c.transition || "cut"}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Rating */}
          <Card className="border-slate-200/80 shadow-xs bg-slate-50/50">
            <CardContent className="py-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold text-slate-800">Apakah hasil konten ini memuaskan?</p>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Umpan balik Anda membantu meningkatkan kualitas analisis AI.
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
    </div>
  );
}