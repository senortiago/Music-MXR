import { useState } from "react";

const BANDS = [
  { label: "32Hz", freq: 32 },
  { label: "64Hz", freq: 64 },
  { label: "125Hz", freq: 125 },
  { label: "250Hz", freq: 250 },
  { label: "500Hz", freq: 500 },
  { label: "1kHz", freq: 1000 },
  { label: "2kHz", freq: 2000 },
  { label: "4kHz", freq: 4000 },
  { label: "8kHz", freq: 8000 },
  { label: "16kHz", freq: 16000 },
];

const PRESETS: Record<string, number[]> = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  Surround: [4, 3, 2, 1, 0, 1, 2, 3, 4, 5],
  Dolby: [3, 2, 0, -1, -2, -1, 0, 2, 3, 4],
  Atmos: [5, 4, 3, 1, 0, 0, 1, 3, 4, 6],
  Bass: [8, 7, 5, 3, 1, 0, -1, -1, 0, 0],
  Treble: [0, 0, 0, 1, 2, 3, 5, 7, 8, 9],
};

export default function Equalizer() {
  const [gains, setGains] = useState<number[]>(PRESETS["Flat"]);
  const [activePreset, setActivePreset] = useState("Flat");
  const [masterGain, setMasterGain] = useState(75);

  const setPreset = (name: string) => {
    setActivePreset(name);
    setGains([...PRESETS[name]]);
  };

  const setGain = (index: number, value: number) => {
    setActivePreset("Custom");
    const next = [...gains];
    next[index] = value;
    setGains(next);
  };

  const getBarColor = (val: number) => {
    if (val > 6) return "hsl(45 100% 52%)";
    if (val > 2) return "hsl(187 100% 45%)";
    if (val < -6) return "hsl(0 85% 55%)";
    if (val < -2) return "hsl(187 70% 40%)";
    return "hsl(187 100% 45%)";
  };

  return (
    <div className="bg-card border border-border rounded-lg p-3 flex gap-4 h-full">
      {/* EQ Sliders */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[12px] font-bold tracking-widest text-muted-foreground uppercase">Equalizer</h3>
          <div className="flex items-center gap-1">
            {Object.keys(PRESETS).map((name) => (
              <button
                key={name}
                data-testid={`btn-preset-${name.toLowerCase()}`}
                onClick={() => setPreset(name)}
                className={`text-[11px] px-1.5 py-0.5 rounded border transition-all ${
                  activePreset === name
                    ? "bg-primary/20 border-primary text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end gap-2 h-28">
          {BANDS.map((band, i) => {
            const val = gains[i];
            const pct = ((val + 12) / 24) * 100;
            return (
              <div key={band.label} className="flex flex-col items-center gap-1 flex-1">
                <span
                  className="text-[11px] font-mono font-bold"
                  style={{ color: getBarColor(val) }}
                >
                  {val > 0 ? `+${val}` : val}
                </span>
                <div className="relative flex-1 w-full flex justify-center">
                  <input
                    data-testid={`slider-eq-${band.label.replace("Hz", "").replace("k", "k")}`}
                    type="range"
                    min={-12}
                    max={12}
                    step={1}
                    value={val}
                    onChange={(e) => setGain(i, +e.target.value)}
                    className="h-20 cursor-pointer"
                    style={{
                      writingMode: "vertical-lr",
                      direction: "rtl",
                      accentColor: getBarColor(val),
                      width: "100%",
                    }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground font-mono">{band.label}</span>
              </div>
            );
          })}

          {/* Master gain */}
          <div className="flex flex-col items-center gap-1 border-l border-border pl-2 ml-1">
            <span className="text-[11px] font-mono text-accent font-bold">{masterGain}</span>
            <div className="flex justify-center">
              <input
                data-testid="slider-master-gain"
                type="range"
                min={0}
                max={100}
                value={masterGain}
                onChange={(e) => setMasterGain(+e.target.value)}
                className="h-20 cursor-pointer"
                style={{
                  writingMode: "vertical-lr",
                  direction: "rtl",
                  accentColor: "hsl(45 100% 52%)",
                  width: "100%",
                }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">MSTR</span>
          </div>
        </div>

        {/* Center line indicator */}
        <div className="mt-1 border-t border-dashed border-border/40 relative">
          <span className="absolute left-0 top-0 text-[10px] text-muted-foreground/50 -translate-y-1/2">0dB</span>
        </div>
      </div>
    </div>
  );
}
