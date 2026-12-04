import Joi from "joi";

export const loginSchema = Joi.object({
  identifier: Joi.string()
    .trim()
    .required()
    .messages({
      "string.empty": "Username tidak boleh kosong",
      "any.required": "Username wajib diisi",
    }),
  password: Joi.string()
    .required()
    .messages({
      "string.empty": "Kata sandi tidak boleh kosong",
      "any.required": "Kata sandi wajib diisi",
    }),
  rememberMe: Joi.boolean().optional(),
});