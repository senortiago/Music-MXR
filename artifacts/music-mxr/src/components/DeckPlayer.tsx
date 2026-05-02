import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, Square, SkipForward, Volume2, Gauge, Shuffle, FolderOpen } from "lucide-react";

interface TrackInfo {
  title: string;
  artist: string;
  album: string;
  duration: string;
  durationSecs: number;
}

interface DeckState {
  playing: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  volume: number;
  speed: number;
  track: TrackInfo | null;
  hasFile: boolean;
  hasMeta: boolean;
}

export interface LoadedTrack {
  title: string;
  artist: string;
  album?: string;
  duration?: string;
  url?: string;
}

interface DeckPlayerProps {
  autoMix: boolean;
  onAutoMixToggle: () => void;
  deckALoaded?: LoadedTrack;
  deckBLoaded?: LoadedTrack;
}

const DEFAULT_A: TrackInfo = {
  title: "No Track Loaded",
  artist: "—",
  album: "Load an audio file to begin",
  duration: "0:00",
  durationSecs: 0,
};

const DEFAULT_B: TrackInfo = {
  title: "No Track Loaded",
  artist: "—",
  album: "Load an audio file to begin",
  duration: "0:00",
  durationSecs: 0,
};

const formatTime = (secs: number) => {
  const safe = isFinite(secs) ? Math.floor(secs) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

function drawSpectrum(canvas: HTMLCanvasElement, data: Uint8Array, color: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  const barCount = data.length;
  const barW = width / barCount - 0.5;
  for (let i = 0; i < barCount; i++) {
    const barH = (data[i] / 255) * height;
    ctx.fillStyle = color;
    ctx.fillRect(i * (barW + 0.5), height - barH, barW, barH);
  }
}

const METADATA_TIMEOUT_MS = 5000;

function buildTrackInfo(file: File, audioEl: HTMLAudioElement): Promise<TrackInfo> {
  return new Promise((resolve) => {
    const title = file.name.replace(/\.[^/.]+$/, "");
    const fallback: TrackInfo = {
      title,
      artist: "Local File",
      album: file.type || "Audio",
      duration: "?:??",
      durationSecs: 0,
    };

    const cleanup = () => {
      audioEl.removeEventListener("loadedmetadata", onMeta);
      audioEl.removeEventListener("error", onError);
      clearTimeout(timer);
    };

    const onMeta = () => {
      cleanup();
      const dur = audioEl.duration;
      const durSecs = isFinite(dur) ? Math.floor(dur) : 0;
      resolve({ ...fallback, duration: formatTime(durSecs), durationSecs: durSecs });
    };

    const onError = () => {
      cleanup();
      console.warn("[DeckPlayer] Failed to load audio metadata for:", file.name);
      resolve(fallback);
    };

    const timer = setTimeout(() => {
      cleanup();
      console.warn("[DeckPlayer] Metadata load timed out for:", file.name);
      resolve(fallback);
    }, METADATA_TIMEOUT_MS);

    audioEl.addEventListener("loadedmetadata", onMeta);
    audioEl.addEventListener("error", onError);
  });
}

export default function DeckPlayer({ autoMix, onAutoMixToggle, deckALoaded, deckBLoaded }: DeckPlayerProps) {
  const audioARef = useRef<HTMLAudioElement>(new Audio());
  const audioBRef = useRef<HTMLAudioElement>(new Audio());
  const fileARef = useRef<HTMLInputElement>(null);
  const fileBRef = useRef<HTMLInputElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainARef = useRef<GainNode | null>(null);
  const gainBRef = useRef<GainNode | null>(null);
  const sourceARef = useRef<MediaElementAudioSourceNode | null>(null);
  const sourceBRef = useRef<MediaElementAudioSourceNode | null>(null);
  const rafRef = useRef<number>(0);
  const blobUrlARef = useRef<string | null>(null);
  const blobUrlBRef = useRef<string | null>(null);
  const canvasARef = useRef<HTMLCanvasElement>(null);
  const canvasBRef = useRef<HTMLCanvasElement>(null);
  const analyserARef = useRef<AnalyserNode | null>(null);
  const analyserBRef = useRef<AnalyserNode | null>(null);
  const freqDataARef = useRef<Uint8Array | null>(null);
  const freqDataBRef = useRef<Uint8Array | null>(null);
  const autoMixRef = useRef(false);
  const autoMixTriggeredRef = useRef(false);
  const volumeARef = useRef(85);
  const volumeBRef = useRef(75);
  const crossfaderRef = useRef(50);

  const [deckA, setDeckA] = useState<DeckState>({
    playing: false,
    progress: 0,
    currentTime: 0,
    duration: 0,
    volume: 85,
    speed: 100,
    track: DEFAULT_A,
    hasFile: false,
    hasMeta: false,
  });

  const [deckB, setDeckB] = useState<DeckState>({
    playing: false,
    progress: 0,
    currentTime: 0,
    duration: 0,
    volume: 75,
    speed: 100,
    track: DEFAULT_B,
    hasFile: false,
    hasMeta: false,
  });

  const [crossfader, setCrossfader] = useState(50);

  useEffect(() => { autoMixRef.current = autoMix; if (!autoMix) autoMixTriggeredRef.current = false; }, [autoMix]);
  useEffect(() => { volumeARef.current = deckA.volume; }, [deckA.volume]);
  useEffect(() => { volumeBRef.current = deckB.volume; }, [deckB.volume]);
  useEffect(() => { crossfaderRef.current = crossfader; }, [crossfader]);

  const getOrCreateContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      ctx.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const setupDeckAGraph = useCallback(() => {
    const ctx = getOrCreateContext();
    if (!sourceARef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyserARef.current = analyser;
      freqDataARef.current = new Uint8Array(analyser.frequencyBinCount);
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      gainARef.current = gain;
      const src = ctx.createMediaElementSource(audioARef.current);
      src.connect(analyser);
      analyser.connect(gain);
      sourceARef.current = src;
    }
  }, [getOrCreateContext]);

  const setupDeckBGraph = useCallback(() => {
    const ctx = getOrCreateContext();
    if (!sourceBRef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyserBRef.current = analyser;
      freqDataBRef.current = new Uint8Array(analyser.frequencyBinCount);
      const gain = ctx.createGain();
      gain.connect(ctx.destination);
      gainBRef.current = gain;
      const src = ctx.createMediaElementSource(audioBRef.current);
      src.connect(analyser);
      analyser.connect(gain);
      sourceBRef.current = src;
    }
  }, [getOrCreateContext]);

  useEffect(() => {
    if (!deckALoaded) return;
    const trackInfo: TrackInfo = {
      title: deckALoaded.title,
      artist: deckALoaded.artist,
      album: deckALoaded.album ?? "",
      duration: deckALoaded.duration ?? "0:00",
      durationSecs: 0,
    };
    if (deckALoaded.url) {
      const el = audioARef.current;
      el.pause();
      el.src = deckALoaded.url;
      el.load();
      setupDeckAGraph();
      setDeckA((p) => ({
        ...p,
        track: trackInfo,
        playing: false,
        progress: 0,
        currentTime: 0,
        hasFile: true,
        hasMeta: true,
      }));
    } else {
      setDeckA((p) => ({ ...p, track: trackInfo, hasMeta: true }));
    }
  }, [deckALoaded, setupDeckAGraph]);

  useEffect(() => {
    if (!deckBLoaded) return;
    const trackInfo: TrackInfo = {
      title: deckBLoaded.title,
      artist: deckBLoaded.artist,
      album: deckBLoaded.album ?? "",
      duration: deckBLoaded.duration ?? "0:00",
      durationSecs: 0,
    };
    if (deckBLoaded.url) {
      const el = audioBRef.current;
      el.pause();
      el.src = deckBLoaded.url;
      el.load();
      setupDeckBGraph();
      setDeckB((p) => ({
        ...p,
        track: trackInfo,
        playing: false,
        progress: 0,
        currentTime: 0,
        hasFile: true,
        hasMeta: true,
      }));
    } else {
      setDeckB((p) => ({ ...p, track: trackInfo, hasMeta: true }));
    }
  }, [deckBLoaded, setupDeckBGraph]);

  const applyGains = useCallback((volA: number, volB: number, xfade: number) => {
    const xA = Math.cos((xfade / 100) * (Math.PI / 2));
    const xB = Math.sin((xfade / 100) * (Math.PI / 2));
    if (gainARef.current) gainARef.current.gain.value = (volA / 100) * xA;
    if (gainBRef.current) gainBRef.current.gain.value = (volB / 100) * xB;
  }, []);

  useEffect(() => {
    applyGains(deckA.volume, deckB.volume, crossfader);
  }, [deckA.volume, deckB.volume, crossfader, applyGains]);

  useEffect(() => {
    audioARef.current.playbackRate = deckA.speed / 100;
  }, [deckA.speed]);

  useEffect(() => {
    audioBRef.current.playbackRate = deckB.speed / 100;
  }, [deckB.speed]);

  const syncProgress = useCallback(() => {
    const elA = audioARef.current;
    const elB = audioBRef.current;
    const durA = isFinite(elA.duration) ? elA.duration : 0;
    const durB = isFinite(elB.duration) ? elB.duration : 0;

    // Draw real-time spectrum for Deck A
    if (analyserARef.current && freqDataARef.current && canvasARef.current) {
      analyserARef.current.getByteFrequencyData(freqDataARef.current);
      drawSpectrum(canvasARef.current, freqDataARef.current, "hsl(187 100% 45% / 0.85)");
    }
    // Draw real-time spectrum for Deck B
    if (analyserBRef.current && freqDataBRef.current && canvasBRef.current) {
      analyserBRef.current.getByteFrequencyData(freqDataBRef.current);
      drawSpectrum(canvasBRef.current, freqDataBRef.current, "hsl(45 100% 52% / 0.85)");
    }

    // Auto-mix logic
    if (autoMixRef.current && durA > 0 && !elA.paused) {
      const remaining = durA - elA.currentTime;
      // Trigger deck B at 30s remaining
      if (remaining <= 30 && !autoMixTriggeredRef.current) {
        const bSrc = elB.src;
        const hasB = bSrc && bSrc !== "" && bSrc !== window.location.href;
        if (hasB && elB.paused) {
          autoMixTriggeredRef.current = true;
          elB.play()
            .then(() => setDeckB((p) => ({ ...p, playing: true })))
            .catch(() => {});
        }
      }
      // Crossfade over final 20s
      if (remaining <= 20 && remaining > 0) {
        const t = (20 - remaining) / 20;
        const newXfade = Math.min(100, 50 + t * 50);
        const rounded = Math.round(newXfade);
        if (rounded !== crossfaderRef.current) {
          crossfaderRef.current = rounded;
          setCrossfader(rounded);
        }
        const xA = Math.cos((newXfade / 100) * (Math.PI / 2));
        const xB = Math.sin((newXfade / 100) * (Math.PI / 2));
        if (gainARef.current) gainARef.current.gain.value = (volumeARef.current / 100) * xA;
        if (gainBRef.current) gainBRef.current.gain.value = (volumeBRef.current / 100) * xB;
      }
    }

    setDeckA((prev) => ({
      ...prev,
      currentTime: elA.currentTime,
      duration: durA,
      progress: durA > 0 ? (elA.currentTime / durA) * 100 : prev.progress,
    }));
    setDeckB((prev) => ({
      ...prev,
      currentTime: elB.currentTime,
      duration: durB,
      progress: durB > 0 ? (elB.currentTime / durB) * 100 : prev.progress,
    }));
  }, []);

  const anyPlaying = deckA.playing || deckB.playing;

  useEffect(() => {
    if (!anyPlaying) return;
    let active = true;
    const tick = () => {
      if (!active) return;
      syncProgress();
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [anyPlaying, syncProgress]);

  useEffect(() => {
    const elA = audioARef.current;
    const elB = audioBRef.current;
    const handleEndA = () =>
      setDeckA((p) => ({ ...p, playing: false, progress: 100, currentTime: p.duration }));
    const handleEndB = () =>
      setDeckB((p) => ({ ...p, playing: false, progress: 100, currentTime: p.duration }));
    elA.addEventListener("ended", handleEndA);
    elB.addEventListener("ended", handleEndB);
    return () => {
      elA.removeEventListener("ended", handleEndA);
      elB.removeEventListener("ended", handleEndB);
    };
  }, []);

  useEffect(() => {
    return () => {
      audioARef.current.pause();
      audioBRef.current.pause();
      audioCtxRef.current?.close();
      if (blobUrlARef.current) URL.revokeObjectURL(blobUrlARef.current);
      if (blobUrlBRef.current) URL.revokeObjectURL(blobUrlBRef.current);
    };
  }, []);

  const resumeCtx = () => {
    if (audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume();
    }
  };

  const handleLoadA = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (blobUrlARef.current) URL.revokeObjectURL(blobUrlARef.current);
    const url = URL.createObjectURL(file);
    blobUrlARef.current = url;
    const el = audioARef.current;
    el.pause();
    el.src = url;
    el.load();
    setupDeckAGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    const info = await buildTrackInfo(file, el);
    setDeckA((p) => ({ ...p, track: info, playing: false, progress: 0, currentTime: 0, hasFile: true }));
    if (fileARef.current) fileARef.current.value = "";
  };

  const handleLoadB = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (blobUrlBRef.current) URL.revokeObjectURL(blobUrlBRef.current);
    const url = URL.createObjectURL(file);
    blobUrlBRef.current = url;
    const el = audioBRef.current;
    el.pause();
    el.src = url;
    el.load();
    setupDeckBGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    const info = await buildTrackInfo(file, el);
    setDeckB((p) => ({ ...p, track: info, playing: false, progress: 0, currentTime: 0, hasFile: true }));
    if (fileBRef.current) fileBRef.current.value = "";
  };

  const togglePlayA = () => {
    resumeCtx();
    setupDeckAGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    const el = audioARef.current;
    if (!deckA.hasFile) return;
    if (deckA.playing) {
      el.pause();
      setDeckA((p) => ({ ...p, playing: false }));
    } else {
      el.play()
        .then(() => setDeckA((p) => ({ ...p, playing: true })))
        .catch((err: unknown) => console.warn("[DeckA] Playback failed:", err));
    }
  };

  const stopA = () => {
    const el = audioARef.current;
    el.pause();
    el.currentTime = 0;
    setDeckA((p) => ({ ...p, playing: false, progress: 0, currentTime: 0 }));
  };

  const togglePlayB = () => {
    resumeCtx();
    setupDeckBGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    const el = audioBRef.current;
    if (!deckB.hasFile) return;
    if (deckB.playing) {
      el.pause();
      setDeckB((p) => ({ ...p, playing: false }));
    } else {
      el.play()
        .then(() => setDeckB((p) => ({ ...p, playing: true })))
        .catch((err: unknown) => console.warn("[DeckB] Playback failed:", err));
    }
  };

  const cueA = () => {
    const el = audioARef.current;
    el.pause();
    el.currentTime = 0;
    setDeckA((p) => ({ ...p, playing: false, progress: 0, currentTime: 0 }));
  };

  const cueB = () => {
    const el = audioBRef.current;
    el.pause();
    el.currentTime = 0;
    setDeckB((p) => ({ ...p, playing: false, progress: 0, currentTime: 0 }));
  };

  const stopB = () => {
    const el = audioBRef.current;
    el.pause();
    el.currentTime = 0;
    setDeckB((p) => ({ ...p, playing: false, progress: 0, currentTime: 0 }));
  };

  const seekA = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!deckA.hasFile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const dur = audioARef.current.duration || 0;
    const newTime = pct * dur;
    audioARef.current.currentTime = newTime;
    setDeckA((p) => ({ ...p, currentTime: newTime, progress: dur > 0 ? pct * 100 : p.progress }));
  };

  const seekB = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!deckB.hasFile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const dur = audioBRef.current.duration || 0;
    const newTime = pct * dur;
    audioBRef.current.currentTime = newTime;
    setDeckB((p) => ({ ...p, currentTime: newTime, progress: dur > 0 ? pct * 100 : p.progress }));
  };

  const trackA = deckA.track ?? DEFAULT_A;
  const trackB = deckB.track ?? DEFAULT_B;
  const durA = deckA.duration || trackA.durationSecs;
  const durB = deckB.duration || trackB.durationSecs;
  const elapsedA = deckA.currentTime;
  const remainA = Math.max(0, durA - elapsedA);
  const elapsedB = deckB.currentTime;
  const remainB = Math.max(0, durB - elapsedB);

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <input ref={fileARef} type="file" accept="audio/*" className="hidden" onChange={handleLoadA} />
      <input ref={fileBRef} type="file" accept="audio/*" className="hidden" onChange={handleLoadB} />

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
            <span className="text-[12px] font-bold tracking-widest text-primary uppercase">Deck A</span>
            <div className="flex items-center gap-1">
              <button
                data-testid="btn-deck-a-load"
                onClick={() => fileARef.current?.click()}
                className="flex items-center gap-1 text-[11px] bg-secondary border border-border text-muted-foreground px-1.5 py-0.5 rounded hover:border-primary/50 hover:text-primary transition-all"
              >
                <FolderOpen size={9} />
                LOAD
              </button>
              <span className={`text-[12px] px-1.5 py-0.5 rounded border font-bold ${
                deckA.playing
                  ? "bg-primary/20 text-primary border-primary/30"
                  : "bg-secondary text-muted-foreground border-border"
              }`}>
                {deckA.playing ? "PLAYING" : deckA.hasFile ? "PAUSED" : deckA.hasMeta ? "CUED" : "EMPTY"}
              </span>
            </div>
          </div>

          <div className="mb-2">
            <div className="text-sm font-bold text-foreground truncate">{trackA.title}</div>
            <div className="text-xs text-muted-foreground truncate">{trackA.artist}</div>
            <div className="text-[12px] text-muted-foreground/60 truncate">{trackA.album}</div>
          </div>

          {/* Waveform — real-time spectrum */}
          <canvas
            ref={canvasARef}
            width={560}
            height={48}
            className="w-full h-12 bg-background/50 border border-border/50 rounded mb-2"
          />

          {/* Progress bar — clickable */}
          <div
            className="relative h-1.5 bg-secondary rounded-full mb-1.5 cursor-pointer"
            onClick={seekA}
          >
            <div
              className="h-full bg-primary rounded-full transition-none"
              style={{ width: `${deckA.progress}%` }}
            />
          </div>

          <div className="flex justify-between text-[12px] font-mono text-muted-foreground mb-2">
            <span>{formatTime(elapsedA)}</span>
            <span className="text-primary font-bold">-{formatTime(remainA)}</span>
            <span>{formatTime(durA)}</span>
          </div>

          <div className="flex items-center gap-1.5 mb-2">
            <button
              data-testid="btn-deck-a-cue"
              onClick={cueA}
              disabled={!deckA.hasFile}
              className="flex items-center justify-center w-8 h-8 rounded border border-primary/50 text-primary text-[12px] font-bold hover:bg-primary/10 transition-all disabled:opacity-40"
            >
              CUE
            </button>
            <button
              data-testid="btn-deck-a-play"
              onClick={togglePlayA}
              disabled={!deckA.hasFile}
              className={`flex items-center justify-center w-8 h-8 rounded border transition-all disabled:opacity-40 ${
                deckA.playing
                  ? "bg-primary/20 border-primary text-primary"
                  : "border-border text-muted-foreground hover:border-primary/50"
              }`}
            >
              {deckA.playing ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button
              data-testid="btn-deck-a-stop"
              onClick={stopA}
              disabled={!deckA.hasFile}
              className="flex items-center justify-center w-8 h-8 rounded border border-border text-muted-foreground hover:border-border/80 disabled:opacity-40"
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

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Volume2 size={10} className="text-muted-foreground shrink-0" />
              <input
                data-testid="slider-deck-a-volume"
                type="range" min={0} max={100} value={deckA.volume}
                onChange={(e) => setDeckA((p) => ({ ...p, volume: +e.target.value }))}
                className="flex-1 h-1 accent-primary cursor-pointer"
              />
              <span className="text-[12px] font-mono text-primary w-7 text-right">{deckA.volume}</span>
            </div>
            <div className="flex items-center gap-2">
              <Gauge size={10} className="text-muted-foreground shrink-0" />
              <input
                data-testid="slider-deck-a-speed"
                type="range" min={50} max={150} value={deckA.speed}
                onChange={(e) => setDeckA((p) => ({ ...p, speed: +e.target.value }))}
                className="flex-1 h-1 accent-primary cursor-pointer"
              />
              <span className="text-[12px] font-mono text-accent w-7 text-right">{deckA.speed}%</span>
            </div>
          </div>
        </div>

        {/* CROSSFADER */}
        <div className="flex flex-col items-center justify-center gap-2 py-2">
          <span className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">Xfade</span>
          <div className="flex flex-col items-center gap-1">
            <span className="text-[11px] font-mono text-primary">A</span>
            <input
              data-testid="slider-crossfader"
              type="range" min={0} max={100} value={crossfader}
              onChange={(e) => setCrossfader(+e.target.value)}
              className="h-24 accent-primary cursor-pointer"
              style={{ writingMode: "vertical-lr", direction: "rtl" }}
            />
            <span className="text-[11px] font-mono text-accent">B</span>
          </div>
          <span className="text-[11px] font-mono text-muted-foreground">{crossfader}</span>
        </div>

        {/* DECK B */}
        <div className="bg-background border border-border rounded p-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[12px] font-bold tracking-widest text-accent uppercase">Deck B</span>
            <div className="flex items-center gap-1">
              <button
                data-testid="btn-deck-b-load"
                onClick={() => fileBRef.current?.click()}
                className="flex items-center gap-1 text-[11px] bg-secondary border border-border text-muted-foreground px-1.5 py-0.5 rounded hover:border-accent/50 hover:text-accent transition-all"
              >
                <FolderOpen size={9} />
                LOAD
              </button>
              <span className={`text-[12px] px-1.5 py-0.5 rounded border font-bold ${
                deckB.playing
                  ? "bg-accent/20 text-accent border-accent/30"
                  : "bg-secondary text-muted-foreground border-border"
              }`}>
                {deckB.playing ? "PLAYING" : deckB.hasFile ? "PAUSED" : deckB.hasMeta ? "CUED" : "EMPTY"}
              </span>
            </div>
          </div>

          <div className="mb-2">
            <div className="text-sm font-bold text-foreground truncate">{trackB.title}</div>
            <div className="text-xs text-muted-foreground truncate">{trackB.artist}</div>
            <div className="text-[12px] text-muted-foreground/60 truncate">{trackB.album}</div>
          </div>

          {/* Waveform — real-time spectrum */}
          <canvas
            ref={canvasBRef}
            width={560}
            height={48}
            className="w-full h-12 bg-background/50 border border-border/50 rounded mb-2"
          />

          {/* Progress bar — clickable */}
          <div
            className="relative h-1.5 bg-secondary rounded-full mb-1.5 cursor-pointer"
            onClick={seekB}
          >
            <div
              className="h-full bg-accent rounded-full transition-none"
              style={{ width: `${deckB.progress}%` }}
            />
          </div>

          <div className="flex justify-between text-[12px] font-mono text-muted-foreground mb-2">
            <span>{formatTime(elapsedB)}</span>
            <span className="text-accent font-bold">-{formatTime(remainB)}</span>
            <span>{formatTime(durB)}</span>
          </div>

          <div className="flex items-center gap-1.5 mb-2">
            <button
              data-testid="btn-deck-b-cue"
              onClick={cueB}
              disabled={!deckB.hasFile}
              className="flex items-center justify-center w-8 h-8 rounded border border-accent/50 text-accent text-[12px] font-bold hover:bg-accent/10 transition-all disabled:opacity-40"
            >
              CUE
            </button>
            <button
              data-testid="btn-deck-b-play"
              onClick={togglePlayB}
              disabled={!deckB.hasFile}
              className={`flex items-center justify-center w-8 h-8 rounded border transition-all disabled:opacity-40 ${
                deckB.playing
                  ? "bg-accent/20 border-accent text-accent"
                  : "border-border text-muted-foreground hover:border-accent/50"
              }`}
            >
              {deckB.playing ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button
              data-testid="btn-deck-b-stop"
              onClick={stopB}
              disabled={!deckB.hasFile}
              className="flex items-center justify-center w-8 h-8 rounded border border-border text-muted-foreground hover:border-border/80 disabled:opacity-40"
            >
              <Square size={12} />
            </button>
            <button
              data-testid="btn-deck-b-next"
              className="flex items-center justify-center w-8 h-8 rounded border border-border text-muted-foreground hover:border-accent/50"
            >
              <SkipForward size={14} />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Volume2 size={10} className="text-muted-foreground shrink-0" />
              <input
                data-testid="slider-deck-b-volume"
                type="range" min={0} max={100} value={deckB.volume}
                onChange={(e) => setDeckB((p) => ({ ...p, volume: +e.target.value }))}
                className="flex-1 h-1 accent-accent cursor-pointer"
              />
              <span className="text-[12px] font-mono text-accent w-7 text-right">{deckB.volume}</span>
            </div>
            <div className="flex items-center gap-2">
              <Gauge size={10} className="text-muted-foreground shrink-0" />
              <input
                data-testid="slider-deck-b-speed"
                type="range" min={50} max={150} value={deckB.speed}
                onChange={(e) => setDeckB((p) => ({ ...p, speed: +e.target.value }))}
                className="flex-1 h-1 accent-accent cursor-pointer"
              />
              <span className="text-[12px] font-mono text-accent w-7 text-right">{deckB.speed}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
