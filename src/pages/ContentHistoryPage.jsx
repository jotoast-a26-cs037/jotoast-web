import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  Search,
  Film,
  Download,
  ExternalLink,
  Plus,
  Calendar,
  Inbox,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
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
} from "@/components/ui/alert-dialog";
import { listContents, deleteContent, apiErrorMessage } from "@/lib/contentApi";

const STATUS_BADGE = {
  berhasil: { label: "Selesai", cls: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  memproses: { label: "Diproses", cls: "text-amber-700 bg-amber-50 border-amber-200" },
  menunggu: { label: "Menunggu", cls: "text-amber-700 bg-amber-50 border-amber-200" },
  gagal: { label: "Gagal", cls: "text-red-700 bg-red-50 border-red-200" },
};

const formatDuration = (s) => {
  const t = Math.round(s || 0);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-";

const durationOf = (item) => {
  const c = item.editingConcept;
  if (!c) return 0;
  if (c.totalDurationSeconds) return c.totalDurationSeconds;
  return (c.clips ?? []).reduce(
    (sum, x) => sum + Math.max((x.endSeconds ?? 0) - (x.startSeconds ?? 0), 0),
    0
  );
};

// Thumbnail: frame awal video. Video baru dimuat saat kartu mendekati layar,
// supaya puluhan kartu tidak memuat video sekaligus.
function Thumbnail({ item, siap }) {
  const ref = useRef(null);
  const [dekat, setDekat] = useState(false);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || dekat) return;
    if (typeof IntersectionObserver === "undefined") {
      setDekat(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setDekat(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [dekat]);

  const tampilVideo = siap && dekat && !gagal;

  return (
    <div ref={ref} className="absolute inset-0 bg-muted flex items-center justify-center">
      {tampilVideo ? (
        <video
          src={`${item.videoUrl}#t=0.1`}
          preload="metadata"
          muted
          playsInline
          tabIndex={-1}
          aria-hidden="true"
          onError={() => setGagal(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Film className="size-8" />
          {!siap && (
            <span className="text-[11px]">
              {item.status === "gagal" ? "Video gagal dibuat" : "Video belum tersedia"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default function ContentHistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancelled = false;
    listContents()
      .then((res) => {
        if (!cancelled) setItems(res.items ?? []);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(apiErrorMessage(err, "Gagal memuat riwayat konten."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return items.filter((item) =>
      (item.input?.productName ?? "").toLowerCase().includes(term)
    );
  }, [items, searchTerm]);

  const handleDelete = async (id) => {
    try {
      await deleteContent(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setNotice(apiErrorMessage(err, "Gagal menghapus konten."));
    }
    setDeleteTarget(null);
  };

  const handleDownload = (item) => {
    const ready =
      item.status === "berhasil" && item.videoUrl && !item.videoUrl.includes("example.invalid");
    if (!ready) {
      setNotice("Video hasil render belum tersedia. Fitur render sedang dikerjakan.");
      return;
    }
    window.open(item.videoUrl, "_blank", "noopener");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Riwayat Video
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Semua video promosi yang pernah kamu buat. Buka detail, unduh, atau hapus.
          </p>
        </div>

        <Link to="/create" className="w-full sm:w-auto">
          <Button size="sm" className="gap-1.5 h-10 sm:h-9 text-xs font-semibold cursor-pointer w-full sm:w-auto">
            <Plus className="size-4" />
            <span>Buat Baru</span>
          </Button>
        </Link>
      </div>

      {notice && (
        <div className="flex items-center gap-2 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-800">
          <AlertCircle className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex items-center gap-3 bg-white p-2 sm:p-2.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari berdasarkan nama menu/konten..."
            className="pl-9 h-10 sm:h-9 text-xs border-0 shadow-none focus-visible:ring-0"
          />
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 border-l border-slate-200 pl-3">
          <span>{filtered.length} video</span>
        </div>
      </div>

      {/* Daftar */}
      {loading ? (
        <div className="min-h-[30vh] flex items-center justify-center text-xs text-slate-500">
          Memuat riwayat...
        </div>
      ) : loadError ? (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-6 text-center text-xs text-red-700">{loadError}</CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="border-slate-200/80 shadow-xs">
          <CardContent className="py-16 flex flex-col items-center justify-center text-center gap-3">
            <div className="size-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <Inbox className="size-7" />
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">Belum Ada Riwayat Konten</p>
              <p className="text-xs text-slate-500 max-w-sm mt-0.5">
                Mulai unggah video mentah produk Jotoast Anda untuk menghasilkan konten promosi AI pertama.
              </p>
            </div>
            <Link to="/create" className="pt-2">
              <Button size="sm" className="gap-1.5 text-xs cursor-pointer h-10 px-5">
                <Plus className="size-3.5" />
                <span>Buat Konten Pertama</span>
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filtered.map((item) => {
            const badge = STATUS_BADGE[item.status] ?? STATUS_BADGE.menunggu;
            return (
              <Card
                key={item.id}
                className="group border-slate-200/80 hover:border-primary/50 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col"
              >
                <Link
                  to={`/history/${item.id}`}
                  className="relative block aspect-[3/4] w-full overflow-hidden"
                  aria-label={`Buka detail ${item.input?.productName}`}
                >
                  <Thumbnail
                    item={item}
                    siap={
                      item.status === "berhasil" &&
                      !!item.videoUrl &&
                      !item.videoUrl.includes("example.invalid")
                    }
                  />
                  <div className="absolute top-2.5 right-2.5">
                    <Badge variant="secondary" className="text-[10px] bg-black/60 text-white border-0 font-medium">
                      {formatDuration(durationOf(item))}
                    </Badge>
                  </div>
                  <div className="absolute bottom-2.5 left-2.5">
                    <Badge variant="secondary" className="text-[10px] bg-black/60 text-white border-0 font-normal capitalize">
                      {item.input?.platform}
                    </Badge>
                  </div>
                </Link>

                <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3 text-slate-400" />
                        {formatDate(item.createdAt)}
                      </span>
                      <Badge variant="outline" className={`text-[9px] py-0 ${badge.cls}`}>
                        {badge.label}
                      </Badge>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
                      {item.input?.productName}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      Gaya: <span className="font-medium text-slate-700">{item.input?.videoStyle}</span>
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(item)}
                      className="text-xs text-slate-600 hover:text-slate-900 h-8 gap-1 px-2 cursor-pointer"
                      title="Unduh Video"
                    >
                      <Download className="size-3.5" />
                      <span className="inline">Unduh</span>
                    </Button>

                    <div className="flex items-center gap-1.5">
                      <Link to={`/history/${item.id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs h-8 gap-1 text-primary border-primary/30 hover:bg-primary/5 cursor-pointer"
                        >
                          <span>Detail</span>
                          <ExternalLink className="size-3" />
                        </Button>
                      </Link>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget(item)}
                        className="size-8 p-0 rounded-lg text-slate-400 hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                        title={`Hapus riwayat ${item.input?.productName}`}
                        aria-label={`Hapus riwayat ${item.input?.productName}`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Dialog konfirmasi hapus */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base text-slate-900">
              Hapus Riwayat Konten?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-slate-500">
              Apakah Anda yakin ingin menghapus <b>"{deleteTarget?.input?.productName}"</b> dari riwayat? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2 sm:gap-0">
            <AlertDialogCancel
              onClick={() => setDeleteTarget(null)}
              className="text-xs h-9 cursor-pointer w-full sm:w-auto"
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && handleDelete(deleteTarget.id)}
              className="text-xs h-9 bg-destructive text-white hover:bg-destructive/90 cursor-pointer w-full sm:w-auto"
            >
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}