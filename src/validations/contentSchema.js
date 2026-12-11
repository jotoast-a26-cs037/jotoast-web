import Joi from "joi";

export const contentSchema = Joi.object({
  productName: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .required()
    .messages({
      "string.empty": "Nama menu belum diisi. Pilih dari daftar atau ketik sendiri.",
      "string.min": "Nama menu terlalu pendek, tulis minimal 3 huruf.",
      "string.max": "Nama menu terlalu panjang, maksimal 100 huruf.",
      "any.required": "Nama menu belum diisi. Pilih dari daftar atau ketik sendiri.",
    }),
  description: Joi.string()
    .trim()
    .min(20)
    .max(500)
    .required()
    .messages({
      "string.empty": "Ceritanya belum diisi. Sebut rasa, tekstur, atau bahan khasnya.",
      "string.min": "Ceritanya masih terlalu singkat. Tulis minimal 20 huruf supaya AI punya bahan.",
      "string.max": "Ceritanya terlalu panjang, maksimal 500 huruf.",
      "any.required": "Ceritanya belum diisi. Sebut rasa, tekstur, atau bahan khasnya.",
    }),
  promotionGoal: Joi.string()
    .trim()
    .min(5)
    .max(200)
    .required()
    .messages({
      "string.empty": "Pilih salah satu tujuan promosi.",
      "string.min": "Pilih salah satu tujuan promosi.",
      "string.max": "Pilih salah satu tujuan promosi.",
      "any.required": "Pilih salah satu tujuan promosi.",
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
