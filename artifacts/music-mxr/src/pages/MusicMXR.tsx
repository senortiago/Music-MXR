import { useState } from "react";
import DeckPlayer from "@/components/DeckPlayer";
import FileSearch from "@/components/FileSearch";
import SongQueue, { QueueTrack } from "@/components/SongQueue";
import PlayHistory from "@/components/PlayHistory";
import Equalizer from "@/components/Equalizer";
import StreamerPanel from "@/components/StreamerPanel";
import { Radio } from "lucide-react";

export default function MusicMXR() {
  const [autoMix, setAutoMix] = useState(false);
  const [extraQueueTracks, setExtraQueueTracks] = useState<QueueTrack[]>([]);

  const handleAddToQueue = (track: { id: string; title: string; artist: string; duration: string }) => {
    setExtraQueueTracks((prev) => {
      if (prev.find((t) => t.id === track.id)) return prev;
      return [...prev, { ...track, id: `added-${Date.now()}-${track.id}` }];
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Title Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <Radio size={16} className="text-primary" />
          <span className="text-sm font-bold tracking-widest text-foreground">MUSIC MXR</span>
          <span className="text-[9px] text-muted-foreground font-mono bg-secondary px-1.5 py-0.5 rounded border border-border/50">
            v1.0
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[9px] text-muted-foreground font-mono">AUDIO ENGINE READY</span>
          </div>
          <span className="text-[9px] font-mono text-muted-foreground/50">
            {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Deck Player */}
        <DeckPlayer autoMix={autoMix} onAutoMixToggle={() => setAutoMix((v) => !v)} />

        {/* Search + File Browser */}
        <FileSearch onAddToQueue={handleAddToQueue} />

        {/* Queue + History side by side */}
        <div className="grid grid-cols-[1fr_340px] gap-3">
          <SongQueue extraTracks={extraQueueTracks} />
          <PlayHistory />
        </div>

        {/* Equalizer + Streamer side by side */}
        <div className="grid grid-cols-[1fr_380px] gap-3">
          <Equalizer />
          <StreamerPanel />
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-card border-t border-border text-[9px] font-mono text-muted-foreground/60 shrink-0">
        <span>Reads local mp3, mp4 formats  •  Auto-mix with fade in/out  •  Streams to Icecast server</span>
        <span>Music MXR — Professional Broadcast Console</span>
      </div>
    </div>
  );
}
