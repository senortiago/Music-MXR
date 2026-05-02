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
import { GripVertical, Radio } from "lucide-react";

import DeckPlayer, { LoadedTrack } from "@/components/DeckPlayer";
import FileSearch from "@/components/FileSearch";
import SongQueue, { QueueTrack } from "@/components/SongQueue";
import PlayHistory from "@/components/PlayHistory";
import Equalizer from "@/components/Equalizer";
import StreamerPanel from "@/components/StreamerPanel";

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

export default function MusicMXR() {
  const [autoMix, setAutoMix] = useState(false);
  const [extraQueueTracks, setExtraQueueTracks] = useState<QueueTrack[]>([]);
  const [deckALoaded, setDeckALoaded] = useState<LoadedTrack | undefined>();
  const [deckBLoaded, setDeckBLoaded] = useState<LoadedTrack | undefined>();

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
      {/* Title Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <Radio size={16} className="text-primary" />
          <span className="text-sm font-bold tracking-widest text-foreground">MUSIC MXR</span>
          <span className="text-[11px] text-muted-foreground font-mono bg-secondary px-1.5 py-0.5 rounded border border-border/50">
            v1.0
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[11px] text-muted-foreground font-mono">AUDIO ENGINE READY</span>
          </div>
          <span className="text-[11px] font-mono text-muted-foreground/50">
            {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </div>

      {/* Main Content — draggable + resizable panels */}
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-1">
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

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-card border-t border-border text-[11px] font-mono text-muted-foreground/60 shrink-0">
        <span>Reads local mp3, mp4 formats  •  Auto-mix with fade in/out  •  Streams to Icecast server</span>
        <span className="text-muted-foreground/30">Drag grip to reorder panels  •  Drag bottom edge to resize</span>
      </div>
    </div>
  );
}
