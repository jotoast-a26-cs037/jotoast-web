import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { kelompokMenu } from "@/data/menuJotoast";
import { labelJenisKonten, labelPlatform, labelGayaVideo } from "@/lib/labels";

const MAKS_DESKRIPSI = 500;

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-xs text-destructive font-medium flex items-center gap-1 mt-1">
      <AlertCircle className="size-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export function ProductInfoForm({
  formData,
  errors = {},
  onInputChange,
  onSelectChange,
  menuSuggestions = [],
  onPickMenu,
  goalOptions = [],
  onPickGoal,
  onFieldBlur,
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [aktif, setAktif] = useState(-1);
  const [lanjutan, setLanjutan] = useState(false);

  const listRef = useRef(null);
  const teks = formData.productName;
  const sudahDipilih = kelompokMenu("").some(
    (g) => g.items.some((m) => m.nama.toLowerCase() === teks.trim().toLowerCase())
  );
  // Kalau nama sudah sama persis dengan satu menu, tampilkan seluruh daftar lagi.
  const grup = kelompokMenu(sudahDipilih ? "" : teks);
  const datar = grup.flatMap((g) => g.items);
  const tampil = open && datar.length > 0;

  useEffect(() => {
    if (!tampil || aktif < 0) return;
    listRef.current?.querySelector(`[data-idx="${aktif}"]`)?.scrollIntoView({ block: "nearest" });
  }, [aktif, tampil]);

  const pilih = (menu) => {
    onPickMenu?.(menu);
    setOpen(false);
    setAktif(-1);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      setAktif((i) => Math.min(i + 1, datar.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAktif((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && tampil && aktif >= 0) {
      e.preventDefault();
      pilih(datar[aktif]);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
    }
  };

  const panjangDeskripsi = formData.description.length;

  return (
    <Card className="border-border shadow-xs">
      <CardHeader className="pb-3 border-b border-border">
        <CardTitle className="text-lg font-bold">Ceritakan produkmu</CardTitle>
        <CardDescription className="text-xs">
          AI memakai ini untuk menulis naskah dan caption.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5 pt-4">
        {/* Nama menu + saran */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="productName" className="text-xs font-semibold">
            Nama menu <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Input
              id="productName"
              name="productName"
              value={formData.productName}
              onChange={(e) => {
                onInputChange(e);
                setOpen(true);
                setAktif(-1);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => {
                setOpen(false);
                onFieldBlur?.("productName");
              }}
              onKeyDown={handleKeyDown}
              placeholder="Contoh: Chicken Pop Lada Hitam"
              autoComplete="off"
              role="combobox"
              aria-expanded={tampil}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-invalid={!!errors.productName}
              className={cn(
                "text-sm h-10 pr-10",
                errors.productName && "border-destructive focus-visible:ring-destructive/30"
              )}
            />
            <button
              type="button"
              tabIndex={-1}
              aria-label={tampil ? "Tutup daftar menu" : "Buka daftar menu"}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setOpen((v) => !v);
                document.getElementById("productName")?.focus();
              }}
              className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-muted-foreground cursor-pointer"
            >
              <ChevronDown className={cn("size-4 transition-transform", tampil && "rotate-180")} />
            </button>
            {tampil && (
              <div
                id={listId}
                role="listbox"
                ref={listRef}
                onMouseDown={(e) => e.preventDefault()}
                className="absolute z-20 left-0 right-0 top-full mt-1 max-h-72 overflow-y-auto rounded-lg border border-border bg-card shadow-lg"
              >
                {grup.map((g) => (
                  <div key={g.kategori} role="group" aria-label={g.kategori}>
                    <div className="sticky top-0 bg-muted px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {g.kategori}
                    </div>
                    {g.items.map((m) => {
                      const idx = datar.indexOf(m);
                      return (
                        <div
                          key={m.nama}
                          role="option"
                          data-idx={idx}
                          aria-selected={idx === aktif}
                          onClick={() => pilih(m)}
                          onMouseEnter={() => setAktif(idx)}
                          className={cn(
                            "px-3 py-2.5 text-sm font-medium cursor-pointer",
                            idx === aktif ? "bg-primary/10" : "hover:bg-muted"
                          )}
                        >
                          {m.nama}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Pilih dari daftar menu Jo Toast, atau tulis nama menu baru.
          </p>
          <FieldError message={errors.productName} />
        </div>

        {/* Deskripsi */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="description" className="text-xs font-semibold">
            Ceritakan menunya <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="description"
            name="description"
            rows={3}
            maxLength={MAKS_DESKRIPSI}
            value={formData.description}
            onChange={onInputChange}
            onBlur={() => onFieldBlur?.("description")}
            placeholder="Contoh: Roti tebal yang renyah di luar, isi ayam lada hitam, keju melar. Pas untuk sarapan."
            aria-invalid={!!errors.description}
            className={cn(
              "text-sm resize-none",
              errors.description && "border-destructive focus-visible:ring-destructive/30"
            )}
          />
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] text-muted-foreground">
              Sebut rasa, tekstur, atau bahan khasnya.
            </p>
            <span className="text-[11px] text-muted-foreground shrink-0">
              {panjangDeskripsi}/{MAKS_DESKRIPSI}
            </span>
          </div>
          <FieldError message={errors.description} />
        </div>

        {/* Tujuan promosi */}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="promotionGoal" className="text-xs font-semibold">
            Tujuan promosi <span className="text-destructive">*</span>
          </Label>
          {goalOptions.length > 0 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Pilihan tujuan promosi">
              {goalOptions.map((g) => {
                const dipilih = formData.promotionGoal === g.value;
                return (
                  <button
                    key={g.label}
                    type="button"
                    aria-pressed={dipilih}
                    onClick={() => onPickGoal?.(g)}
                    className={cn(
                      "text-xs px-3 py-1.5 min-h-[34px] rounded-full border font-medium transition-colors cursor-pointer",
                      dipilih
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-foreground border-border hover:border-primary hover:text-primary"
                    )}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          )}
          <Textarea
            id="promotionGoal"
            name="promotionGoal"
            rows={2}
            maxLength={200}
            value={formData.promotionGoal}
            onChange={onInputChange}
            onBlur={() => onFieldBlur?.("promotionGoal")}
            placeholder="Pilih salah satu di atas, atau tulis sendiri. Contoh: Ajak pelanggan mampir sarapan."
            aria-invalid={!!errors.promotionGoal}
            className={cn(
              "text-sm resize-none",
              errors.promotionGoal && "border-destructive focus-visible:ring-destructive/30"
            )}
          />
          <FieldError message={errors.promotionGoal} />
        </div>

        {/* Pengaturan lanjutan (terlipat) */}
        <div className="border-t border-border pt-3">
          <button
            type="button"
            onClick={() => setLanjutan((v) => !v)}
            aria-expanded={lanjutan}
            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <span>
              <span className="block text-xs font-semibold">Pengaturan lanjutan</span>
              {!lanjutan && (
                <span className="block text-[11px] text-muted-foreground">
                  {labelJenisKonten(formData.contentType)} · {labelPlatform(formData.platform)} · {labelGayaVideo(formData.videoStyle)}
                </span>
              )}
            </span>
            <ChevronDown
              className={cn("size-4 text-muted-foreground transition-transform", lanjutan && "rotate-180")}
            />
          </button>
        </div>

        <div className={cn("grid grid-cols-1 sm:grid-cols-3 gap-3 -mt-2", !lanjutan && "hidden")}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="contentType" className="text-xs font-semibold">
              Jenis konten
            </Label>
            <Select
              value={formData.contentType}
              onValueChange={(val) => onSelectChange("contentType", val)}
            >
              <SelectTrigger id="contentType" className="w-full h-10 px-3 text-xs cursor-pointer">
                <SelectValue placeholder="Pilih jenis konten" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Review Menu & Mukbang">Review Menu & Mukbang</SelectItem>
                  <SelectItem value="Behind The Scenes (Cara Penyajian)">
                    Proses di Dapur
                  </SelectItem>
                  <SelectItem value="Promo Menu Makan Siang">Promo Makan Siang</SelectItem>
                  <SelectItem value="Rekomendasi Menu Favorit">Rekomendasi Menu</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="platform" className="text-xs font-semibold">
              Gaya caption untuk
            </Label>
            <Select
              value={formData.platform}
              onValueChange={(val) => onSelectChange("platform", val)}
            >
              <SelectTrigger id="platform" className="w-full h-10 px-3 text-xs cursor-pointer">
                <SelectValue placeholder="Pilih platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Instagram Reels">Instagram</SelectItem>
                  <SelectItem value="TikTok">TikTok</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="videoStyle" className="text-xs font-semibold">
              Gaya video
            </Label>
            <Select
              value={formData.videoStyle}
              onValueChange={(val) => onSelectChange("videoStyle", val)}
            >
              <SelectTrigger id="videoStyle" className="w-full h-10 px-3 text-xs cursor-pointer">
                <SelectValue placeholder="Pilih gaya video" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="Estetik & Cinematic">Estetik & Sinematik</SelectItem>
                  <SelectItem value="Cepat & Energetik">Cepat & Energik</SelectItem>
                  <SelectItem value="Storytelling & Santai">Bercerita & Santai</SelectItem>
                  <SelectItem value="Minimalis & Modern">Minimalis & Elegan</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
