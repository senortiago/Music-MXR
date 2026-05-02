import { useState, useEffect, useRef } from "react";
import { Play, Pause, Square, SkipForward, Volume2, Gauge, Shuffle } from "lucide-react";

interface Track {
  title: string;
  artist: string;
  album: string;
  duration: string;
  durationSecs: number;
}

export interface LoadedTrack {
  title: string;
  artist: string;
  album?: string;
  duration?: string;
}

const DECK_A_TRACK: Track = {
  title: "Californication",
  artist: "Red Hot Chili Peppers",
  album: "Californication",
  duration: "8:06",
  durationSecs: 486,
};

const DECK_B_TRACK: Track = {
  title: "Mamun",
  artist: "Tassé Ménorat",
  album: "Racines",
  duration: "6:16",
  durationSecs: 376,
};

interface DeckPlayerProps {
  autoMix: boolean;
  onAutoMixToggle: () => void;
  deckALoaded?: LoadedTrack;
  deckBLoaded?: LoadedTrack;
}

export default function DeckPlayer({ autoMix, onAutoMixToggle, deckALoaded, deckBLoaded }: DeckPlayerProps) {
  const [deckAPlaying, setDeckAPlaying] = useState(true);
  const [deckAProgress, setDeckAProgress] = useState(42);
  const [deckBProgress] = useState(0);
  const [deckAVolume, setDeckAVolume] = useState(85);
  const [deckBVolume, setDeckBVolume] = useState(75);
  const [deckASpeed, setDeckASpeed] = useState(100);
  const [deckBSpeed, setDeckBSpeed] = useState(100);
  const [crossfader, setCrossfader] = useState(30);
  const animRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const deckA = deckALoaded
    ? { title: deckALoaded.title, artist: deckALoaded.artist, album: deckALoaded.album ?? "", duration: DECK_A_TRACK.duration }
    : DECK_A_TRACK;
  const deckB = deckBLoaded
    ? { title: deckBLoaded.title, artist: deckBLoaded.artist, album: deckBLoaded.album ?? "", duration: deckBLoaded.duration ?? DECK_B_TRACK.duration }
    : DECK_B_TRACK;

  useEffect(() => {
    if (!deckAPlaying) return;
    const animate = (time: number) => {
      if (lastTimeRef.current && time - lastTimeRef.current > 300) {
        setDeckAProgress((p) => {
          if (p >= 100) return 0;
          return p + 0.1;
        });
        lastTimeRef.current = time;
      } else if (!lastTimeRef.current) {
        lastTimeRef.current = time;
      }
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [deckAPlaying]);

  const deckAElapsed = Math.floor((deckAProgress / 100) * DECK_A_TRACK.durationSecs);
  const deckATimeLeft = DECK_A_TRACK.durationSecs - deckAElapsed;
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const waveformBars = Array.from({ length: 48 });

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-bold tracking-widest text-muted-foreground uppercase">Mixing Console</h2>
        <button
          data-testid="btn-automix"
          onClick={onAutoMixToggle}
          className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold tracking-wider border transition-all ${
            autoMix
              ? "bg-primary/20 border-primary text-primary shadow-[0_0_8px_rgba(0,220,220,0.3)]"
              : "border-border text-muted-foreground hover:border-primary/50"
          }`}
        >
          <Shuffle size={12} />
          AUTO-MIX {autoMix ? "ON" : "OFF"}
        </button>
      </div>

      <div className="grid grid-cols-[1fr_80px_1fr] gap-2">
        {/* DECK A */}
        <div className="bg-background border border-border rounded p-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold tracking-widest text-primary uppercase">Deck A</span>
            <span className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded border border-primary/30 font-bold">
              {deckALoaded ? "LOADED" : "PLAYING NOW"}
            </span>
          </div>

          {/* Track info */}
          <div className="mb-2">
            <div className="text-sm font-bold text-foreground truncate">{deckA.title}</div>
            <div className="text-xs text-muted-foreground truncate">{deckA.artist}</div>
            <div className="text-[10px] text-muted-foreground/60 truncate">{deckA.album}</div>
          </div>

          {/* Waveform */}
          <div className="h-12 bg-background/50 border border-border/50 rounded flex items-end px-1 gap-px overflow-hidden mb-2">
            {waveformBars.map((_, i) => {
              const isPlayed = (i / waveformBars.length) * 100 < deckAProgress;
              const delay = (i * 37) % 800;
              const baseH = 20 + (Math.sin(i * 0.8) * 30) + (Math.cos(i * 0.3) * 20);
              return (
                <div
                  key={i}
                  className={`flex-1 rounded-sm transition-colors ${
                    isPlayed ? "bg-primary" : "bg-primary/25"
                  } ${deckAPlaying && isPlayed ? "waveform-bar" : ""}`}
                  style={{
                    height: `${Math.max(10, Math.min(90, baseH))}%`,
                    animationDelay: `${delay}ms`,
                    animationDuration: `${400 + (i * 31) % 600}ms`,
                  }}
                />
              );
            })}
          </div>

          {/* Progress bar */}
          <div className="relative h-1.5 bg-secondary rounded-full mb-1.5 cursor-pointer">
            <div
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${deckAProgress}%` }}
            />
          </div>

          {/* Time display */}
          <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-2">
            <span>{formatTime(deckAElapsed)}</span>
            <span className="text-primary font-bold">{formatTime(deckATimeLeft)}</span>
            <span>{deckA.duration}</span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5 mb-2">
            <button
              data-testid="btn-deck-a-play"
              onClick={() => setDeckAPlaying(!deckAPlaying)}
              className={`flex items-center justify-center w-8 h-8 rounded border transition-all ${
                deckAPlaying
                  ? "bg-primary/20 border-primary text-primary"
                  : "border-border text-muted-foreground hover:border-primary/50"
              }`}
            >
              {deckAPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button
              data-testid="btn-deck-a-stop"
              className="flex items-center justify-center w-8 h-8 rounded border border-border text-muted-foreground hover:border-border/80"
            >
              <Square size={12} />
            </button>
            <button
              data-testid="btn-deck-a-next"
              className="flex items-center justify-center w-8 h-8 rounded border border-border text-muted-foreground hover:border-primary/50"
            >
              <SkipForward size={14} />
            </button>
          </div>

          {/* Volume + Speed */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Volume2 size={10} className="text-muted-foreground shrink-0" />
              <input
                data-testid="slider-deck-a-volume"
                type="range" min={0} max={100} value={deckAVolume}
                onChange={(e) => setDeckAVolume(+e.target.value)}
                className="flex-1 h-1 accent-primary cursor-pointer"
              />
              <span className="text-[10px] font-mono text-primary w-7 text-right">{deckAVolume}</span>
            </div>
            <div className="flex items-center gap-2">
              <Gauge size={10} className="text-muted-foreground shrink-0" />
              <input
                data-testid="slider-deck-a-speed"
                type="range" min={50} max={150} value={deckASpeed}
                onChange={(e) => setDeckASpeed(+e.target.value)}
                className="flex-1 h-1 accent-primary cursor-pointer"
              />
              <span className="text-[10px] font-mono text-accent w-7 text-right">{deckASpeed}%</span>
            </div>
          </div>
        </div>

        {/* CROSSFADER */}
        <div className="flex flex-col items-center justify-center gap-2 py-2">
          <span className="text-[9px] font-bold tracking-widest text-muted-foreground uppercase">Xfade</span>
          <div className="flex flex-col items-center gap-1">
            <span className="text-[9px] font-mono text-primary">A</span>
            <input
              data-testid="slider-crossfader"
              type="range" min={0} max={100} value={crossfader}
              onChange={(e) => setCrossfader(+e.target.value)}
              className="h-24 accent-primary cursor-pointer"
              style={{ writingMode: "vertical-lr", direction: "rtl" }}
            />
            <span className="text-[9px] font-mono text-accent">B</span>
          </div>
          <span className="text-[9px] font-mono text-muted-foreground">{crossfader}</span>
        </div>

        {/* DECK B */}
        <div className="bg-background border border-border rounded p-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold tracking-widest text-accent uppercase">Deck B</span>
            <span className="text-[10px] bg-accent/20 text-accent px-1.5 py-0.5 rounded border border-accent/30 font-bold">
              {deckBLoaded ? "LOADED" : "ON HOLD"}
            </span>
          </div>

          {/* Track info */}
          <div className="mb-2">
            <div className="text-sm font-bold text-foreground truncate">{deckB.title}</div>
            <div className="text-xs text-muted-foreground truncate">{deckB.artist}</div>
            <div className="text-[10px] text-muted-foreground/60 truncate">{deckB.album}</div>
          </div>

          {/* Time Left (large) */}
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-mono font-bold text-accent">{deckB.duration}</span>
            <span className="text-[10px] text-muted-foreground">time left</span>
          </div>

          {/* Static waveform */}
          <div className="h-12 bg-background/50 border border-border/50 rounded flex items-end px-1 gap-px overflow-hidden mb-2">
            {waveformBars.map((_, i) => {
              const h = 20 + (Math.sin(i * 0.6) * 25) + (Math.cos(i * 0.4) * 18);
              return (
                <div
                  key={i}
                  className="flex-1 bg-accent/30 rounded-sm"
                  style={{ height: `${Math.max(8, Math.min(85, h))}%` }}
                />
              );
            })}
          </div>

          {/* Progress bar (empty) */}
          <div className="relative h-1.5 bg-secondary rounded-full mb-1.5">
            <div className="h-full bg-accent rounded-full" style={{ width: `${deckBProgress}%` }} />
          </div>

          {/* Time */}
          <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-2">
            <span>0:00</span>
            <span className="text-accent font-bold">{deckB.duration}</span>
            <span>{deckB.duration}</span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1.5 mb-2">
            <button
              data-testid="btn-deck-b-cue"
              className="flex items-center justify-center w-8 h-8 rounded border border-accent/50 text-accent text-[10px] font-bold"
            >
              CUE
            </button>
            <button
              data-testid="btn-deck-b-play"
              className="flex items-center justify-center w-8 h-8 rounded border border-border text-muted-foreground hover:border-accent/50"
            >
              <Play size={14} />
            </button>
            <button
              data-testid="btn-deck-b-next"
              className="flex items-center justify-center w-8 h-8 rounded border border-border text-muted-foreground hover:border-accent/50"
            >
              <SkipForward size={14} />
            </button>
          </div>

          {/* Volume + Speed */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Volume2 size={10} className="text-muted-foreground shrink-0" />
              <input
                data-testid="slider-deck-b-volume"
                type="range" min={0} max={100} value={deckBVolume}
                onChange={(e) => setDeckBVolume(+e.target.value)}
                className="flex-1 h-1 accent-accent cursor-pointer"
              />
              <span className="text-[10px] font-mono text-accent w-7 text-right">{deckBVolume}</span>
            </div>
            <div className="flex items-center gap-2">
              <Gauge size={10} className="text-muted-foreground shrink-0" />
              <input
                data-testid="slider-deck-b-speed"
                type="range" min={50} max={150} value={deckBSpeed}
                onChange={(e) => setDeckBSpeed(+e.target.value)}
                className="flex-1 h-1 accent-accent cursor-pointer"
              />
              <span className="text-[10px] font-mono text-accent w-7 text-right">{deckBSpeed}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
