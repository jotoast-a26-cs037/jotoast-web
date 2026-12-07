import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import MascotLoader from "@/components/MascotLoader";
import { PanduanButton } from "@/components/PanduanSlides";
import { getContent, retryContent } from "@/lib/contentApi";

const POLL_MS = 3000;

const STEPS = [
  { title: "Waiting", label: "Menunggu Antrean Server", desc: "Video sudah diunggah dan menunggu giliran dianalisis" },
  { title: "Processing", label: "Analisis AI Gemini", desc: "AI memilih momen terbaik dan menulis naskah serta caption" },
  { title: "Success", label: "Selesai", desc: "Konsep editing, naskah, dan caption siap ditinjau" },
];
const STEP_INDEX = { menunggu: 0, memproses: 1, berhasil: 2 };

export default function ProcessStatusPage() {
  const navigate = useNavigate();
  const [contentId] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("currentContentJob") || "{}").id || null;
    } catch {
      return null;
    }
  });
  const [status, setStatus] = useState("menunggu");
  const [progress, setProgress] = useState(10);
  const [errorMsg, setErrorMsg] = useState("");
  const [pollKey, setPollKey] = useState(0);
  const failCount = useRef(0);

  useEffect(() => {
    if (!contentId) return;
    let cancelled = false;
    let timer;

    const tick = async () => {
      try {
        const item = await getContent(contentId);
        if (cancelled) return;
        failCount.current = 0;
        setStatus(item.status);
        setProgress(item.progress ?? 0);
        if (item.status === "berhasil") {
          navigate("/result");
          return;
        }
        if (item.status === "gagal") {
          setErrorMsg(item.error?.message || "Analisis video gagal.");
          return;
        }
      } catch {
        if (cancelled) return;
        failCount.current += 1;
        if (failCount.current >= 5) {
          setStatus("gagal");
          setErrorMsg("Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.");
          return;
        }
      }
      timer = setTimeout(tick, POLL_MS);
    };

    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [contentId, pollKey, navigate]);

  const handleRetry = async () => {
    try {
      await retryContent(contentId);
    } catch {
      // bila server tidak terjangkau, polling ulang tetap dicoba
    }
    failCount.current = 0;
    setErrorMsg("");
    setStatus("menunggu");
    setProgress(10);
    setPollKey((k) => k + 1);
  };

  if (!contentId) {
    return (
      <div className="max-w-md mx-auto text-center flex flex-col gap-3 py-10">
        <p className="text-sm text-muted-foreground">Belum ada konten yang sedang diproses.</p>
        <Button onClick={() => navigate(-1)} className="cursor-pointer">Kembali</Button>
      </div>
    );
  }

  const isFailed = status === "gagal";
  const currentStepIndex = STEP_INDEX[status] ?? 0;

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <div className="text-center flex flex-col items-center gap-1.5">
        <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
          FR-04 Status Pemrosesan AI
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
          {isFailed ? "Pemrosesan Terkendala" : "AI Sedang Memproses Konten Anda"}
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
          {isFailed
            ? "Terjadi kendala saat memproses. Anda dapat mengulang proses."
            : "Halaman ini memperbarui status secara otomatis. Anda tidak perlu memuat ulang halaman."}
        </p>
      </div>

      <Card className="border-border shadow-md">
        <CardContent className="pt-6 flex flex-col gap-6">
          {isFailed ? (
            <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-800 flex flex-col gap-2.5 animate-in fade-in">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <AlertCircle className="size-5 text-red-600 shrink-0" />
                <span>Pemrosesan gagal</span>
              </div>
              <p className="text-xs text-red-700 leading-relaxed">{errorMsg}</p>
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRetry}
                  className="text-xs bg-white text-red-700 border-red-300 hover:bg-red-50 cursor-pointer h-9"
                >
                  <RefreshCw className="size-3.5 mr-1" />
                  Coba Lagi (Retry)
                </Button>
              </div>
            </div>
          ) : (
            <>
              <MascotLoader />
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-foreground flex items-center gap-2">
                    <RefreshCw className="size-3.5 text-primary animate-spin" />
                    Status: {STEPS[currentStepIndex].label}
                  </span>
                  <span className="text-primary font-bold">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2.5" />
              </div>

              <div className="flex flex-col gap-3 pt-2">
                {STEPS.map((step, idx) => {
                  const isDone = idx < currentStepIndex;
                  const isCurrent = idx === currentStepIndex;
                  return (
                    <div
                      key={step.title}
                      className={`flex items-start gap-3.5 p-3 sm:p-3.5 rounded-xl border transition-all ${
                        isCurrent
                          ? "bg-primary/5 border-primary/40 shadow-2xs"
                          : isDone
                          ? "bg-muted/50 border-border opacity-90"
                          : "border-transparent opacity-40"
                      }`}
                    >
                      <div
                        className={`size-7 sm:size-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                          isDone
                            ? "bg-emerald-600 text-white"
                            : isCurrent
                            ? "bg-primary text-primary-foreground animate-pulse"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="size-4" /> : idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs sm:text-sm font-bold text-foreground">{step.label}</p>
                          {isCurrent && (
                            <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary border-transparent">
                              Aktif
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-center">
                <PanduanButton akhirLabel="Mengerti" className="text-xs text-primary" />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}