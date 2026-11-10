import type { PlaybackQuality } from "../hlsQuality";

export default function QualitySelect({ quality }: { quality: PlaybackQuality | null }) {
  if (!quality) return null;
  return (
    <label className="inline-flex shrink-0 items-center gap-1 rounded-md bg-black/55 px-2 text-xs font-semibold text-white">
      <span>清晰度</span>
      <select className="min-h-8 max-w-28 cursor-pointer bg-transparent [color-scheme:dark]"
        value={quality.selected} onChange={(e) => quality.select(Number(e.target.value))}
        onKeyDown={(e) => e.stopPropagation()}>
        <option value={-1}>自动</option>
        {quality.options.map(({ level, label }) => <option key={level} value={level}>{label}</option>)}
      </select>
    </label>
  );
}
