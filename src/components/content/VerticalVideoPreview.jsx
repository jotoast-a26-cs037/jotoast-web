import { Video, Film, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function VerticalVideoPreview({
  headerTitle = "Pratinjau video",
  badgeLabel = "",
  productName,
  audioTitle = "",
  duration = "00:00",
  resolution = "HD 720p",
  formatLabel = "",
  downloadButtonText = "Simpan File",
  backgroundClass,
  videoUrl,
  onDownload,
  className,
}) {
  return (
    <Card
      className={cn(
        "w-full max-w-[290px] sm:max-w-xs md:max-w-sm border-slate-200/80 shadow-md overflow-hidden bg-slate-950 text-white",
        className
      )}
    >
      <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Film className="size-4 text-primary" />
          <span className="font-semibold text-slate-200">{headerTitle}</span>
        </div>
        {badgeLabel && (
          <Badge variant="outline" className="text-[10px] text-slate-300 border-slate-700">
            {badgeLabel}
          </Badge>
        )}
      </div>

      {videoUrl ? (
        <video
          key={videoUrl}
          src={videoUrl}
          controls
          playsInline
          preload="metadata"
          className="aspect-[9/16] w-full bg-black object-contain"
        />
      ) : (
        <div
          className={cn(
            "relative aspect-[9/16] w-full flex flex-col items-center justify-center p-6 text-center overflow-hidden",
            backgroundClass ? `bg-gradient-to-br ${backgroundClass}` : "bg-slate-900"
          )}
        >
          <div className="absolute inset-0 bg-black/40" />
          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="size-16 rounded-full bg-white/20 flex items-center justify-center">
              <Video className="size-8" />
            </div>
            <p className="font-bold text-sm">{productName}</p>
            {audioTitle && <p className="text-xs text-amber-200">{audioTitle}</p>}
            <p className="text-[11px] text-slate-300">Video belum tersedia</p>
          </div>
          <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-[11px] text-slate-300">
            <span>{duration}</span>
            <span className="bg-white/20 px-2 py-0.5 rounded text-[10px]">{resolution}</span>
          </div>
        </div>
      )}

      {(onDownload || formatLabel) && (
      <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-400 text-[11px]">{formatLabel}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDownload}
          className="text-xs text-amber-400 hover:text-amber-300 hover:bg-slate-800 h-8 gap-1 cursor-pointer"
        >
          <Download className="size-3.5" />
          <span>{downloadButtonText}</span>
        </Button>
      </div>
      )}
    </Card>
  );
}