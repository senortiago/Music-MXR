import { useState, useEffect } from "react";
import { audioEngine, EQ_BANDS, EQ_PRESETS } from "@/lib/audioEngine";

export default function Equalizer() {
  const [gains, setGains] = useState<number[]>(() => audioEngine.getGains());
  const [activePreset, setActivePreset] = useState<string>(() => audioEngine.getActivePreset());
  const [masterGain, setMasterGainState] = useState<number>(() => audioEngine.getMasterGain());

  useEffect(() => {
    const unsub = audioEngine.subscribe(() => {
      setGains(audioEngine.getGains());
      setActivePreset(audioEngine.getActivePreset());
      setMasterGainState(audioEngine.getMasterGain());
    });
    return unsub;
  }, []);

  const setPreset = (name: string) => {
    audioEngine.resume();
    audioEngine.setPreset(name);
  };

  const handleGainChange = (index: number, value: number) => {
    audioEngine.resume();
    audioEngine.setGain(index, value);
  };

  const handleMasterGainChange = (value: number) => {
    audioEngine.resume();
    audioEngine.setMasterGain(value);
  };

  const getBarColor = (val: number) => {
    if (val > 6) return "hsl(45 100% 52%)";
    if (val > 2) return "hsl(187 100% 45%)";
    if (val < -6) return "hsl(0 85% 55%)";
    if (val < -2) return "hsl(187 70% 40%)";
    return "hsl(187 100% 45%)";
  };

  return (
    <div className="bg-card/95 border border-border/80 rounded-lg p-3 flex gap-4 h-full shadow-sm dj-panel-card">
      {/* EQ Sliders */}
      <div className="flex-1 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-border/40">
          <div className="flex items-center gap-2">
            <h3 className="text-[12px] font-bold tracking-widest text-primary uppercase font-mono">10-Band EQ</h3>
            <span className="text-[10px] text-primary font-mono bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20 font-bold">
              HARDWARE FX
            </span>
          </div>
          <div className="flex items-center gap-1">
            {Object.keys(EQ_PRESETS).map((name) => (
              <button
                key={name}
                data-testid={`btn-preset-${name.toLowerCase()}`}
                onClick={() => setPreset(name)}
                className={`text-[11px] px-1.5 py-0.5 rounded border transition-all ${
                  activePreset === name
                    ? "bg-primary/20 border-primary text-primary font-bold shadow-xs"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end gap-2 h-28">
          {EQ_BANDS.map((band, i) => {
            const val = gains[i] ?? 0;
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
                    onChange={(e) => handleGainChange(i, +e.target.value)}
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
                onChange={(e) => handleMasterGainChange(+e.target.value)}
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
