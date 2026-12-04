import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { Sparkles, RefreshCw, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PresetSelector } from "@/components/content/PresetSelector";
import { ProductInfoForm } from "@/components/content/ProductInfoForm";
import { VideoUploadSection } from "@/components/content/VideoUploadSection";
import { contentSchema } from "@/validations/contentSchema";
import { JOTOAST_PRESETS } from "@/data/mockData";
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
            contentType: parsed.contentType || "Review Menu & Mukbang",
            platform: parsed.platform || "Instagram & TikTok",
            videoStyle: parsed.videoStyle || "Estetik & Cinematic",
          };
        }
      }
    } catch {
      // fallback to default mock if parse fails
    }
    return {
      productName: "JoToast Beef Egg Mayo Supreme",
      description:
        "Roti panggang tebal dengan olesan mentega gurih, isian potongan beef patty berbumbu lada hitam, telur mata sapi lembut, keju leleh, dan siraman saus creamy mayo rahasia khas JoToast.",
      promotionGoal:
        "Meningkatkan antusiasme menu sarapan & paket bundling kopi untuk pengguna Instagram dan TikTok.",
      contentType: "Review Menu & Mukbang",
      platform: "Instagram & TikTok",
      videoStyle: "Estetik & Cinematic",
    };
  });

  const [errors, setErrors] = useState({});
  const [videos, setVideos] = useState([]);
  const [videoError, setVideoError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activePreset, setActivePreset] = useState("toast-beef-egg");

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (submitTimerRef.current) {
        clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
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
    setActivePreset(preset.id);
    setFormData({
      productName: preset.productName,
      description: preset.description,
      promotionGoal: preset.promotionGoal,
      contentType: preset.contentType,
      platform: preset.platform,
      videoStyle: preset.videoStyle,
    });
    setErrors({});
  };

  // Handle Mock File Selection
  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ""; // supaya file yang sama bisa dipilih lagi
    if (!files.length) return;

    setVideoError("");
    const newVideos = await Promise.all(
      files.map(async (file, idx) => {
        const meta = await readVideoMeta(file);
        return {
          id: `uploaded-${Date.now()}-${idx}`,
          file, // file asli, dipakai saat submit
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          durationSeconds: meta.durationSeconds,
          duration: formatDuration(meta.durationSeconds),
          resolution: meta.width ? `${meta.width}x${meta.height}` : "-",
          status: "ready",
          progress: 100,
        };
      })
    );
    setVideos((prev) => [...prev, ...newVideos]);
  };
  // Remove Video from list
  const handleRemoveVideo = (id) => {
    setVideos((prev) => prev.filter((v) => v.id !== id));
  };

  // Add sample demo video if list is empty
  const handleAddSampleVideo = () => {
    setVideoError("Video contoh tidak tersedia. Unggah video asli dari perangkat.");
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
    if (videos.length > 5) {
      setVideoError("Maksimal 5 video per konten.");
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const keys = [];
      for (const v of videos) {
        keys.push(await uploadVideo(v.file, v.durationSeconds));
      }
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
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setVideos([]);
    setFormData({
      productName: "",
      description: "",
      promotionGoal: "",
      contentType: "Review Menu & Mukbang",
      platform: "Instagram & TikTok",
      videoStyle: "Estetik & Cinematic",
    });
    setErrors({});
    setVideoError("");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header & Preset Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center justify-center size-6 rounded-md bg-primary/10 text-primary">
              <Sparkles className="size-3.5" />
            </span>
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              AI Content Generator
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Buat Konten Promosi Baru
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Lengkapi data produk dan unggah video mentah untuk dianalisis dan dirakit oleh AI menjadi video vertikal 9:16.
          </p>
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
          />
        </div>

        {/* Right Column: Unggah Video Mentah (FR-03) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <VideoUploadSection
            videos={videos}
            videoError={videoError}
            onFileSelect={handleFileSelect}
            onAddSampleVideo={handleAddSampleVideo}
            onRemoveVideo={handleRemoveVideo}
          />
        </div>

        {/* Full-width Bottom Action Bar */}
        <div className="lg:col-span-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Sparkles className="size-4 text-amber-500 shrink-0" />
            <span className="text-xs">
              AI akan menganalisis visual video, menulis naskah, dan merender video vertikal 9:16.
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
                  <span>Memulai Proses...</span>
                </>
              ) : (
                <>
                  <span>Mulai Buat Konten AI</span>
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
