import { useState, useEffect, useRef } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X, Play, ListMusic } from "lucide-react";

export interface QueueTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
}

const INITIAL_QUEUE: QueueTrack[] = [
  { id: "q1", title: "Californication", artist: "Red Hot Chili Peppers", duration: "8:06" },
  { id: "q2", title: "Mamun", artist: "Tassé Ménorat", duration: "6:16" },
  { id: "q3", title: "Odds On", artist: "Indiana Ekemvya", duration: "3:19" },
  { id: "q4", title: "Get Lucky", artist: "Daft Punk", duration: "4:08" },
  { id: "q5", title: "Blinding Lights", artist: "The Weeknd", duration: "3:20" },
  { id: "q6", title: "Harder Better Faster", artist: "Daft Punk", duration: "3:45" },
  { id: "q7", title: "AZAFES - BS", artist: "AZAFES", duration: "6:16" },
];

function SortableRow({ track, index, onRemove, isNext }: {
  track: QueueTrack;
  index: number;
  onRemove: (id: string) => void;
  isNext: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: track.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 999 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid={`queue-row-${track.id}`}
      className={`flex items-center gap-2 px-2 py-1.5 border-b border-border/30 last:border-0 group transition-colors ${
        isNext
          ? "bg-primary/5 border-l-2 border-l-primary"
          : "hover:bg-secondary/40"
      }`}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted-foreground/60 hover:text-primary shrink-0"
        data-testid={`drag-handle-${track.id}`}
      >
        <GripVertical size={12} />
      </div>

      {/* Index */}
      <span className={`text-[11px] font-mono w-5 shrink-0 text-right ${isNext ? "text-primary font-bold" : "text-muted-foreground/50"}`}>
        {index + 1}.
      </span>

      {/* Play indicator */}
      {isNext ? (
        <Play size={9} className="text-primary shrink-0 fill-current" />
      ) : (
        <div className="w-2 shrink-0" />
      )}

      {/* Track info */}
      <div className="flex-1 min-w-0">
        <span className={`text-[12px] truncate block ${isNext ? "text-primary font-medium" : "text-foreground/80"}`}>
          {track.artist} – {track.title}
        </span>
      </div>

      {/* Duration */}
      <span className="text-[11px] font-mono text-muted-foreground shrink-0">{track.duration}</span>

      {/* Remove */}
      <button
        data-testid={`btn-remove-queue-${track.id}`}
        onClick={() => onRemove(track.id)}
        className="w-4 h-4 flex items-center justify-center rounded text-muted-foreground/40 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all shrink-0"
      >
        <X size={10} />
      </button>
    </div>
  );
}

interface Props {
  extraTracks?: QueueTrack[];
}

const STORAGE_KEY = "mxr-song-queue";

export default function SongQueue({ extraTracks = [] }: Props) {
  const [queue, setQueue] = useState<QueueTrack[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [...INITIAL_QUEUE];
  });
  const seenIds = useRef(new Set<string>());

  useEffect(() => {
    queue.forEach((t) => seenIds.current.add(t.id));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
    } catch {}
  }, [queue]);

  useEffect(() => {
    const newTracks = extraTracks.filter((t) => !seenIds.current.has(t.id));
    if (newTracks.length === 0) return;
    newTracks.forEach((t) => seenIds.current.add(t.id));
    setQueue((q) => [...q, ...newTracks]);
  }, [extraTracks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIdx = queue.findIndex((t) => t.id === active.id);
      const newIdx = queue.findIndex((t) => t.id === over.id);
      setQueue(arrayMove(queue, oldIdx, newIdx));
    }
  };

  const removeTrack = (id: string) => setQueue((q) => q.filter((t) => t.id !== id));

  const totalDuration = queue.reduce((acc, t) => {
    const [m, s] = t.duration.split(":").map(Number);
    return acc + m * 60 + s;
  }, 0);
  const totalMin = Math.floor(totalDuration / 60);
  const totalSec = totalDuration % 60;

  return (
    <div className="bg-card border border-border rounded-lg p-3 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2 shrink-0">
        <div className="flex items-center gap-2">
          <ListMusic size={13} className="text-primary" />
          <h3 className="text-[12px] font-bold tracking-widest text-muted-foreground uppercase">Song Queue</h3>
          <span className="text-[11px] bg-primary/20 text-primary px-1.5 rounded font-mono border border-primary/30">
            {queue.length} tracks
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-muted-foreground">
            {totalMin}:{totalSec.toString().padStart(2, "0")} total
          </span>
          <button
            data-testid="btn-clear-queue"
            onClick={() => setQueue([])}
            className="text-[11px] text-muted-foreground/50 hover:text-destructive transition-colors px-1.5 py-0.5 border border-border/50 rounded"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Single-column sortable list */}
      <div className="border border-border/50 rounded bg-background/50 flex-1 overflow-y-auto">
        {queue.length === 0 ? (
          <div className="p-6 text-center text-[12px] text-muted-foreground">
            Queue is empty — search for tracks to add
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={queue.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              {queue.map((track, i) => (
                <SortableRow
                  key={track.id}
                  track={track}
                  index={i}
                  onRemove={removeTrack}
                  isNext={i === 0}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
