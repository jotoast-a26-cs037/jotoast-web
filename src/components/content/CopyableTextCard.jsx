import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { useClipboard } from "@/hooks/useClipboard";
import { cn } from "@/lib/utils";

// Pisahkan deretan hashtag di akhir teks dari kalimat captionnya.
function pisahHashtag(teks = "") {
  const m = teks.match(/((?:\s*#[\p{L}\p{N}_]+)+)\s*$/u);
  if (!m) return { isi: teks, tags: [] };
  return {
    isi: teks.slice(0, m.index).trim(),
    tags: m[1].trim().split(/\s+/),
  };
}

export function CopyableTextCard({
  title,
  description,
  content,
  variant = "slate", // "amber" | "slate"
  hashtagChips = false, // tampilkan hashtag di akhir sebagai chip
  copyLabel = "Salin Teks",
  copiedLabel = "Tersalin!",
  ariaLabel,
  className,
}) {
  const { copied, copy } = useClipboard();
  const { isi, tags } = hashtagChips ? pisahHashtag(content) : { isi: content, tags: [] };

  return (
    <Card className={cn("border-border shadow-xs", className)}>
      <CardHeader className="pb-3 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <CardTitle className="text-base font-bold text-foreground">{title}</CardTitle>
          {description && (
            <CardDescription className="text-xs text-muted-foreground">
              {description}
            </CardDescription>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => copy(content)}
          aria-label={ariaLabel || `${copyLabel} ke papan klip`}
          className="text-xs h-9 sm:h-8 gap-1.5 cursor-pointer w-full sm:w-auto shrink-0"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-600" />
              <span className="text-emerald-600 font-semibold">{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              <span>{copyLabel}</span>
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="pt-4 flex flex-col gap-3">
        <div
          className={cn(
            "p-3.5 rounded-lg text-xs sm:text-sm text-foreground leading-relaxed font-sans",
            variant === "amber"
              ? "bg-amber-50/50 border border-amber-200/60"
              : "bg-muted/50 border border-border whitespace-pre-line"
          )}
        >
          {variant === "amber" ? `"${isi}"` : isi}
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label="Hashtag">
            {tags.map((t) => (
              <span
                key={t}
                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-primary/10 text-primary"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}