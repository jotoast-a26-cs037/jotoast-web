import Joi from "joi";

export const contentSchema = Joi.object({
  productName: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .required()
    .messages({
      "string.empty": "Nama menu wajib diisi",
      "string.min": "Nama menu minimal 3 karakter",
      "string.max": "Nama menu maksimal 100 karakter",
      "any.required": "Nama menu wajib diisi",
    }),
  description: Joi.string()
    .trim()
    .min(20)
    .max(500)
    .required()
    .messages({
      "string.empty": "Deskripsi wajib diisi. Ceritakan rasa, tekstur, atau bahan khasnya.",
      "string.min": "Deskripsi terlalu singkat. Tulis minimal 20 karakter agar AI punya bahan.",
      "string.max": "Deskripsi maksimal 500 karakter.",
      "any.required": "Deskripsi produk wajib diisi",
    }),
  promotionGoal: Joi.string()
    .trim()
    .min(5)
    .max(200)
    .required()
    .messages({
      "string.empty": "Tujuan promosi wajib diisi. Pilih salah satu atau tulis sendiri.",
      "string.min": "Tujuan promosi minimal 5 karakter",
      "string.max": "Tujuan promosi maksimal 200 karakter.",
      "any.required": "Tujuan promosi wajib diisi",
    }),
  contentType: Joi.string()
    .required()
    .messages({
      "string.empty": "Silakan pilih jenis konten",
      "any.required": "Silakan pilih jenis konten",
    }),
  platform: Joi.string()
    .required()
    .messages({
      "string.empty": "Silakan pilih platform target",
      "any.required": "Silakan pilih platform target",
    }),
  videoStyle: Joi.string()
    .required()
    .messages({
      "string.empty": "Silakan pilih gaya video",
      "any.required": "Silakan pilih gaya video",
    }),
});
