import Joi from "joi";

export const loginSchema = Joi.object({
  identifier: Joi.string()
    .trim()
    .required()
    .messages({
      "string.empty": "Nama pengguna belum diisi",
      "any.required": "Nama pengguna belum diisi",
    }),
  password: Joi.string()
    .required()
    .messages({
      "string.empty": "Kata sandi belum diisi",
      "any.required": "Kata sandi belum diisi",
    }),
  rememberMe: Joi.boolean().optional(),
});