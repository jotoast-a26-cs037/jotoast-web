import {
  UploadCloud,
  FileVideo,
  Film,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function VideoUploadSection({
  videos = [],
  videoError,
  onFileSelect,
  onAddSampleVideo,
  onRemoveVideo,
}) {
  return (
    <Card className="border-slate-200/80 shadow-xs flex flex-col h-full">
      <CardHeader className="pb-3 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold text-slate-800">
              2. Unggah Video Mentah
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Video proses masak, plating, dan hasil produk Jotoast.
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs bg-amber-50/60 border-amber-200 text-amber-800">
            FR-03
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 pt-4 flex-1">
        {/* Drag & Drop Area */}
        <label
          htmlFor="videoUploadInput"
          className="group relative flex flex-col items-center justify-center p-5 sm:p-6 border-2 border-dashed border-slate-200 hover:border-primary/60 rounded-xl bg-slate-50/60 hover:bg-amber-50/30 transition-all cursor-pointer text-center min-h-[140px]"
        >
          <input
            id="videoUploadInput"
            type="file"
            multiple
            accept="video/mp4,video/quicktime,video/webm"
            onChange={onFileSelect}
            className="sr-only"
          />
          <div className="size-12 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-primary group-hover:scale-110 transition-transform mb-2">
            <UploadCloud className="size-6" />
          </div>
          <p className="text-xs font-semibold text-slate-800">
            Klik untuk pilih video atau geser file ke sini
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Format MP4, MOV • Rekomendasi vertikal 9:16
          </p>
        </label>

        {/* Error Message for Video */}
        {videoError && (
          <div className="flex items-center gap-2 p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700 animate-in fade-in">
            <AlertCircle className="size-4 shrink-0 text-red-500" />
            <span>{videoError}</span>
          </div>
        )}

        {/* Uploaded Video List */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Daftar Klip Video ({videos.length})
            </span>
            <span className="text-[11px] text-slate-400">Maks. 5 video</span>
          </div>

          {videos.length === 0 ? (
            <div className="text-center py-8 px-4 border border-dashed border-slate-200 rounded-lg text-slate-400">
              <FileVideo className="size-8 mx-auto mb-1 text-slate-300" />
              <p className="text-xs">Belum ada video yang dipilih</p>
              <p className="text-[10px] mt-0.5">Unggah minimal 1 klip video mentah</p>
            </div>
          ) : (
            <div className="max-h-56 sm:max-h-60 overflow-y-auto flex flex-col gap-2 pr-1">
              {videos.map((vid) => (
                <div
                  key={vid.id}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 shadow-2xs text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
                    <div className="size-8 rounded-md bg-amber-100/80 text-amber-800 flex items-center justify-center shrink-0">
                      <Film className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800 truncate" title={vid.name}>
                        {vid.name}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span>{vid.size}</span>
                        <span>•</span>
                        <span>{vid.duration}</span>
                        <span>•</span>
                        <Badge variant="secondary" className="text-[9px] h-3.5 px-1 py-0 font-normal">
                          {vid.resolution}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveVideo(vid.id)}
                    className="size-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                    title={`Hapus video ${vid.name}`}
                    aria-label={`Hapus video ${vid.name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="border-t border-slate-100 pt-3 sm:pt-4 flex items-center justify-between text-xs text-slate-500">
        <span>Total klip: <b>{videos.length} video</b></span>
        <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
          <CheckCircle2 className="size-3.5" />
          Format Valid
        </span>
      </CardFooter>
    </Card>
  );
}
