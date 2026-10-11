import { useState, useEffect } from "react";
import { History, Trash2, Clock } from "lucide-react";
import type { LoadedTrack } from "@/components/DeckPlayer";

interface HistoryEntry {
  id: string;
  title: string;
  artist: string;
  album?: string;
  year?: string;
  genre?: string;
  trackNumber?: string;
  filename?: string;
  duration: string;
  playedAt: string;
}

const INITIAL_HISTORY: HistoryEntry[] = [
  { id: "h1", title: "Smooth", artist: "Santana ft. Rob Thomas", album: "Supernatural", year: "1999", genre: "Latin Rock", trackNumber: "5", filename: "05. Santana - Smooth.mp3", duration: "4:59", playedAt: "22:14" },
  { id: "h2", title: "One More Time", artist: "Daft Punk", album: "Discovery", year: "2001", genre: "French House", trackNumber: "1", filename: "01. Daft Punk - One More Time.mp3", duration: "5:20", playedAt: "22:08" },
  { id: "h3", title: "Under the Bridge", artist: "Red Hot Chili Peppers", album: "Blood Sugar Sex Magik", year: "1991", genre: "Alternative Rock", trackNumber: "11", filename: "11. Red Hot Chili Peppers - Under the Bridge.mp3", duration: "4:24", playedAt: "22:03" },
  { id: "h4", title: "Dounia", artist: "Tassé Ménorat", album: "African Waves", year: "2018", genre: "Afrobeat", trackNumber: "2", filename: "02. Tassé Ménorat - Dounia.mp3", duration: "4:52", playedAt: "21:58" },
  { id: "h5", title: "AZAFES – BS", artist: "AZAFES", album: "Underground Sessions", year: "2022", genre: "R&B", trackNumber: "2", filename: "02. AZAFES - BS.mp3", duration: "6:16", playedAt: "21:51" },
];

interface Props {
  onLoadToDeckA: (track: LoadedTrack) => void;
  onLoadToDeckB: (track: LoadedTrack) => void;
  onAddToQueue: (track: { id: string; title: string; artist: string; duration: string }) => void;
}

const ABQ_A = "text-[11px] font-bold px-1.5 py-0.5 rounded border bg-primary/20 border-primary/50 text-primary hover:bg-primary/30 transition-colors";
const ABQ_B = "text-[11px] font-bold px-1.5 py-0.5 rounded border bg-accent/20 border-accent/50 text-accent hover:bg-accent/30 transition-colors";
const ABQ_Q = "text-[11px] font-bold px-1.5 py-0.5 rounded border bg-secondary border-border text-muted-foreground hover:border-primary/40 transition-colors";

const HISTORY_STORAGE_KEY = "mxr-play-history";

export default function PlayHistory({ onLoadToDeckA, onLoadToDeckB, onAddToQueue }: Props) {
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return INITIAL_HISTORY;
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {}
  }, [history]);

  return (
    <div className="bg-card border border-border rounded-lg p-3 h-full flex flex-col">
      <div className="flex items-center justify-between mb-2 shrink-0">
        <div className="flex items-center gap-2">
          <History size={13} className="text-muted-foreground" />
          <h3 className="text-[12px] font-bold tracking-widest text-muted-foreground uppercase">Play History</h3>
          <span className="text-[11px] bg-secondary text-muted-foreground px-1.5 rounded font-mono border border-border/50">
            {history.length} played
          </span>
        </div>
        <button
          data-testid="btn-clear-history"
          onClick={() => setHistory([])}
          className="flex items-center gap-1 text-[11px] text-muted-foreground/50 hover:text-destructive transition-colors px-1.5 py-0.5 border border-border/50 rounded"
        >
          <Trash2 size={9} />
          Clear
        </button>
      </div>

      <div className="border border-border/50 rounded bg-background/50 flex-1 overflow-y-auto">
        {history.length === 0 ? (
          <div className="p-4 text-center text-[12px] text-muted-foreground">No play history yet</div>
        ) : (
          [...history].reverse().map((entry, i) => (
            <div
              key={entry.id}
              data-testid={`history-row-${entry.id}`}
              className={`flex items-center gap-1.5 px-2 py-1.5 border-b border-border/30 last:border-0 transition-colors ${
                i === 0 ? "bg-primary/5" : "hover:bg-secondary/30"
              }`}
            >
              <span className="text-[11px] font-mono text-muted-foreground/40 w-4 text-right shrink-0">
                {history.length - i}.
              </span>
              <div className="flex-1 min-w-0">
                <span className={`text-[12px] truncate block ${i === 0 ? "text-primary" : "text-foreground/70"}`}>
                  {entry.artist} – {entry.title}
                </span>
              </div>
              <span className="text-[11px] font-mono text-muted-foreground shrink-0">{entry.duration}</span>
              <div className="flex items-center gap-1 shrink-0">
                <Clock size={9} className="text-muted-foreground/40" />
                <span className="text-[11px] font-mono text-muted-foreground/50">{entry.playedAt}</span>
              </div>
              <div className="flex gap-0.5 shrink-0">
                <button
                  data-testid={`btn-history-deck-a-${entry.id}`}
                  onClick={() => onLoadToDeckA({
                    title: entry.title,
                    artist: entry.artist,
                    album: entry.album,
                    year: entry.year,
                    genre: entry.genre,
                    trackNumber: entry.trackNumber,
                    filename: entry.filename,
                    duration: entry.duration,
                  })}
                  className={ABQ_A}
                  title="Load to Deck A"
                >
                  A
                </button>
                <button
                  data-testid={`btn-history-deck-b-${entry.id}`}
                  onClick={() => onLoadToDeckB({
                    title: entry.title,
                    artist: entry.artist,
                    album: entry.album,
                    year: entry.year,
                    genre: entry.genre,
                    trackNumber: entry.trackNumber,
                    filename: entry.filename,
                    duration: entry.duration,
                  })}
                  className={ABQ_B}
                  title="Load to Deck B"
                >
                  B
                </button>
                <button
                  data-testid={`btn-history-queue-${entry.id}`}
                  onClick={() => onAddToQueue({ id: entry.id, title: entry.title, artist: entry.artist, duration: entry.duration })}
                  className={ABQ_Q}
                  title="Add to Queue"
                >
                  Q
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
