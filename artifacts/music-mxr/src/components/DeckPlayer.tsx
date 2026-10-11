import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, Square, SkipForward, Volume2, Gauge, Shuffle, FolderOpen } from "lucide-react";
import { audioEngine } from "@/lib/audioEngine";
import { extractAudioMetadata, formatDeckDisplay } from "@/lib/audioMetadata";
import { saveAudioBlob, getAudioBlob } from "@/lib/trackStorage";

export interface TrackInfo {
  title: string;
  artist: string;
  album: string;
  year?: string;
  genre?: string;
  trackNumber?: string;
  bpm?: number;
  filename?: string;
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
  year?: string;
  genre?: string;
  trackNumber?: string;
  bpm?: number;
  filename?: string;
  duration?: string;
  durationSecs?: number;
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
  album: "—",
  year: "—",
  genre: "—",
  bpm: 120,
  duration: "0:00",
  durationSecs: 0,
};

const DEFAULT_B: TrackInfo = {
  title: "No Track Loaded",
  artist: "—",
  album: "—",
  year: "—",
  genre: "—",
  bpm: 124,
  duration: "0:00",
  durationSecs: 0,
};

const formatTime = (secs: number) => {
  const safe = isFinite(secs) ? Math.floor(secs) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
};

function drawSpectrum(
  canvas: HTMLCanvasElement,
  data: Uint8Array,
  color: string,
  cuePct?: number
) {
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

  // Draw orange CUE marker on waveform
  if (cuePct !== undefined && cuePct >= 0 && cuePct <= 1) {
    const cueX = Math.round(cuePct * width);
    ctx.strokeStyle = "#f59e0b"; // amber-500 / orange
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cueX, 0);
    ctx.lineTo(cueX, height);
    ctx.stroke();

    // Top triangle flag for CUE
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(cueX - 4, 0);
    ctx.lineTo(cueX + 4, 0);
    ctx.lineTo(cueX, 6);
    ctx.closePath();
    ctx.fill();
  }
}

async function buildTrackInfo(file: File, audioEl: HTMLAudioElement): Promise<TrackInfo> {
  const meta = await extractAudioMetadata(file);

  const durSecs = await new Promise<number>((resolve) => {
    if (isFinite(audioEl.duration) && audioEl.duration > 0) {
      resolve(Math.floor(audioEl.duration));
      return;
    }
    const onMeta = () => {
      audioEl.removeEventListener("loadedmetadata", onMeta);
      resolve(isFinite(audioEl.duration) ? Math.floor(audioEl.duration) : 0);
    };
    audioEl.addEventListener("loadedmetadata", onMeta);
    setTimeout(() => {
      audioEl.removeEventListener("loadedmetadata", onMeta);
      resolve(0);
    }, 4000);
  });

  const effectiveBpm = meta.bpm || (120 + Math.abs((file.name.charCodeAt(0) || 0) % 16));

  return {
    title: meta.title || file.name.replace(/\.[^/.]+$/, ""),
    artist: meta.artist || "—",
    album: meta.album || "—",
    year: meta.year || "—",
    genre: meta.genre || "—",
    trackNumber: meta.trackNumber,
    bpm: effectiveBpm,
    filename: file.name,
    duration: formatTime(durSecs),
    durationSecs: durSecs,
  };
}

export default function DeckPlayer({ autoMix, onAutoMixToggle, deckALoaded, deckBLoaded }: DeckPlayerProps) {
  const audioARef = useRef<HTMLAudioElement>(new Audio());
  const audioBRef = useRef<HTMLAudioElement>(new Audio());
  const fileARef = useRef<HTMLInputElement>(null);
  const fileBRef = useRef<HTMLInputElement>(null);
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
  const freqDataARef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const freqDataBRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const autoMixRef = useRef(false);
  const autoMixTriggeredRef = useRef(false);

  // CUE State
  const [cuePointA, setCuePointA] = useState(0);
  const [cuePointB, setCuePointB] = useState(0);
  const isCueHoldingARef = useRef(false);
  const isCueHoldingBRef = useRef(false);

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

  autoMixRef.current = autoMix;

  const setupDeckAGraph = useCallback(() => {
    const ctx = audioEngine.getContext();
    if (!sourceARef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyserARef.current = analyser;
      freqDataARef.current = new Uint8Array(analyser.frequencyBinCount);
      const gain = ctx.createGain();
      // Connect deck gain into shared AudioEngine master EQ chain!
      gain.connect(audioEngine.getMasterInput());
      gainARef.current = gain;
      const src = ctx.createMediaElementSource(audioARef.current);
      src.connect(analyser);
      analyser.connect(gain);
      sourceARef.current = src;
    }
  }, []);

  const setupDeckBGraph = useCallback(() => {
    const ctx = audioEngine.getContext();
    if (!sourceBRef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyserBRef.current = analyser;
      freqDataBRef.current = new Uint8Array(analyser.frequencyBinCount);
      const gain = ctx.createGain();
      // Connect deck gain into shared AudioEngine master EQ chain!
      gain.connect(audioEngine.getMasterInput());
      gainBRef.current = gain;
      const src = ctx.createMediaElementSource(audioBRef.current);
      src.connect(analyser);
      analyser.connect(gain);
      sourceBRef.current = src;
    }
  }, []);

  useEffect(() => {
    if (!deckALoaded) return;
    setCuePointA(0);
    const trackInfo: TrackInfo = {
      title: deckALoaded.title,
      artist: deckALoaded.artist,
      album: deckALoaded.album ?? "—",
      year: deckALoaded.year ?? "—",
      genre: deckALoaded.genre ?? "—",
      trackNumber: deckALoaded.trackNumber,
      bpm: deckALoaded.bpm || 120,
      filename: deckALoaded.filename,
      duration: deckALoaded.duration ?? "0:00",
      durationSecs: deckALoaded.durationSecs ?? 0,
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
      // Attempt to restore audio blob from IndexedDB if available
      getAudioBlob("deck-a-current").then((blob) => {
        if (blob) {
          if (blobUrlARef.current) URL.revokeObjectURL(blobUrlARef.current);
          const url = URL.createObjectURL(blob);
          blobUrlARef.current = url;
          const el = audioARef.current;
          el.pause();
          el.src = url;
          el.load();
          setupDeckAGraph();
          setDeckA((p) => ({ ...p, hasFile: true }));
        }
      });
    }
  }, [deckALoaded, setupDeckAGraph]);

  useEffect(() => {
    if (!deckBLoaded) return;
    setCuePointB(0);
    const trackInfo: TrackInfo = {
      title: deckBLoaded.title,
      artist: deckBLoaded.artist,
      album: deckBLoaded.album ?? "—",
      year: deckBLoaded.year ?? "—",
      genre: deckBLoaded.genre ?? "—",
      trackNumber: deckBLoaded.trackNumber,
      bpm: deckBLoaded.bpm || 124,
      filename: deckBLoaded.filename,
      duration: deckBLoaded.duration ?? "0:00",
      durationSecs: deckBLoaded.durationSecs ?? 0,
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
      // Attempt to restore audio blob from IndexedDB if available
      getAudioBlob("deck-b-current").then((blob) => {
        if (blob) {
          if (blobUrlBRef.current) URL.revokeObjectURL(blobUrlBRef.current);
          const url = URL.createObjectURL(blob);
          blobUrlBRef.current = url;
          const el = audioBRef.current;
          el.pause();
          el.src = url;
          el.load();
          setupDeckBGraph();
          setDeckB((p) => ({ ...p, hasFile: true }));
        }
      });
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

  const durA = deckA.duration || deckA.track?.durationSecs || 0;
  const durB = deckB.duration || deckB.track?.durationSecs || 0;

  const syncProgress = useCallback(() => {
    const elA = audioARef.current;
    const elB = audioBRef.current;
    const currentDurA = isFinite(elA.duration) ? elA.duration : 0;
    const currentDurB = isFinite(elB.duration) ? elB.duration : 0;

    // Draw real-time spectrum for Deck A with orange CUE marker
    if (analyserARef.current && freqDataARef.current && canvasARef.current) {
      analyserARef.current.getByteFrequencyData(freqDataARef.current as Uint8Array<ArrayBuffer>);
      drawSpectrum(
        canvasARef.current,
        freqDataARef.current,
        "hsl(187 100% 45% / 0.85)",
        currentDurA > 0 ? cuePointA / currentDurA : 0
      );
    }
    // Draw real-time spectrum for Deck B with orange CUE marker
    if (analyserBRef.current && freqDataBRef.current && canvasBRef.current) {
      analyserBRef.current.getByteFrequencyData(freqDataBRef.current as Uint8Array<ArrayBuffer>);
      drawSpectrum(
        canvasBRef.current,
        freqDataBRef.current,
        "hsl(45 100% 52% / 0.85)",
        currentDurB > 0 ? cuePointB / currentDurB : 0
      );
    }

    // Auto-mix logic
    if (autoMixRef.current && currentDurA > 0 && !elA.paused) {
      const remaining = currentDurA - elA.currentTime;
      if (remaining <= 30 && !autoMixTriggeredRef.current) {
        const bSrc = elB.src;
        const hasB = bSrc && bSrc !== "" && bSrc !== window.location.href;
        if (hasB && elB.paused) {
          autoMixTriggeredRef.current = true;
          setupDeckBGraph();
          elB.play()
            .then(() => {
              setDeckB((p) => ({ ...p, playing: true }));
              const startX = crossfader;
              const startTime = performance.now();
              const fadeDuration = 10000;
              const doFade = (now: number) => {
                const t = Math.min(1, (now - startTime) / fadeDuration);
                const nextX = Math.round(startX + (100 - startX) * t);
                setCrossfader(nextX);
                if (t < 1) requestAnimationFrame(doFade);
              };
              requestAnimationFrame(doFade);
            })
            .catch((err: unknown) => console.warn("[AutoMix] Deck B play failed:", err));
        }
      }
    }

    setDeckA((prev) => ({
      ...prev,
      currentTime: elA.currentTime,
      duration: currentDurA,
      progress: currentDurA > 0 ? (elA.currentTime / currentDurA) * 100 : prev.progress,
    }));

    setDeckB((prev) => ({
      ...prev,
      currentTime: elB.currentTime,
      duration: currentDurB,
      progress: currentDurB > 0 ? (elB.currentTime / currentDurB) * 100 : prev.progress,
    }));
  }, [cuePointA, cuePointB, crossfader, setupDeckBGraph]);

  const anyPlaying = deckA.playing || deckB.playing;

  useEffect(() => {
    if (!anyPlaying) {
      // Redraw canvas with CUE marker even when stopped
      syncProgress();
      return;
    }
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
      if (blobUrlARef.current) URL.revokeObjectURL(blobUrlARef.current);
      if (blobUrlBRef.current) URL.revokeObjectURL(blobUrlBRef.current);
    };
  }, []);

  const loadAudioFileA = async (file: File) => {
    if (blobUrlARef.current) URL.revokeObjectURL(blobUrlARef.current);
    const url = URL.createObjectURL(file);
    blobUrlARef.current = url;
    const el = audioARef.current;
    el.pause();
    el.src = url;
    el.load();
    setupDeckAGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    setCuePointA(0);
    const info = await buildTrackInfo(file, el);
    saveAudioBlob("deck-a-current", file.name, file);
    setDeckA((p) => ({ ...p, track: info, playing: false, progress: 0, currentTime: 0, hasFile: true }));
  };

  const handlePickFileA = async () => {
    if ("showOpenFilePicker" in window) {
      try {
        const [handle] = await (window as any).showOpenFilePicker({
          multiple: false,
          types: [{ description: "Audio Files", accept: { "audio/*": [".mp3", ".mp4", ".wav", ".m4a", ".ogg"] } }],
        });
        if (handle) {
          const file = await handle.getFile();
          await loadAudioFileA(file);
        }
      } catch {}
    } else {
      fileARef.current?.click();
    }
  };

  const handleLoadA = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await loadAudioFileA(file);
    if (fileARef.current) fileARef.current.value = "";
  };

  const loadAudioFileB = async (file: File) => {
    if (blobUrlBRef.current) URL.revokeObjectURL(blobUrlBRef.current);
    const url = URL.createObjectURL(file);
    blobUrlBRef.current = url;
    const el = audioBRef.current;
    el.pause();
    el.src = url;
    el.load();
    setupDeckBGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    setCuePointB(0);
    const info = await buildTrackInfo(file, el);
    saveAudioBlob("deck-b-current", file.name, file);
    setDeckB((p) => ({ ...p, track: info, playing: false, progress: 0, currentTime: 0, hasFile: true }));
  };

  const handlePickFileB = async () => {
    if ("showOpenFilePicker" in window) {
      try {
        const [handle] = await (window as any).showOpenFilePicker({
          multiple: false,
          types: [{ description: "Audio Files", accept: { "audio/*": [".mp3", ".mp4", ".wav", ".m4a", ".ogg"] } }],
        });
        if (handle) {
          const file = await handle.getFile();
          await loadAudioFileB(file);
        }
      } catch {}
    } else {
      fileBRef.current?.click();
    }
  };

  const handleLoadB = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await loadAudioFileB(file);
    if (fileBRef.current) fileBRef.current.value = "";
  };

  const togglePlayA = () => {
    audioEngine.resume();
    setupDeckAGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    const el = audioARef.current;
    if (!deckA.hasFile) return;

    if (isCueHoldingARef.current) {
      // If user pressed Play while holding CUE, latch playback into regular play mode!
      isCueHoldingARef.current = false;
      return;
    }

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
    setCuePointA(0);
    setDeckA((p) => ({ ...p, playing: false, progress: 0, currentTime: 0 }));
  };

  const togglePlayB = () => {
    audioEngine.resume();
    setupDeckBGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    const el = audioBRef.current;
    if (!deckB.hasFile) return;

    if (isCueHoldingBRef.current) {
      // If user pressed Play while holding CUE, latch playback into regular play mode!
      isCueHoldingBRef.current = false;
      return;
    }

    if (deckB.playing) {
      el.pause();
      setDeckB((p) => ({ ...p, playing: false }));
    } else {
      el.play()
        .then(() => setDeckB((p) => ({ ...p, playing: true })))
        .catch((err: unknown) => console.warn("[DeckB] Playback failed:", err));
    }
  };

  const stopB = () => {
    const el = audioBRef.current;
    el.pause();
    el.currentTime = 0;
    setCuePointB(0);
    setDeckB((p) => ({ ...p, playing: false, progress: 0, currentTime: 0 }));
  };

  // REVISED CUE HANDLERS
  const handleCueDownA = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!deckA.hasFile) return;
    audioEngine.resume();
    setupDeckAGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    const el = audioARef.current;

    if (!deckA.playing) {
      // When a track is paused, pressing CUE sets a new temporary cue marker at current playhead position
      const newCue = el.currentTime;
      setCuePointA(newCue);

      // If held down while paused, the track plays as long as you hold it
      isCueHoldingARef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}

      el.play()
        .then(() => setDeckA((p) => ({ ...p, playing: true })))
        .catch((err) => console.warn("[DeckA] Cue hold play error:", err));
    } else {
      // When a track is playing, pressing CUE stops the music and immediately jumps back to stored cue point
      isCueHoldingARef.current = false;
      el.pause();
      el.currentTime = cuePointA;
      const currentDur = el.duration || 0;
      setDeckA((p) => ({
        ...p,
        playing: false,
        currentTime: cuePointA,
        progress: currentDur > 0 ? (cuePointA / currentDur) * 100 : 0,
      }));
    }
  };

  const handleCueUpA = (e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}

    if (isCueHoldingARef.current) {
      // The moment you let go, it snaps right back to the cue point
      isCueHoldingARef.current = false;
      const el = audioARef.current;
      el.pause();
      el.currentTime = cuePointA;
      const currentDur = el.duration || 0;
      setDeckA((p) => ({
        ...p,
        playing: false,
        currentTime: cuePointA,
        progress: currentDur > 0 ? (cuePointA / currentDur) * 100 : 0,
      }));
    }
  };

  const handleCueDownB = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!deckB.hasFile) return;
    audioEngine.resume();
    setupDeckBGraph();
    applyGains(deckA.volume, deckB.volume, crossfader);
    const el = audioBRef.current;

    if (!deckB.playing) {
      // When paused, set new temporary cue marker at current playhead position
      const newCue = el.currentTime;
      setCuePointB(newCue);

      // Play as long as you hold it
      isCueHoldingBRef.current = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}

      el.play()
        .then(() => setDeckB((p) => ({ ...p, playing: true })))
        .catch((err) => console.warn("[DeckB] Cue hold play error:", err));
    } else {
      // When playing, stop music and immediately jump back to stored cue point
      isCueHoldingBRef.current = false;
      el.pause();
      el.currentTime = cuePointB;
      const currentDur = el.duration || 0;
      setDeckB((p) => ({
        ...p,
        playing: false,
        currentTime: cuePointB,
        progress: currentDur > 0 ? (cuePointB / currentDur) * 100 : 0,
      }));
    }
  };

  const handleCueUpB = (e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}

    if (isCueHoldingBRef.current) {
      // The moment you let go, snap right back to cue point
      isCueHoldingBRef.current = false;
      const el = audioBRef.current;
      el.pause();
      el.currentTime = cuePointB;
      const currentDur = el.duration || 0;
      setDeckB((p) => ({
        ...p,
        playing: false,
        currentTime: cuePointB,
        progress: currentDur > 0 ? (cuePointB / currentDur) * 100 : 0,
      }));
    }
  };

  const matchBpmToDeckB = () => {
    // Match Deck A's tempo to Deck B's current playing BPM
    const bpmA = trackA.bpm || 120;
    const currentBpmB = (trackB.bpm || 124) * (deckB.speed / 100);
    if (bpmA > 0) {
      const targetSpeed = Math.round((currentBpmB / bpmA) * 100);
      const clamped = Math.max(50, Math.min(150, targetSpeed));
      setDeckA((p) => ({ ...p, speed: clamped }));
    }
  };

  const matchBpmToDeckA = () => {
    // Match Deck B's tempo to Deck A's current playing BPM
    const bpmB = trackB.bpm || 124;
    const currentBpmA = (trackA.bpm || 120) * (deckA.speed / 100);
    if (bpmB > 0) {
      const targetSpeed = Math.round((currentBpmA / bpmB) * 100);
      const clamped = Math.max(50, Math.min(150, targetSpeed));
      setDeckB((p) => ({ ...p, speed: clamped }));
    }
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
  const elapsedA = deckA.currentTime;
  const remainA = Math.max(0, durA - elapsedA);
  const elapsedB = deckB.currentTime;
  const remainB = Math.max(0, durB - elapsedB);

  return (
    <div className="bg-card/95 border border-border/80 rounded-lg p-3 shadow-md dj-panel-card">
      <input ref={fileARef} type="file" accept="audio/*" className="hidden" onChange={handleLoadA} />
      <input ref={fileBRef} type="file" accept="audio/*" className="hidden" onChange={handleLoadB} />

      <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/40">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <h2 className="text-xs font-black tracking-widest text-primary uppercase font-mono">Dual-Deck Mixing Console</h2>
        </div>
        <button
          data-testid="btn-automix"
          onClick={onAutoMixToggle}
          className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold tracking-wider border transition-all ${
            autoMix
              ? "bg-primary/25 border-primary text-primary shadow-[0_0_12px_rgba(0,220,220,0.4)]"
              : "border-border text-muted-foreground hover:border-primary/50"
          }`}
        >
          <Shuffle size={12} />
          AUTO-MIX {autoMix ? "ON" : "OFF"}
        </button>
      </div>

      <div className="grid grid-cols-[1fr_80px_1fr] gap-2.5">
        {/* DECK A */}
        <div className="bg-background border border-border rounded p-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[12px] font-bold tracking-widest text-primary uppercase">Deck A</span>
            <div className="flex items-center gap-1">
              <button
                data-testid="btn-deck-a-load"
                onClick={handlePickFileA}
                className="flex items-center gap-1 text-[11px] bg-secondary border border-border text-muted-foreground px-1.5 py-0.5 rounded hover:border-primary/50 hover:text-primary transition-all"
              >
                <FolderOpen size={9} />
                LOAD
              </button>
              <span className={`text-[12px] px-1.5 py-0.5 rounded border font-bold ${
                deckA.playing
                  ? "bg-primary/20 text-primary border-primary/30"
                  : deckA.hasFile ? "bg-secondary text-muted-foreground border-border" : deckA.hasMeta ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : "bg-secondary text-muted-foreground border-border"
              }`}>
                {deckA.playing ? "PLAYING" : deckA.hasFile ? "PAUSED" : deckA.hasMeta ? "CUED" : "EMPTY"}
              </span>
            </div>
          </div>

          {/* Deck A Track Information */}
          <div className="mb-2 bg-secondary/30 rounded px-2 py-1.5 border border-border/40">
            <div className="flex items-center justify-between gap-2">
              <div
                className="text-sm font-bold text-foreground truncate leading-tight flex-1"
                title={formatDeckDisplay(trackA)}
              >
                {formatDeckDisplay(trackA)}
              </div>
              {/* BPM badge on the right side with SYNC button placed directly below */}
              <div className="flex flex-col items-end gap-0.5 shrink-0">
                <div className="flex items-center gap-1 bg-background/90 px-1.5 py-0.5 rounded border border-primary/30 shadow-xs">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase font-mono">BPM</span>
                  <span className="text-xs font-mono font-black text-primary">
                    {Math.round((trackA.bpm || 120) * (deckA.speed / 100))}
                  </span>
                </div>
                <button
                  data-testid="btn-match-bpm-a"
                  onClick={matchBpmToDeckB}
                  disabled={!deckA.hasFile}
                  className="flex items-center justify-center gap-1 py-0.5 px-1.5 rounded border border-primary/50 bg-primary/15 hover:bg-primary/25 text-primary text-[9px] font-mono font-bold tracking-wider transition-all disabled:opacity-40 shadow-xs"
                  title="Sync tempo & pitch to Deck B's current BPM"
                >
                  SYNC TO B ({Math.round((trackB.bpm || 124) * (deckB.speed / 100))})
                </button>
              </div>
            </div>

            {/* Combined Single Line: Album, Year, Genre */}
            <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono text-muted-foreground w-full overflow-hidden">
              <span className="text-[9px] font-bold text-muted-foreground/70 uppercase tracking-wider shrink-0 bg-background/80 px-1 py-0.2 rounded border border-border/40">
                ALBUM
              </span>
              <span className="text-foreground/90 font-medium truncate shrink min-w-0" title={trackA.album || "—"}>
                {trackA.album || "—"}
              </span>
              <span className="text-muted-foreground/30 shrink-0">•</span>
              <span className="text-foreground/80 shrink-0" title={`Year: ${trackA.year || "—"}`}>
                {trackA.year || "—"}
              </span>
              <span className="text-muted-foreground/30 shrink-0">•</span>
              <span className="text-foreground/80 truncate shrink-0 max-w-[110px]" title={`Genre: ${trackA.genre || "—"}`}>
                {trackA.genre || "—"}
              </span>
            </div>
          </div>

          {/* Mini Turntable Jog & Waveform Row */}
          <div className="flex items-center gap-2 mb-2">
            <div
              className={`w-12 h-12 rounded-full border-2 ${
                deckA.playing ? "border-primary shadow-[0_0_12px_rgba(0,242,254,0.4)]" : "border-border/60"
              } bg-neutral-950 relative flex items-center justify-center shrink-0 transition-all ${
                deckA.playing ? "animate-spin" : ""
              }`}
              style={{ animationDuration: `${(60 / (deckA.speed || 100)) * 1.8}s` }}
              title={deckA.playing ? "Turntable spinning" : "Turntable stopped"}
            >
              <div className="absolute inset-1 rounded-full border border-neutral-800" />
              <div className="absolute inset-2.5 rounded-full border border-neutral-700/50" />
              <div className="w-4 h-4 rounded-full bg-primary/20 border border-primary flex items-center justify-center">
                <span className="text-[8px] font-black font-mono text-primary">A</span>
              </div>
              <div className="absolute top-0.5 w-0.5 h-1.5 rounded-full bg-primary" />
            </div>

            {/* Waveform — real-time spectrum with orange CUE marker */}
            <canvas
              ref={canvasARef}
              width={560}
              height={48}
              className="flex-1 h-12 bg-background/50 border border-border/50 rounded"
            />
          </div>

          {/* Progress bar — clickable with orange CUE marker */}
          <div
            className="relative h-2 bg-secondary rounded-full mb-1.5 cursor-pointer"
            onClick={seekA}
          >
            {/* Orange CUE Marker Indicator */}
            {deckA.hasFile && (
              <div
                className="absolute top-0 bottom-0 w-1 bg-amber-500 rounded-full z-10 -translate-x-1/2 pointer-events-none shadow-[0_0_8px_rgba(245,158,11,0.9)]"
                style={{ left: `${durA > 0 ? (cuePointA / durA) * 100 : 0}%` }}
                title={`CUE: ${formatTime(cuePointA)}`}
              >
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-amber-500 bg-background/90 px-0.5 rounded border border-amber-500/50 leading-none py-0.5">
                  CUE
                </div>
              </div>
            )}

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

          {/* Track Controls on Left & Volume/Pitch Sliders on Right */}
          <div className="flex items-center gap-3 bg-secondary/20 p-2 rounded border border-border/40">
            {/* Left: Transport Buttons & MATCH BPM */}
            <div className="flex flex-col gap-1.5 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  data-testid="btn-deck-a-cue"
                  onPointerDown={handleCueDownA}
                  onPointerUp={handleCueUpA}
                  onPointerCancel={handleCueUpA}
                  disabled={!deckA.hasFile}
                  className={`flex items-center justify-center w-11 h-11 rounded-md border text-[13px] font-black transition-all disabled:opacity-40 select-none shadow-sm ${
                    Math.abs(deckA.currentTime - cuePointA) < 0.15
                      ? "bg-amber-500/25 border-amber-500 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)]"
                      : "border-primary/50 text-primary hover:bg-primary/15"
                  }`}
                  title="CUE: Press while paused to set/preview; press while playing to stop & jump back"
                >
                  CUE
                </button>
                <button
                  data-testid="btn-deck-a-play"
                  onClick={togglePlayA}
                  disabled={!deckA.hasFile}
                  className={`flex items-center justify-center w-11 h-11 rounded-md border transition-all disabled:opacity-40 shadow-sm ${
                    deckA.playing
                      ? "bg-primary/25 border-primary text-primary shadow-[0_0_12px_rgba(0,220,220,0.4)]"
                      : "border-border text-foreground/90 hover:border-primary/60 hover:text-primary"
                  }`}
                >
                  {deckA.playing ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                  data-testid="btn-deck-a-stop"
                  onClick={stopA}
                  disabled={!deckA.hasFile}
                  className="flex items-center justify-center w-11 h-11 rounded-md border border-border text-muted-foreground hover:border-border/80 hover:text-foreground disabled:opacity-40 shadow-sm"
                  title="Stop (resets playback and cue marker to beginning)"
                >
                  <Square size={16} />
                </button>
                <button
                  data-testid="btn-deck-a-next"
                  className="flex items-center justify-center w-11 h-11 rounded-md border border-border text-muted-foreground hover:border-primary/50 hover:text-primary shadow-sm"
                >
                  <SkipForward size={18} />
                </button>
              </div>
            </div>

            {/* Right: Sound Volume & Pitch Sliders */}
            <div className="flex-1 space-y-1.5 border-l border-border/50 pl-3">
              <div className="flex items-center gap-2">
                <Volume2 size={11} className="text-muted-foreground shrink-0" />
                <input
                  data-testid="slider-deck-a-volume"
                  type="range" min={0} max={100} value={deckA.volume}
                  onChange={(e) => setDeckA((p) => ({ ...p, volume: +e.target.value }))}
                  className="flex-1 h-1 accent-primary cursor-pointer"
                />
                <span className="text-[11px] font-mono font-bold text-primary w-8 text-right">{deckA.volume}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Gauge size={11} className="text-muted-foreground shrink-0" />
                <input
                  data-testid="slider-deck-a-speed"
                  type="range" min={50} max={150} value={deckA.speed}
                  onChange={(e) => setDeckA((p) => ({ ...p, speed: +e.target.value }))}
                  className="flex-1 h-1 accent-primary cursor-pointer"
                />
                <span className="text-[11px] font-mono font-bold text-accent w-8 text-right">{deckA.speed}%</span>
              </div>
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
                onClick={handlePickFileB}
                className="flex items-center gap-1 text-[11px] bg-secondary border border-border text-muted-foreground px-1.5 py-0.5 rounded hover:border-accent/50 hover:text-accent transition-all"
              >
                <FolderOpen size={9} />
                LOAD
              </button>
              <span className={`text-[12px] px-1.5 py-0.5 rounded border font-bold ${
                deckB.playing
                  ? "bg-accent/20 text-accent border-accent/30"
                  : deckB.hasFile ? "bg-secondary text-muted-foreground border-border" : deckB.hasMeta ? "bg-amber-500/20 text-amber-400 border-amber-500/40" : "bg-secondary text-muted-foreground border-border"
              }`}>
                {deckB.playing ? "PLAYING" : deckB.hasFile ? "PAUSED" : deckB.hasMeta ? "CUED" : "EMPTY"}
              </span>
            </div>
          </div>

          {/* Deck B Track Information */}
          <div className="mb-2 bg-secondary/30 rounded px-2 py-1.5 border border-border/40">
            <div className="flex items-center justify-between gap-2">
              <div
                className="text-sm font-bold text-foreground truncate leading-tight flex-1"
                title={formatDeckDisplay(trackB)}
              >
                {formatDeckDisplay(trackB)}
              </div>
              {/* BPM badge on the right side with SYNC button placed directly below */}
              <div className="flex flex-col items-end gap-0.5 shrink-0">
                <div className="flex items-center gap-1 bg-background/90 px-1.5 py-0.5 rounded border border-accent/30 shadow-xs">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase font-mono">BPM</span>
                  <span className="text-xs font-mono font-black text-accent">
                    {Math.round((trackB.bpm || 124) * (deckB.speed / 100))}
                  </span>
                </div>
                <button
                  data-testid="btn-match-bpm-b"
                  onClick={matchBpmToDeckA}
                  disabled={!deckB.hasFile}
                  className="flex items-center justify-center gap-1 py-0.5 px-1.5 rounded border border-accent/50 bg-accent/15 hover:bg-accent/25 text-accent text-[9px] font-mono font-bold tracking-wider transition-all disabled:opacity-40 shadow-xs"
                  title="Sync tempo & pitch to Deck A's current BPM"
                >
                  SYNC TO A ({Math.round((trackA.bpm || 120) * (deckA.speed / 100))})
                </button>
              </div>
            </div>

            {/* Combined Single Line: Album, Year, Genre */}
            <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono text-muted-foreground w-full overflow-hidden">
              <span className="text-[9px] font-bold text-muted-foreground/70 uppercase tracking-wider shrink-0 bg-background/80 px-1 py-0.2 rounded border border-border/40">
                ALBUM
              </span>
              <span className="text-foreground/90 font-medium truncate shrink min-w-0" title={trackB.album || "—"}>
                {trackB.album || "—"}
              </span>
              <span className="text-muted-foreground/30 shrink-0">•</span>
              <span className="text-foreground/80 shrink-0" title={`Year: ${trackB.year || "—"}`}>
                {trackB.year || "—"}
              </span>
              <span className="text-muted-foreground/30 shrink-0">•</span>
              <span className="text-foreground/80 truncate shrink-0 max-w-[110px]" title={`Genre: ${trackB.genre || "—"}`}>
                {trackB.genre || "—"}
              </span>
            </div>
          </div>

          {/* Mini Turntable Jog & Waveform Row */}
          <div className="flex items-center gap-2 mb-2">
            <div
              className={`w-12 h-12 rounded-full border-2 ${
                deckB.playing ? "border-accent shadow-[0_0_12px_rgba(245,158,11,0.4)]" : "border-border/60"
              } bg-neutral-950 relative flex items-center justify-center shrink-0 transition-all ${
                deckB.playing ? "animate-spin" : ""
              }`}
              style={{ animationDuration: `${(60 / (deckB.speed || 100)) * 1.8}s` }}
              title={deckB.playing ? "Turntable spinning" : "Turntable stopped"}
            >
              <div className="absolute inset-1 rounded-full border border-neutral-800" />
              <div className="absolute inset-2.5 rounded-full border border-neutral-700/50" />
              <div className="w-4 h-4 rounded-full bg-accent/20 border border-accent flex items-center justify-center">
                <span className="text-[8px] font-black font-mono text-accent">B</span>
              </div>
              <div className="absolute top-0.5 w-0.5 h-1.5 rounded-full bg-accent" />
            </div>

            {/* Waveform — real-time spectrum with orange CUE marker */}
            <canvas
              ref={canvasBRef}
              width={560}
              height={48}
              className="flex-1 h-12 bg-background/50 border border-border/50 rounded"
            />
          </div>

          {/* Progress bar — clickable with orange CUE marker */}
          <div
            className="relative h-2 bg-secondary rounded-full mb-1.5 cursor-pointer"
            onClick={seekB}
          >
            {/* Orange CUE Marker Indicator */}
            {deckB.hasFile && (
              <div
                className="absolute top-0 bottom-0 w-1 bg-amber-500 rounded-full z-10 -translate-x-1/2 pointer-events-none shadow-[0_0_8px_rgba(245,158,11,0.9)]"
                style={{ left: `${durB > 0 ? (cuePointB / durB) * 100 : 0}%` }}
                title={`CUE: ${formatTime(cuePointB)}`}
              >
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold text-amber-500 bg-background/90 px-0.5 rounded border border-amber-500/50 leading-none py-0.5">
                  CUE
                </div>
              </div>
            )}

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

          {/* Track Controls on Left & Volume/Pitch Sliders on Right */}
          <div className="flex items-center gap-3 bg-secondary/20 p-2 rounded border border-border/40">
            {/* Left: Transport Buttons & MATCH BPM */}
            <div className="flex flex-col gap-1.5 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  data-testid="btn-deck-b-cue"
                  onPointerDown={handleCueDownB}
                  onPointerUp={handleCueUpB}
                  onPointerCancel={handleCueUpB}
                  disabled={!deckB.hasFile}
                  className={`flex items-center justify-center w-11 h-11 rounded-md border text-[13px] font-black transition-all disabled:opacity-40 select-none shadow-sm ${
                    Math.abs(deckB.currentTime - cuePointB) < 0.15
                      ? "bg-amber-500/25 border-amber-500 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)]"
                      : "border-accent/50 text-accent hover:bg-accent/15"
                  }`}
                  title="CUE: Press while paused to set/preview; press while playing to stop & jump back"
                >
                  CUE
                </button>
                <button
                  data-testid="btn-deck-b-play"
                  onClick={togglePlayB}
                  disabled={!deckB.hasFile}
                  className={`flex items-center justify-center w-11 h-11 rounded-md border transition-all disabled:opacity-40 shadow-sm ${
                    deckB.playing
                      ? "bg-accent/25 border-accent text-accent shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                      : "border-border text-foreground/90 hover:border-accent/60 hover:text-accent"
                  }`}
                >
                  {deckB.playing ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <button
                  data-testid="btn-deck-b-stop"
                  onClick={stopB}
                  disabled={!deckB.hasFile}
                  className="flex items-center justify-center w-11 h-11 rounded-md border border-border text-muted-foreground hover:border-border/80 hover:text-foreground disabled:opacity-40 shadow-sm"
                  title="Stop (resets playback and cue marker to beginning)"
                >
                  <Square size={16} />
                </button>
                <button
                  data-testid="btn-deck-b-next"
                  className="flex items-center justify-center w-11 h-11 rounded-md border border-border text-muted-foreground hover:border-accent/50 hover:text-accent shadow-sm"
                >
                  <SkipForward size={18} />
                </button>
              </div>
            </div>

            {/* Right: Sound Volume & Pitch Sliders */}
            <div className="flex-1 space-y-1.5 border-l border-border/50 pl-3">
              <div className="flex items-center gap-2">
                <Volume2 size={11} className="text-muted-foreground shrink-0" />
                <input
                  data-testid="slider-deck-b-volume"
                  type="range" min={0} max={100} value={deckB.volume}
                  onChange={(e) => setDeckB((p) => ({ ...p, volume: +e.target.value }))}
                  className="flex-1 h-1 accent-accent cursor-pointer"
                />
                <span className="text-[11px] font-mono font-bold text-accent w-8 text-right">{deckB.volume}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Gauge size={11} className="text-muted-foreground shrink-0" />
                <input
                  data-testid="slider-deck-b-speed"
                  type="range" min={50} max={150} value={deckB.speed}
                  onChange={(e) => setDeckB((p) => ({ ...p, speed: +e.target.value }))}
                  className="flex-1 h-1 accent-accent cursor-pointer"
                />
                <span className="text-[11px] font-mono font-bold text-accent w-8 text-right">{deckB.speed}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
