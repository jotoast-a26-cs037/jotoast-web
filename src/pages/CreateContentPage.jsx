import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { Sparkles, RefreshCw, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PanduanButton } from "@/components/PanduanSlides";
import { PresetSelector } from "@/components/content/PresetSelector";
import { ProductInfoForm } from "@/components/content/ProductInfoForm";
import { VideoUploadSection } from "@/components/content/VideoUploadSection";
import { contentSchema } from "@/validations/contentSchema";
import { JOTOAST_PRESETS } from "@/data/mockData";
import { TUJUAN_PROMOSI, cariMenu } from "@/data/menuJotoast";
import {
  readVideoMeta,
  uploadVideo,
  createContent,
  apiErrorMessage,
} from "@/lib/contentApi";

const formatDuration = (s) => {
  if (!s) return "--:--";
  const t = Math.round(s);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

// Samakan dengan MAX_UPLOAD_MB di .env API.
const MAKS_UKURAN_MB = 100;
const MAKS_KLIP = 5;
const FORMAT_OK = ["video/mp4", "video/quicktime", "video/webm"];

// API hanya punya "instagram" atau "tiktok", jadi "Instagram & TikTok" tidak dipakai lagi.
const normPlatform = (p) => {
  const v = String(p || "").toLowerCase();
  return v.includes("tiktok") && !v.includes("instagram") ? "TikTok" : "Instagram Reels";
};

const KOSONG = {
  productName: "",
  description: "",
  promotionGoal: "",
  contentType: "Rekomendasi Menu Favorit",
  platform: "Instagram Reels",
  videoStyle: "Estetik & Cinematic",
};

export default function CreateContentPage() {
  const navigate = useNavigate();
  const submitTimerRef = useRef(null);

  // Form State (initialized with preset or variation payload from session)
  const [formData, setFormData] = useState(() => {
    try {
      const savedJob = sessionStorage.getItem("currentContentJob");
      if (savedJob) {
        const parsed = JSON.parse(savedJob);
        // If coming from "Buat Variasi Konten" (does not have startedAt timestamp)
        if (parsed.productName && !parsed.startedAt) {
          sessionStorage.removeItem("currentContentJob");
          return {
            productName: parsed.productName,
            description: parsed.description || "",
            promotionGoal: parsed.promotionGoal || "",
            contentType: parsed.contentType || "Rekomendasi Menu Favorit",
            platform: normPlatform(parsed.platform),
            videoStyle: parsed.videoStyle || "Estetik & Cinematic",
          };
        }
      }
    } catch {
      // fallback to default mock if parse fails
    }
    return { ...KOSONG };
  });

  const [errors, setErrors] = useState({});
  const [videos, setVideos] = useState([]);
  const [videoError, setVideoError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadState, setUploadState] = useState(null);
  const urlsRef = useRef(new Set());
  const [activePreset, setActivePreset] = useState(null);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (submitTimerRef.current) {
        clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  // Lepas semua URL pratinjau saat halaman ditutup
  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  // Peringatan kalau halaman ditutup saat unggah berjalan
  useEffect(() => {
    if (!isSubmitting) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isSubmitting]);

  const lepasUrl = useCallback((url) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    urlsRef.current.delete(url);
  }, []);

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Validasi satu kolom saat ditinggalkan
  const handleBlur = (name) => {
    const { error } = contentSchema.extract(name).validate(formData[name]);
    setErrors((prev) => ({ ...prev, [name]: error ? error.details[0].message : "" }));
  };

  // Handle Select Changes
  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Load Preset Menu JoToast
  const applyPreset = (preset) => {
    // Klik preset yang sedang aktif = kosongkan lagi formulir.
    if (activePreset === preset.id) {
      setActivePreset(null);
      setFormData({ ...KOSONG });
      setErrors({});
      return;
    }
    setActivePreset(preset.id);
    setFormData({
      productName: preset.productName,
      description: preset.description,
      promotionGoal: preset.promotionGoal,
      contentType: preset.contentType,
      platform: normPlatform(preset.platform),
      videoStyle: preset.videoStyle,
    });
    setErrors({});
  };

  // Pilih saran nama produk dari daftar menu
  const handlePickMenu = (menu) => {
    setActivePreset(null);
    setFormData((prev) => ({ ...prev, productName: menu.nama }));
    setErrors((prev) => ({ ...prev, productName: "" }));
  };

  // Pilih tujuan promosi lewat chip (mengisi kolom, tetap bisa diedit)
  const handlePickGoal = (tujuan) => {
    // Tujuan promosi ikut menentukan jenis konten (masih bisa diubah di Pengaturan lanjutan)
    setFormData((prev) => ({
      ...prev,
      promotionGoal: tujuan.value,
      contentType: tujuan.jenisKonten || prev.contentType,
    }));
    setErrors((prev) => ({ ...prev, promotionGoal: "" }));
  };

  // Validasi dan tambah file (dari pilih file maupun geser-lepas)
  const addFiles = async (files) => {
    if (!files.length || isSubmitting) return;
    const pesan = [];
    const diterima = [];
    let sisa = MAKS_KLIP - videos.length;

    for (const file of files) {
      const ada =
        videos.some((v) => v.name === file.name && v.file.size === file.size) ||
        diterima.some((f) => f.name === file.name && f.size === file.size);
      if (ada) {
        pesan.push(`${file.name}: sudah ada di daftar.`);
      } else if (!FORMAT_OK.includes(file.type)) {
        pesan.push(`${file.name}: format tidak didukung. Pakai MP4 atau MOV.`);
      } else if (file.size > MAKS_UKURAN_MB * 1024 * 1024) {
        pesan.push(`${file.name}: terlalu besar (maksimal ${MAKS_UKURAN_MB} MB).`);
      } else if (sisa <= 0) {
        pesan.push(`${file.name}: melebihi batas ${MAKS_KLIP} klip.`);
      } else {
        diterima.push(file);
        sisa -= 1;
      }
    }

    const baru = await Promise.all(
      diterima.map(async (file, idx) => {
        const meta = await readVideoMeta(file);
        const previewUrl = meta.durationSeconds ? URL.createObjectURL(file) : null;
        if (previewUrl) urlsRef.current.add(previewUrl);
        let warning = "";
        if (!meta.durationSeconds) {
          warning = "Pratinjau tidak tersedia di browser ini, tapi video tetap bisa dikirim.";
        } else if (meta.width > meta.height) {
          warning = "Video ini mendatar, jadi bagian kiri dan kanan bisa terpotong.";
        }
        return {
          id: `uploaded-${Date.now()}-${idx}`,
          file, // file asli, dipakai saat submit
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          durationSeconds: meta.durationSeconds,
          duration: formatDuration(meta.durationSeconds),
          resolution: meta.width ? `${meta.width}x${meta.height}` : "-",
          previewUrl,
          warning,
        };
      })
    );

    setVideos((prev) => [...prev, ...baru]);
    setVideoError(pesan.join("\n"));
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ""; // supaya file yang sama bisa dipilih lagi
    addFiles(files);
  };

  const handleRemoveVideo = (id) => {
    setVideos((prev) => {
      lepasUrl(prev.find((v) => v.id === id)?.previewUrl);
      return prev.filter((v) => v.id !== id);
    });
    setVideoError("");
  };

  // Submit Handler with Joi validation
  const handleSubmit = async (e) => {
    e.preventDefault();
    setVideoError("");

    const { error } = contentSchema.validate(formData, { abortEarly: false });
    if (error) {
      const validationErrors = {};
      error.details.forEach((item) => {
        validationErrors[item.path[0]] = item.message;
      });
      setErrors(validationErrors);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (videos.length === 0) {
      setVideoError("Minimal unggah 1 video mentah untuk dianalisis oleh AI.");
      return;
    }
    if (videos.length > MAKS_KLIP) {
      setVideoError(`Maksimal ${MAKS_KLIP} video per konten.`);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const keys = [];
      for (let i = 0; i < videos.length; i++) {
        const v = videos[i];
        setUploadState({ current: i + 1, total: videos.length, percent: 0 });
        keys.push(
          await uploadVideo(v.file, v.durationSeconds, (percent) =>
            setUploadState({ current: i + 1, total: videos.length, percent })
          )
        );
      }
      setUploadState(null);
      const { id } = await createContent(formData, keys);
      sessionStorage.setItem(
        "currentContentJob",
        JSON.stringify({
          ...formData,
          id,
          videoCount: videos.length,
          startedAt: new Date().toISOString(),
        })
      );
      navigate("/process");
    } catch (err) {
      setVideoError(
        apiErrorMessage(err, "Gagal mengirim konten. Pastikan server API berjalan.")
      );
    } finally {
      setUploadState(null);
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    videos.forEach((v) => lepasUrl(v.previewUrl));
    setVideos([]);
    setActivePreset(null);
    setFormData({ ...KOSONG });
    setErrors({});
    setVideoError("");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header & Preset Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            Buat Video Promosi Baru
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Ceritakan produkmu, unggah video mentah dari dapur, lalu biarkan AI merakitnya jadi Reels atau TikTok siap posting.
          </p>
          <PanduanButton
            akhirLabel="Mengerti, mulai"
            className="mt-2 text-xs text-primary"
          />
        </div>

        {/* Quick Menu Preset Picker */}
        <PresetSelector
          presets={JOTOAST_PRESETS}
          activePreset={activePreset}
          onSelectPreset={applyPreset}
        />
      </div>

      {/* Main Grid: Form (FR-02) & Upload (FR-03) */}
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form Informasi Produk (FR-02) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <ProductInfoForm
            formData={formData}
            errors={errors}
            onInputChange={handleInputChange}
            onSelectChange={handleSelectChange}
            menuSuggestions={cariMenu(formData.productName)}
            onPickMenu={handlePickMenu}
            goalOptions={TUJUAN_PROMOSI}
            onPickGoal={handlePickGoal}
            onFieldBlur={handleBlur}
          />
        </div>

        {/* Right Column: Unggah Video Mentah (FR-03) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <VideoUploadSection
            videos={videos}
            videoError={videoError}
            onFileSelect={handleFileSelect}
            onFilesDropped={addFiles}
            onRemoveVideo={handleRemoveVideo}
            uploadState={uploadState}
            locked={isSubmitting}
          />
        </div>

        {/* Full-width Bottom Action Bar */}
        <div className="lg:col-span-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card shadow-xs">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="size-4 text-primary shrink-0" />
            <span className="text-xs">
              AI akan menonton videomu, menulis naskah, dan merakit video vertikal siap posting.
            </span>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetForm}
              className="text-xs h-11 sm:h-10 px-4 cursor-pointer w-full sm:w-auto"
            >
              Reset
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 sm:h-10 px-6 gap-2 text-xs font-semibold shadow-md shadow-primary/25 cursor-pointer w-full sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="size-4 animate-spin" />
                  <span>
                    {uploadState
                      ? `Mengunggah video ${uploadState.current} dari ${uploadState.total} (${uploadState.percent}%)`
                      : "Menyiapkan..."}
                  </span>
                </>
              ) : (
                <>
                  <span>Mulai Buat Video</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
