import { useState } from "react";
import {
  UploadCloud,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Play,
  Check,
  FileVideo,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const TIPS = [
  "Close-up makanan jadi, keju melar, dan suapan paling bagus hasilnya.",
  "Rekam stabil dan terang. Hindari jepitan atau tangan yang menutupi layar.",
  "Beberapa video pendek dari sudut berbeda lebih baik daripada satu video panjang.",
  "Tiap video cukup 10 sampai 30 detik.",
];

// Batas unggahan. Samakan dengan MAX_UPLOAD_MB di jotoast-api (per klip)
// dan MAX_VIDEO_MB di jotoast-ai-service (total semua video).
const LIMITS = { maxClips: 5, maxFileMb: 100, maxTotalMb: 150 };

const formatDur = (s) => {
  const t = Math.round(s || 0);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export function VideoUploadSection({
  videos = [],
  videoError,
  onFileSelect,
  onFilesDropped,
  onRemoveVideo,
  uploadState = null, // { current, total, percent } saat mengunggah
  locked = false,
}) {
  const [dragging, setDragging] = useState(false);
  const [bukaId, setBukaId] = useState(null);
  const [hapusVid, setHapusVid] = useState(null); // video yang menunggu konfirmasi hapus

  const totalDetik = videos.reduce((sum, v) => sum + (v.durationSeconds || 0), 0);
  const siap = videos.length > 0 && !videoError;

  // Ukuran asli file ada di v.file (diisi CreateContentPage), dipakai untuk bar total.
  const totalMb = videos.reduce((sum, v) => sum + (v.file?.size || 0), 0) / (1024 * 1024);
  const persen = (totalMb / LIMITS.maxTotalMb) * 100;
  const sisaMb = Math.max(LIMITS.maxTotalMb - totalMb, 0);

  return (
    <Card className="border-border shadow-xs flex flex-col h-full">
      <CardHeader className="pb-3 border-b border-border">
        <CardTitle className="text-lg font-bold">Unggah video</CardTitle>
        <CardDescription className="text-xs">
          Video proses masak, penyajian, dan makanan jadi. Maksimal {LIMITS.maxClips} video.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 pt-4 flex-1">
        {/* Area unggah */}
        <label
          htmlFor="videoUploadInput"
          onDragOver={(e) => {
            e.preventDefault();
            if (!locked) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            if (locked) return;
            onFilesDropped?.(Array.from(e.dataTransfer.files || []));
          }}
          className={cn(
            "group relative flex flex-col items-center justify-center p-5 sm:p-6 border-2 border-dashed rounded-xl transition-all text-center min-h-[130px]",
            locked ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-primary/60 hover:bg-primary/5",
            dragging ? "border-primary bg-primary/5" : "border-border bg-muted/40"
          )}
        >
          <input
            id="videoUploadInput"
            type="file"
            multiple
            disabled={locked}
            accept="video/mp4,video/quicktime,video/webm"
            onChange={onFileSelect}
            className="sr-only"
          />
          <UploadCloud className="size-7 text-primary mb-2" />
          <p className="text-xs font-semibold">Klik untuk pilih video, atau geser file ke sini</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            MP4, MOV, atau WebM. Lebih bagus kalau direkam vertikal.
          </p>
          <p className="text-[11px] font-medium text-foreground/80 mt-1">
            Bisa sampai {LIMITS.maxClips} video. Tiap video maksimal {LIMITS.maxFileMb} MB, semua video digabung maksimal{" "}
            {LIMITS.maxTotalMb} MB.
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Video ponsel 30 detik biasanya sekitar 10 sampai 25 MB.
          </p>
        </label>

        {videoError && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700 jo-pop"
          >
            <AlertCircle className="size-4 shrink-0 text-red-500 mt-0.5" />
            <span className="whitespace-pre-line">{videoError}</span>
          </div>
        )}

        {/* Tips footage */}
        {videos.length === 0 && (
          <div className="rounded-lg bg-muted/60 p-3">
            <p className="text-xs font-semibold mb-1.5">Supaya hasilnya bagus</p>
            <ul className="flex flex-col gap-1 text-[11px] text-muted-foreground list-disc pl-4">
              {TIPS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Daftar klip */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold">
              Video kamu ({videos.length}/{LIMITS.maxClips})
            </span>
            {videos.length >= LIMITS.maxClips && (
              <span className="text-[11px] text-amber-700">Batas video tercapai</span>
            )}
          </div>

          {videos.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground mb-1">
                <span>
                  Total video {totalMb.toFixed(1)} dari {LIMITS.maxTotalMb} MB
                </span>
                {persen >= 100 ? (
                  <span className="text-red-600">Melebihi batas</span>
                ) : persen >= 80 ? (
                  <span className="text-amber-700">Hampir penuh, sisa {sisaMb.toFixed(0)} MB</span>
                ) : null}
              </div>
              <div
                role="progressbar"
                aria-label="Total ukuran video"
                aria-valuemin={0}
                aria-valuemax={LIMITS.maxTotalMb}
                aria-valuenow={Math.round(totalMb)}
                className="h-1.5 w-full rounded-full bg-muted overflow-hidden"
              >
                <div
                  className={cn(
                    "h-full transition-all",
                    persen >= 100 ? "bg-red-500" : persen >= 80 ? "bg-amber-500" : "bg-primary"
                  )}
                  style={{ width: `${Math.min(persen, 100)}%` }}
                />
              </div>
            </div>
          )}

          {videos.length === 0 ? (
            <div className="text-center py-6 px-4 border border-dashed border-border rounded-lg text-muted-foreground">
              <FileVideo className="size-7 mx-auto mb-1 opacity-60" />
              <p className="text-xs">Belum ada video. Unggah minimal 1 video.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {videos.map((vid, idx) => {
                const buka = bukaId === vid.id;
                const status = !uploadState
                  ? null
                  : idx < uploadState.current - 1
                    ? "selesai"
                    : idx === uploadState.current - 1
                      ? "jalan"
                      : "tunggu";
                return (
                  <div
                    key={vid.id}
                    className="rounded-lg border border-border bg-card text-xs overflow-hidden jo-pop"
                  >
                    <div className="flex items-center gap-3 p-2.5">
                      <button
                        type="button"
                        onClick={() => setBukaId(buka ? null : vid.id)}
                        disabled={!vid.previewUrl}
                        className="relative w-11 aspect-[9/16] rounded-md bg-muted overflow-hidden shrink-0 cursor-pointer disabled:cursor-default"
                        aria-label={buka ? `Tutup pratinjau ${vid.name}` : `Putar pratinjau ${vid.name}`}
                      >
                        {vid.previewUrl ? (
                          <>
                            <video
                              src={`${vid.previewUrl}#t=0.1`}
                              preload="metadata"
                              muted
                              playsInline
                              tabIndex={-1}
                              aria-hidden="true"
                              className="absolute inset-0 size-full object-cover"
                            />
                            <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                              <Play className="size-4 fill-white" />
                            </span>
                          </>
                        ) : (
                          <FileVideo className="absolute inset-0 m-auto size-4 text-muted-foreground" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate" title={vid.name}>
                          {vid.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {vid.size} · {vid.duration} · {vid.resolution}
                        </p>
                        {vid.warning && (
                          <p className="text-[11px] text-amber-700 mt-0.5">{vid.warning}</p>
                        )}
                        {status === "jalan" && (
                          <div className="mt-1.5">
                            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full bg-primary transition-all"
                                style={{ width: `${uploadState.percent}%` }}
                              />
                            </div>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              Mengunggah {uploadState.percent}%
                            </p>
                          </div>
                        )}
                        {status === "selesai" && (
                          <p className="text-[11px] text-emerald-700 mt-0.5 flex items-center gap-1">
                            <Check className="size-3" /> Terunggah
                          </p>
                        )}
                        {status === "tunggu" && (
                          <p className="text-[11px] text-muted-foreground mt-0.5">Menunggu giliran</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setHapusVid(vid)}
                        disabled={locked}
                        className="size-8 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                        title={`Hapus video ${vid.name}`}
                        aria-label={`Hapus video ${vid.name}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>

                    {buka && vid.previewUrl && (
                      <div className="bg-black flex justify-center">
                        <video
                          src={vid.previewUrl}
                          controls
                          playsInline
                          autoPlay
                          className="w-full max-w-[18rem] sm:max-w-[20rem] max-h-[75vh] object-contain"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="border-t border-border pt-3 sm:pt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {videos.length} video
          {videos.length > 0 && <> · total {formatDur(totalDetik)}</>}
        </span>
        {siap && (
          <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
            <CheckCircle2 className="size-3.5" />
            Siap dikirim
          </span>
        )}
      </CardFooter>

      <AlertDialog open={!!hapusVid} onOpenChange={(v) => !v && setHapusVid(null)}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base">Keluarkan video ini?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              <b className="break-all">{hapusVid?.name}</b> dikeluarkan dari daftar. File di
              perangkatmu tidak ikut terhapus, jadi bisa dipilih lagi kapan saja.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-0">
            <AlertDialogCancel className="text-sm h-10 cursor-pointer w-full sm:w-auto">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (hapusVid) onRemoveVideo(hapusVid.id);
                setHapusVid(null);
              }}
              className="text-sm h-10 bg-destructive text-white hover:bg-destructive/90 cursor-pointer w-full sm:w-auto"
            >
              Ya, keluarkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}