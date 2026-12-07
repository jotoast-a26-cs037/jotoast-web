import { cn } from "@/lib/utils";


export function PresetSelector({ presets, activePreset, onSelectPreset }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl shadow-xs">
      <span className="text-xs font-medium text-muted-foreground px-2">
        Coba contoh:
      </span>
      {presets.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelectPreset(preset)}
          className={cn(
            "text-xs px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg font-medium transition-colors cursor-pointer",
            activePreset === preset.id
              ? "bg-primary text-primary-foreground shadow-xs"
              : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          )}
        >
          {preset.productName.split(" ").slice(0, 2).join(" ")}
        </button>
      ))}
    </div>
  );
}
