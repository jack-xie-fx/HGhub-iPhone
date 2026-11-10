import Hls from "hls.js";

export type PlaybackQuality = {
  options: { level: number; label: string }[];
  selected: number;
  select: (level: number) => void;
};

export function observeHlsQuality(hls: Hls, onChange: (quality: PlaybackQuality | null) => void) {
  let options: PlaybackQuality["options"] = [];
  let selected = -1;
  let destroyed = false;

  const publish = () => {
    selected = hls.manualLevel;
    onChange(options.length > 1 ? { options, selected, select } : null);
  };
  const select = (level: number) => {
    if (destroyed || level === selected || (level !== -1 && !hls.levels[level])) return;
    // 使用下一段切换，保留正在播放的片段与播放位置。
    hls.nextLevel = level;
    publish();
  };
  const updateLevels = () => {
    const resolutions = hls.levels.map(({ width, height }) => width && height ? Math.min(width, height) : height);
    const labels = hls.levels.map(({ bitrate }, index) => {
      const resolution = resolutions[index];
      const speed = `${Math.round(bitrate / 1000)} kbps`;
      if (!resolution) return speed;
      const label = `${resolution}p`;
      return resolutions.indexOf(resolution) === resolutions.lastIndexOf(resolution) ? label : `${label} · ${speed}`;
    });
    options = labels.map((label, level) => ({
      level,
      label: labels.indexOf(label) === labels.lastIndexOf(label) ? label : `${label} (${level + 1})`,
    }));
    publish();
  };
  const syncSelection = () => { if (hls.manualLevel !== selected) publish(); };

  hls.on(Hls.Events.MANIFEST_PARSED, updateLevels);
  hls.on(Hls.Events.LEVELS_UPDATED, updateLevels);
  hls.on(Hls.Events.LEVEL_SWITCHING, syncSelection);
  hls.on(Hls.Events.DESTROYING, () => {
    destroyed = true;
    onChange(null);
  });
}
