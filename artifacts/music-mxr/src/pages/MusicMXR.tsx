import { useState, useRef, useCallback, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Radio, Palette } from "lucide-react";
import { useTheme, THEMES, type Theme } from "@/hooks/useTheme";

import DeckPlayer, { LoadedTrack } from "@/components/DeckPlayer";
import FileSearch from "@/components/FileSearch";
import SongQueue, { QueueTrack } from "@/components/SongQueue";
import PlayHistory from "@/components/PlayHistory";
import Equalizer from "@/components/Equalizer";
import StreamerPanel from "@/components/StreamerPanel";
import { audioEngine } from "@/lib/audioEngine";

type PanelId = "decks" | "search" | "queue-history" | "eq-streamer";

const PANEL_IDS: PanelId[] = ["decks", "search", "queue-history", "eq-streamer"];

const DEFAULT_HEIGHTS: Record<PanelId, number> = {
  decks: 340,
  search: 270,
  "queue-history": 275,
  "eq-streamer": 245,
};

const MIN_HEIGHT = 120;

function HResizeHandle({ onDrag }: { onDrag: (dx: number) => void }) {
  const dragging = useRef(false);
  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
  };
  const onMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    onDrag(e.movementX);
  };
  const onUp = () => { dragging.current = false; };
  return (
    <div
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      className="w-2 flex-shrink-0 cursor-ew-resize self-stretch flex items-center justify-center group hover:bg-primary/15 transition-colors"
      title="Drag to resize columns"
    >
      <div className="w-px h-10 rounded-full bg-border group-hover:bg-primary/50 transition-colors" />
    </div>
  );
}

interface DraggablePanelProps {
  id: string;
  height: number;
  onResize: (delta: number) => void;
  children: React.ReactNode;
}

function DraggablePanel({ id, height, onResize, children }: DraggablePanelProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const resizeDragging = useRef(false);
  const resizeStartY = useRef(0);

  const outerStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
    position: "relative",
    zIndex: isDragging ? 50 : undefined,
  };

  const onResizeDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeDragging.current = true;
    resizeStartY.current = e.clientY;
  };
  const onResizeMove = (e: React.PointerEvent) => {
    if (!resizeDragging.current) return;
    const delta = e.clientY - resizeStartY.current;
    resizeStartY.current = e.clientY;
    onResize(delta);
  };
  const onResizeUp = () => { resizeDragging.current = false; };

  return (
    <div ref={setNodeRef} style={outerStyle}>
      {/* Drag handle — top-right corner overlay */}
      <div
        {...attributes}
        {...listeners}
        className="absolute top-2 right-2 z-20 cursor-grab active:cursor-grabbing text-muted-foreground/25 hover:text-muted-foreground/80 transition-colors"
        title="Drag to reorder panel"
      >
        <GripVertical size={13} />
      </div>

      {/* Content at controlled height */}
      <div style={{ height: `${height}px`, overflow: "hidden" }}>
        <div className="h-full overflow-y-auto">
          {children}
        </div>
      </div>

      {/* Vertical resize handle */}
      <div
        onPointerDown={onResizeDown}
        onPointerMove={onResizeMove}
        onPointerUp={onResizeUp}
        className="h-2.5 cursor-ns-resize flex items-center justify-center group hover:bg-primary/10 transition-colors"
        title="Drag to resize panel height"
      >
        <div className="w-12 h-px rounded-full bg-border/60 group-hover:bg-primary/50 transition-colors" />
      </div>
    </div>
  );
}

function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const active = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-2 py-1 rounded border border-border/60 bg-secondary/60 hover:bg-secondary text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors"
        title="Change theme"
      >
        <Palette size={11} />
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: active.dotA }} />
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: active.dotB }} />
        </span>
        <span className="uppercase tracking-wider">{active.label}</span>
      </button>

      {open && (
        <div className="absolute right-0 bottom-full mb-1.5 z-[100] bg-card border border-border rounded shadow-xl p-1.5 flex flex-col gap-0.5 min-w-[130px]">
          {THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTheme(t.id as Theme); setOpen(false); }}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-[11px] font-mono w-full text-left transition-colors
                ${theme === t.id
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
            >
              <span className="flex gap-1 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: t.dotA }} />
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: t.dotB }} />
              </span>
              <span className="uppercase tracking-wider">{t.label}</span>
              {theme === t.id && <span className="ml-auto text-primary text-[9px]">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MasterVuMeter() {
  const [levels, setLevels] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    let animId: number;
    const update = () => {
      const [l, r] = audioEngine.getMasterLevels();
      setLevels([l, r]);
      animId = requestAnimationFrame(update);
    };
    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, []);

  const [leftLvl, rightLvl] = levels;
  const leftActiveCount = Math.round(leftLvl * 12);
  const rightActiveCount = Math.round(rightLvl * 12);

  return (
    <div className="hidden md:flex items-center gap-2 bg-background/80 border border-border/70 rounded-md px-3 py-1 shadow-inner">
      <span className="text-[10px] font-mono font-bold text-muted-foreground/80 tracking-wider">MASTER VU</span>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-0.5">
          <span className="text-[9px] font-mono text-muted-foreground/60 w-2.5">L</span>
          <div className="flex items-center gap-0.5">
            {[...Array(12)].map((_, i) => {
              const isLit = i < leftActiveCount;
              const isGreen = i < 7;
              const isYellow = i >= 7 && i < 10;
              const isRed = i >= 10;

              const litColor = isGreen
                ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]"
                : isYellow
                ? "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]"
                : "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.9)]";

              const dimColor = isGreen
                ? "bg-emerald-950/60"
                : isYellow
                ? "bg-amber-950/60"
                : "bg-red-950/60";

              return (
                <div
                  key={`l-${i}`}
                  className={`w-1.5 h-2.5 rounded-[1px] dj-led-segment transition-colors duration-75 ${
                    isLit ? litColor : dimColor
                  }`}
                />
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <span className="text-[9px] font-mono text-muted-foreground/60 w-2.5">R</span>
          <div className="flex items-center gap-0.5">
            {[...Array(12)].map((_, i) => {
              const isLit = i < rightActiveCount;
              const isGreen = i < 7;
              const isYellow = i >= 7 && i < 10;
              const isRed = i >= 10;

              const litColor = isGreen
                ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]"
                : isYellow
                ? "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]"
                : "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.9)]";

              const dimColor = isGreen
                ? "bg-emerald-950/60"
                : isYellow
                ? "bg-amber-950/60"
                : "bg-red-950/60";

              return (
                <div
                  key={`r-${i}`}
                  className={`w-1.5 h-2.5 rounded-[1px] dj-led-segment transition-colors duration-75 ${
                    isLit ? litColor : dimColor
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const DECK_A_KEY = "mxr-deck-a-loaded";
const DECK_B_KEY = "mxr-deck-b-loaded";

export default function MusicMXR() {
  const [autoMix, setAutoMix] = useState(false);
  const [extraQueueTracks, setExtraQueueTracks] = useState<QueueTrack[]>([]);

  const [deckALoaded, setDeckALoaded] = useState<LoadedTrack | undefined>(() => {
    try {
      const stored = localStorage.getItem(DECK_A_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return undefined;
  });

  const [deckBLoaded, setDeckBLoaded] = useState<LoadedTrack | undefined>(() => {
    try {
      const stored = localStorage.getItem(DECK_B_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return undefined;
  });

  useEffect(() => {
    try {
      if (deckALoaded) {
        const clean = { ...deckALoaded, url: undefined };
        localStorage.setItem(DECK_A_KEY, JSON.stringify(clean));
      }
    } catch {}
  }, [deckALoaded]);

  useEffect(() => {
    try {
      if (deckBLoaded) {
        const clean = { ...deckBLoaded, url: undefined };
        localStorage.setItem(DECK_B_KEY, JSON.stringify(clean));
      }
    } catch {}
  }, [deckBLoaded]);

  const [panelOrder, setPanelOrder] = useState<PanelId[]>(() => {
    try {
      const s = localStorage.getItem("mxr-panel-order");
      if (s) {
        const p = JSON.parse(s) as string[];
        if (Array.isArray(p) && p.length === PANEL_IDS.length && p.every((id) => (PANEL_IDS as string[]).includes(id))) return p as PanelId[];
      }
    } catch {}
    return [...PANEL_IDS];
  });

  const [panelHeights, setPanelHeights] = useState<Record<PanelId, number>>(() => {
    try {
      const s = localStorage.getItem("mxr-panel-heights");
      if (s) return { ...DEFAULT_HEIGHTS, ...(JSON.parse(s) as Record<string, number>) };
    } catch {}
    return { ...DEFAULT_HEIGHTS };
  });

  // Column widths for side-by-side rows (left column, px)
  const [queueColWidth, setQueueColWidth] = useState(() => {
    try { return Number(localStorage.getItem("mxr-queue-col")) || 560; } catch { return 560; }
  });
  const [eqColWidth, setEqColWidth] = useState(() => {
    try { return Number(localStorage.getItem("mxr-eq-col")) || 620; } catch { return 620; }
  });

  useEffect(() => { localStorage.setItem("mxr-panel-order", JSON.stringify(panelOrder)); }, [panelOrder]);
  useEffect(() => { localStorage.setItem("mxr-panel-heights", JSON.stringify(panelHeights)); }, [panelHeights]);
  useEffect(() => { localStorage.setItem("mxr-queue-col", String(queueColWidth)); }, [queueColWidth]);
  useEffect(() => { localStorage.setItem("mxr-eq-col", String(eqColWidth)); }, [eqColWidth]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setPanelOrder((order) => {
        const oldIdx = order.indexOf(active.id as PanelId);
        const newIdx = order.indexOf(over.id as PanelId);
        return arrayMove(order, oldIdx, newIdx);
      });
    }
  };

  const adjustHeight = useCallback((id: PanelId, delta: number) => {
    setPanelHeights((h) => ({ ...h, [id]: Math.max(MIN_HEIGHT, h[id] + delta) }));
  }, []);

  const handleAddToQueue = useCallback((track: { id: string; title: string; artist: string; duration: string; url?: string }) => {
    setExtraQueueTracks((prev) => [
      ...prev,
      { ...track, id: `added-${Date.now()}-${track.id}` },
    ]);
  }, []);

  const renderPanelContent = (id: PanelId) => {
    switch (id) {
      case "decks":
        return (
          <DeckPlayer
            autoMix={autoMix}
            onAutoMixToggle={() => setAutoMix((v) => !v)}
            deckALoaded={deckALoaded}
            deckBLoaded={deckBLoaded}
          />
        );
      case "search":
        return (
          <FileSearch
            onAddToQueue={handleAddToQueue}
            onLoadToDeckA={setDeckALoaded}
            onLoadToDeckB={setDeckBLoaded}
          />
        );
      case "queue-history":
        return (
          <div className="flex gap-0 h-full">
            <div style={{ width: `${Math.max(200, queueColWidth)}px`, flexShrink: 0 }} className="h-full overflow-hidden">
              <SongQueue extraTracks={extraQueueTracks} />
            </div>
            <HResizeHandle onDrag={(dx) => setQueueColWidth((w) => Math.max(200, w + dx))} />
            <div className="flex-1 min-w-[180px] h-full overflow-hidden">
              <PlayHistory
                onLoadToDeckA={setDeckALoaded}
                onLoadToDeckB={setDeckBLoaded}
                onAddToQueue={handleAddToQueue}
              />
            </div>
          </div>
        );
      case "eq-streamer":
        return (
          <div className="flex gap-0 h-full">
            <div style={{ width: `${Math.max(200, eqColWidth)}px`, flexShrink: 0 }} className="h-full overflow-hidden">
              <Equalizer />
            </div>
            <HResizeHandle onDrag={(dx) => setEqColWidth((w) => Math.max(200, w + dx))} />
            <div className="flex-1 min-w-[180px] h-full overflow-hidden">
              <StreamerPanel />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Title Bar - DJ Studio Console Aesthetic */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-card/95 backdrop-blur border-b border-border/80 shrink-0 shadow-sm relative z-40">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shadow-[0_0_12px_rgba(0,220,220,0.25)]">
              <Radio size={15} />
            </div>
            <div className="flex flex-col -space-y-0.5">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-sm font-black tracking-widest text-foreground font-mono leading-none">MUSIC MXR</span>
                <span className="text-[10px] text-primary font-mono bg-primary/10 px-1 py-0.2 rounded border border-primary/20 font-bold leading-none">
                  PRO v1.0
                </span>
              </div>
              <span className="text-[9px] font-mono text-muted-foreground tracking-wider uppercase leading-none pt-0.5">
                Dual-Deck Broadcast Station
              </span>
            </div>
          </div>
        </div>

        {/* Center: Stereo Master VU Meter (Centered) */}
        <div className="flex items-center justify-center flex-1 mx-4">
          <MasterVuMeter />
        </div>

        {/* Right Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-secondary/40 border border-border/50 px-2.5 py-1 rounded">
            <div className="w-2 h-2 rounded-full bg-emerald-400 live-dot shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span className="text-[11px] font-mono font-bold text-emerald-400 tracking-wider">ENGINE READY</span>
          </div>
          <span className="text-[11px] font-mono text-muted-foreground/70 bg-background/50 px-2 py-1 rounded border border-border/40">
            {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </div>

      {/* Main Content — draggable + resizable panels */}
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-1 space-y-2">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={panelOrder} strategy={verticalListSortingStrategy}>
            {panelOrder.map((id) => (
              <DraggablePanel
                key={id}
                id={id}
                height={panelHeights[id]}
                onResize={(delta) => adjustHeight(id, delta)}
              >
                {renderPanelContent(id)}
              </DraggablePanel>
            ))}
          </SortableContext>
        </DndContext>
      </div>

      {/* Status Bar / Footer with Theme Picker */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-card/90 border-t border-border/80 text-[11px] font-mono text-muted-foreground/75 shrink-0 relative z-50">
        <div className="flex items-center gap-2">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary/60" />
          <span>Local MP3 / MP4 support • Auto-mix with crossfade • 10-Band Hardware EQ • Live Streamer</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-muted-foreground/45 hidden sm:inline">Drag handle to reorder • Drag bottom edge to resize</span>
          <ThemePicker />
        </div>
      </div>
    </div>
  );
}
