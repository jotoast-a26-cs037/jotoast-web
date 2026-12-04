import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  UtensilsCrossed,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { axiosInstance } from "@/lib/axios";
import { loginSchema } from "@/validations/loginSchema";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    rememberMe: false,
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Remove error message for the field being changed
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (errorMessage) setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    // Form Validation with Joi
    const { error } = loginSchema.validate(formData, { abortEarly: false });
    if (error) {
      const validationErrors = {};
      error.details.forEach((item) => {
        validationErrors[item.path[0]] = item.message;
      });
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const response = await axiosInstance.post("/auth/login", {
        identifier: formData.identifier.trim(),
        password: formData.password,
      });

      const store = formData.rememberMe ? localStorage : sessionStorage;
      if (response.data?.token) {
        store.setItem("token", response.data.token);
        store.setItem(
          "user",
          JSON.stringify(response.data.user ?? { name: formData.identifier.trim() })
        );
      }

      setSuccessMessage("Login berhasil! Mengalihkan...");
      setTimeout(() => {
        navigate("/create");
      }, 600);
    } catch (err) {
      const message =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        "Gagal masuk. Periksa kembali username dan kata sandi Anda.";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-amber-50/70 via-slate-50 to-orange-50/40">
      {/* Background Decorative Blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-orange-200/30 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* App Branding */}
        <div className="mb-6 flex flex-col items-center text-center">
          <Link
            to="/"
            className="group mb-2 flex items-center justify-center size-14 rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform duration-200 group-hover:scale-105"
          >
            <UtensilsCrossed className="size-7 transition-transform group-hover:rotate-12" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            JoToast
          </h1>
          <p className="text-xs font-semibold text-primary tracking-wider uppercase">
            Taste the Joy of Every Bite
          </p>
        </div>

        {/* Card Form */}
        <Card className="border-slate-200/80 shadow-xl shadow-amber-900/5">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl sm:text-2xl font-bold text-slate-800">
              Selamat Datang Kembali
            </CardTitle>
            <CardDescription className="text-sm text-slate-500">
              Masuk untuk melanjutkan ke akun JoToast Anda
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Feedback Notifications */}
            {errorMessage && (
              <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/80 p-3 text-sm text-red-700 animate-in fade-in">
                <AlertCircle className="size-5 shrink-0 text-red-500 mt-0.5" />
                <div className="flex-1 text-xs sm:text-sm font-medium">
                  {errorMessage}
                </div>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/80 p-3 text-sm text-emerald-700 animate-in fade-in">
                <CheckCircle2 className="size-5 shrink-0 text-emerald-500 mt-0.5" />
                <div className="flex-1 text-xs sm:text-sm font-medium">
                  {successMessage}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              {/* Input Username */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="identifier" className="text-xs sm:text-sm font-medium text-slate-700">
                  Username
                </Label>
                <div className="relative">
                  <Mail className={cn("absolute left-3 top-1/2 -translate-y-1/2 size-4 transition-colors", errors.identifier ? "text-destructive" : "text-slate-400")} />
                  <Input
                    id="identifier"
                    name="identifier"
                    type="text"
                    placeholder="Username pemilik"
                    value={formData.identifier}
                    onChange={handleChange}
                    aria-invalid={!!errors.identifier}
                    className={cn(
                      "pl-9 py-5 text-sm transition-colors",
                      errors.identifier && "border-destructive focus-visible:ring-destructive/30"
                    )}
                    autoComplete="username"
                  />
                </div>
                {errors.identifier && (
                  <p className="text-xs text-destructive font-medium flex items-center gap-1.5 mt-1 animate-in fade-in">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{errors.identifier}</span>
                  </p>
                )}
              </div>

              {/* Input Password */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs sm:text-sm font-medium text-slate-700">
                    Kata Sandi
                  </Label>
                  <a
                    href="#forgot"
                    onClick={(e) => {
                      e.preventDefault();
                      alert("Silakan hubungi administrator atau gunakan menu reset kata sandi.");
                    }}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Lupa kata sandi?
                  </a>
                </div>
                <div className="relative">
                  <Lock className={cn("absolute left-3 top-1/2 -translate-y-1/2 size-4 transition-colors", errors.password ? "text-destructive" : "text-slate-400")} />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Kata sandi"
                    value={formData.password}
                    onChange={handleChange}
                    aria-invalid={!!errors.password}
                    className={cn(
                      "pl-9 py-5 pr-10 text-sm transition-colors",
                      errors.password && "border-destructive focus-visible:ring-destructive/30"
                    )}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive font-medium flex items-center gap-1.5 mt-1 animate-in fade-in">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{errors.password}</span>
                  </p>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center gap-2.5 pt-1">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary focus:ring-offset-0 cursor-pointer"
                />
                <label
                  htmlFor="rememberMe"
                  className="text-xs text-slate-600 select-none cursor-pointer"
                >
                  Ingat saya di perangkat ini
                </label>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 text-sm font-medium shadow-md shadow-primary/20 hover:shadow-lg transition-all cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Sedang Masuk...</span>
                  </>
                ) : (
                  <span>Masuk</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
