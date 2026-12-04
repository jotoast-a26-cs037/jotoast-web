import axios from "axios";
import { axiosInstance } from "@/lib/axios";

// API hanya menerima "instagram" atau "tiktok". Pilihan ganda di UI dipetakan ke salah satunya.
export function toApiPlatform(label) {
  const v = String(label || "").toLowerCase();
  if (v.includes("tiktok") && !v.includes("instagram")) return "tiktok";
  return "instagram";
}

// Membaca durasi dan resolusi video langsung dari file di browser.
export function readVideoMeta(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    const finish = (meta) => {
      URL.revokeObjectURL(url);
      resolve(meta);
    };
    video.onloadedmetadata = () =>
      finish({
        durationSeconds: Math.round(video.duration * 10) / 10,
        width: video.videoWidth,
        height: video.videoHeight,
      });
    video.onerror = () => finish({ durationSeconds: null, width: 0, height: 0 });
    video.src = url;
  });
}

// presign -> PUT file -> mengembalikan fileKey
export async function uploadVideo(file, durationSeconds, onProgress) {
  const contentType = file.type || "video/mp4";
  const { data: presign } = await axiosInstance.post("/uploads/presign", {
    filename: file.name,
    contentType,
    sizeBytes: file.size,
    ...(durationSeconds ? { durationSeconds } : {}),
  });
  // axios polos (bukan axiosInstance) agar header Authorization tidak ikut terkirim
  await axios.put(presign.uploadUrl, file, {
    headers: { "Content-Type": contentType },
    timeout: 0,
    onUploadProgress: (e) => {
      if (e.total && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    },
  });
  return presign.fileKey;
}

export async function createContent(formData, videoKeys) {
  const { data } = await axiosInstance.post("/contents", {
    productName: formData.productName,
    description: formData.description,
    promoGoal: formData.promotionGoal,
    contentType: formData.contentType,
    platform: toApiPlatform(formData.platform),
    videoStyle: formData.videoStyle,
    videoKeys,
  });
  return data; // { id, status }
}

export const getContent = (id) =>
  axiosInstance.get(`/contents/${id}`).then((r) => r.data);

export const retryContent = (id) =>
  axiosInstance.post(`/contents/${id}/retry`).then((r) => r.data);

export function apiErrorMessage(err, fallback) {
  return err?.response?.data?.error?.message || fallback;
}

export const rateContent = (id, rating) =>
  axiosInstance.post(`/contents/${id}/rating`, { rating }).then((r) => r.data);

export const listContents = () =>
  axiosInstance.get("/contents", { params: { limit: 100 } }).then((r) => r.data);

export const deleteContent = (id) =>
  axiosInstance.delete(`/contents/${id}`).then((r) => r.data);