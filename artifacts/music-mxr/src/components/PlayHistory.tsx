import { useState } from "react";
import { History, Trash2, Clock } from "lucide-react";

interface HistoryEntry {
  id: string;
  title: string;
  artist: string;
  duration: string;
  playedAt: string;
}

const INITIAL_HISTORY: HistoryEntry[] = [
  { id: "h1", title: "Smooth", artist: "Santana ft Rob Thomas", duration: "4:59", playedAt: "22:14" },
  { id: "h2", title: "One More Time", artist: "Daft Punk", duration: "5:20", playedAt: "22:08" },
  { id: "h3", title: "Under the Bridge", artist: "Red Hot Chili Peppers", duration: "4:24", playedAt: "22:03" },
  { id: "h4", title: "Dounia", artist: "Tassé Ménorat", duration: "4:52", playedAt: "21:58" },
  { id: "h5", title: "AZAFES – BS", artist: "AZAFES", duration: "6:16", playedAt: "21:51" },
];

export default function PlayHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(INITIAL_HISTORY);

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <History size={13} className="text-muted-foreground" />
          <h3 className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">Play History</h3>
          <span className="text-[9px] bg-secondary text-muted-foreground px-1.5 rounded font-mono border border-border/50">
            {history.length} played
          </span>
        </div>
        <button
          data-testid="btn-clear-history"
          onClick={() => setHistory([])}
          className="flex items-center gap-1 text-[9px] text-muted-foreground/50 hover:text-destructive transition-colors px-1.5 py-0.5 border border-border/50 rounded"
        >
          <Trash2 size={9} />
          Clear
        </button>
      </div>

      <div className="border border-border/50 rounded bg-background/50 max-h-36 overflow-y-auto">
        {history.length === 0 ? (
          <div className="p-4 text-center text-[10px] text-muted-foreground">No play history yet</div>
        ) : (
          [...history].reverse().map((entry, i) => (
            <div
              key={entry.id}
              data-testid={`history-row-${entry.id}`}
              className={`flex items-center gap-2 px-2 py-1.5 border-b border-border/30 last:border-0 transition-colors ${
                i === 0 ? "bg-primary/5" : "hover:bg-secondary/30"
              }`}
            >
              <span className="text-[9px] font-mono text-muted-foreground/40 w-4 text-right shrink-0">
                {history.length - i}.
              </span>
              <div className="flex-1 min-w-0">
                <span className={`text-[10px] truncate block ${i === 0 ? "text-primary" : "text-foreground/70"}`}>
                  {entry.artist} – {entry.title}
                </span>
              </div>
              <span className="text-[9px] font-mono text-muted-foreground shrink-0">{entry.duration}</span>
              <div className="flex items-center gap-1 shrink-0">
                <Clock size={9} className="text-muted-foreground/40" />
                <span className="text-[9px] font-mono text-muted-foreground/50">{entry.playedAt}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
