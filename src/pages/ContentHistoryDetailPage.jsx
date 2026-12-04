import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { ArrowLeft, Download, Film, Sparkles, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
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

export default function ContentHistoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [notice, setNotice] = useState("");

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
      <div className="min-h-[40vh] flex items-center justify-center text-xs text-slate-500">
        Memuat detail konten...
      </div>
    );
  }

  if (notFound || !item || item.status !== "berhasil") {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
        <div className="size-14 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
          <Film className="size-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {item && item.status !== "berhasil"
              ? "Konten Belum Selesai Diproses"
              : "Riwayat Konten Tidak Ditemukan"}
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            {item && item.status !== "berhasil"
              ? "Konten ini belum selesai atau gagal diproses."
              : `Konten dengan ID "${id}" tidak ditemukan atau telah dihapus.`}
          </p>
        </div>
        <Link to="/history">
          <Button variant="outline" className="gap-2 text-xs h-10 px-4">
            <ArrowLeft className="size-3.5" />
            <span>Kembali ke Riwayat</span>
          </Button>
        </Link>
      </div>
    );
  }

  const input = item.input ?? {};
  const clips = item.editingConcept?.clips ?? [];
  const totalSeconds =
    item.editingConcept?.totalDurationSeconds ??
    clips.reduce((sum, c) => sum + Math.max((c.endSeconds ?? 0) - (c.startSeconds ?? 0), 0), 0);
  const duration = formatDuration(totalSeconds);
  const createdAt = item.createdAt
    ? new Date(item.createdAt).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })
    : "-";
  const videoReady = Boolean(item.videoUrl) && !item.videoUrl.includes("example.invalid");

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
    try {
      await deleteContent(item.id);
      navigate("/history");
    } catch (err) {
      setNotice(apiErrorMessage(err, "Gagal menghapus konten."));
    }
  };

  const handleDownload = () => {
    if (!videoReady) {
      setNotice("Video hasil render belum tersedia. Fitur render sedang dikerjakan.");
      return;
    }
    window.open(item.videoUrl, "_blank", "noopener");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & aksi */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to="/history"
              className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
            >
              <ArrowLeft className="size-3" /> Kembali ke Riwayat
            </Link>
            <span className="text-slate-300">•</span>
            <Badge
              variant="outline"
              className="text-[10px] bg-amber-50 text-amber-800 border-amber-200"
            >
              FR-07 Detail Riwayat
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {input.productName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Dibuat pada {createdAt} • Durasi {duration} • Rasio Vertikal 9:16
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={handleCreateVariation}
            className="h-10 text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5 cursor-pointer w-full sm:w-auto"
          >
            <Sparkles className="size-3.5" />
            <span>Buat Variasi Konten</span>
          </Button>

          <Button
            onClick={handleDownload}
            className="h-10 text-xs gap-1.5 font-semibold shadow-xs cursor-pointer w-full sm:w-auto"
          >
            <Download className="size-3.5" />
            <span>Unduh Video</span>
          </Button>

          <AlertDialog>
            <AlertDialogTrigger
              className="h-10 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer w-full sm:w-auto"
              title={`Hapus riwayat ${input.productName}`}
              aria-label={`Hapus riwayat ${input.productName}`}
            >
              <Trash2 className="size-3.5" />
              <span>Hapus</span>
            </AlertDialogTrigger>
            <AlertDialogContent className="sm:max-w-md">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-base text-slate-900">
                  Hapus Riwayat Konten?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-xs text-slate-500">
                  Apakah Anda yakin ingin menghapus <b>"{input.productName}"</b> dari riwayat? Naskah dan caption tidak dapat diakses kembali.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-0">
                <AlertDialogCancel className="text-xs h-9 cursor-pointer w-full sm:w-auto">
                  Batal
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteHistory}
                  className="text-xs h-9 bg-destructive text-white hover:bg-destructive/90 cursor-pointer w-full sm:w-auto"
                >
                  Ya, Hapus Permanen
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800">
          <AlertCircle className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kiri: preview */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <VerticalVideoPreview
            headerTitle="Video Promosi 9:16"
            badgeLabel="720 × 1280 HD"
            productName={input.productName}
            audioTitle={`${input.platform ?? ""} • ${duration}`}
            duration={duration}
            resolution="MP4 Vertikal"
            formatLabel={`Gaya: ${input.videoStyle ?? "-"}`}
            downloadButtonText="Simpan File"
            backgroundClass="from-amber-400 to-orange-600"
            videoUrl={videoReady ? item.videoUrl : null}
            onDownload={handleDownload}
          />
        </div>

        {/* Kanan */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <Card className="border-slate-200/80 shadow-xs">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-800">
                Informasi & Konsep Konten
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Parameter produk dan tujuan promosi yang digunakan saat generasi.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 flex flex-col gap-3 text-xs">
              <div>
                <span className="text-slate-400 font-medium">Deskripsi Menu:</span>
                <p className="text-slate-700 mt-0.5 leading-relaxed">{input.description}</p>
              </div>

              {input.promoGoal && (
                <div>
                  <span className="text-slate-400 font-medium">Tujuan Promosi:</span>
                  <p className="text-slate-700 mt-0.5 leading-relaxed">{input.promoGoal}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Badge variant="outline" className="text-xs bg-slate-50">
                  Jenis: {input.contentType}
                </Badge>
                <Badge variant="outline" className="text-xs bg-slate-50 capitalize">
                  Platform: {input.platform}
                </Badge>
                <Badge variant="outline" className="text-xs bg-slate-50">
                  Gaya: {input.videoStyle}
                </Badge>
                <Badge variant="outline" className="text-xs bg-slate-50">
                  {clips.length} potongan klip
                </Badge>
              </div>
            </CardContent>
          </Card>

          <CopyableTextCard
            title="Naskah Suara (Voiceover Script)"
            description="Naskah narasi audio promosi yang disusun AI."
            content={item.script}
            variant="amber"
            copyLabel="Salin Naskah"
            ariaLabel="Salin naskah suara ke papan klip"
          />

          <CopyableTextCard
            title="Caption Media Sosial"
            description="Teks caption postingan siap salin untuk Instagram & TikTok."
            content={item.caption}
            variant="slate"
            copyLabel="Salin Caption"
            ariaLabel="Salin caption media sosial ke papan klip"
          />
        </div>
      </div>
    </div>
  );
}