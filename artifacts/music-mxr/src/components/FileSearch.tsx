import { useState } from "react";
import { Search, Folder, FolderOpen, FileMusic, Film, Plus, ListPlus, ChevronRight, ChevronDown } from "lucide-react";

interface FileNode {
  id: string;
  name: string;
  type: "folder" | "mp3" | "mp4";
  children?: FileNode[];
  artist?: string;
  duration?: string;
}

const FILE_TREE: FileNode[] = [
  {
    id: "f1", name: "Hip Hop", type: "folder", children: [
      {
        id: "f1a", name: "Red Hot Chili Peppers", type: "folder", children: [
          { id: "t1", name: "Californication.mp3", type: "mp3", artist: "Red Hot Chili Peppers", duration: "8:06" },
          { id: "t2", name: "Oh My Goodness.mp3", type: "mp3", artist: "Red Hot Chili Peppers", duration: "3:44" },
          { id: "t3", name: "Scar Tissue.mp3", type: "mp3", artist: "Red Hot Chili Peppers", duration: "3:37" },
          { id: "t4", name: "Under the Bridge.mp3", type: "mp3", artist: "Red Hot Chili Peppers", duration: "4:24" },
        ]
      },
      {
        id: "f1b", name: "Tassé Ménorat", type: "folder", children: [
          { id: "t5", name: "Mamun.mp3", type: "mp3", artist: "Tassé Ménorat", duration: "6:16" },
          { id: "t6", name: "Dounia.mp3", type: "mp3", artist: "Tassé Ménorat", duration: "4:52" },
        ]
      },
      {
        id: "f1c", name: "Indiana Ekemvya", type: "folder", children: [
          { id: "t7", name: "Odds On.mp3", type: "mp3", artist: "Indiana Ekemvya", duration: "3:19" },
          { id: "t8", name: "Elevation.mp4", type: "mp4", artist: "Indiana Ekemvya", duration: "5:01" },
        ]
      },
    ]
  },
  {
    id: "f2", name: "Electronic", type: "folder", children: [
      {
        id: "f2a", name: "Daft Punk", type: "folder", children: [
          { id: "t9", name: "Get Lucky.mp3", type: "mp3", artist: "Daft Punk", duration: "4:08" },
          { id: "t10", name: "Harder Better Faster.mp3", type: "mp3", artist: "Daft Punk", duration: "3:45" },
          { id: "t11", name: "One More Time.mp3", type: "mp3", artist: "Daft Punk", duration: "5:20" },
        ]
      },
      {
        id: "f2b", name: "The Weeknd", type: "folder", children: [
          { id: "t12", name: "Blinding Lights.mp3", type: "mp3", artist: "The Weeknd", duration: "3:20" },
          { id: "t13", name: "Starboy.mp4", type: "mp4", artist: "The Weeknd", duration: "3:50" },
        ]
      },
    ]
  },
  {
    id: "f3", name: "R&B", type: "folder", children: [
      { id: "t14", name: "AZAFES - BS.mp3", type: "mp3", artist: "AZAFES", duration: "6:16" },
      { id: "t15", name: "Smooth.mp3", type: "mp3", artist: "Santana ft Rob Thomas", duration: "4:59" },
    ]
  },
];

const ALL_TRACKS = [
  { id: "t1", title: "Californication", artist: "Red Hot Chili Peppers", duration: "8:06" },
  { id: "t2", title: "Oh My Goodness", artist: "Red Hot Chili Peppers", duration: "3:44" },
  { id: "t3", title: "Scar Tissue", artist: "Red Hot Chili Peppers", duration: "3:37" },
  { id: "t4", title: "Under the Bridge", artist: "Red Hot Chili Peppers", duration: "4:24" },
  { id: "t5", title: "Mamun", artist: "Tassé Ménorat", duration: "6:16" },
  { id: "t6", title: "Dounia", artist: "Tassé Ménorat", duration: "4:52" },
  { id: "t7", title: "Odds On", artist: "Indiana Ekemvya", duration: "3:19" },
  { id: "t8", title: "Elevation", artist: "Indiana Ekemvya", duration: "5:01" },
  { id: "t9", title: "Get Lucky", artist: "Daft Punk", duration: "4:08" },
  { id: "t10", title: "Harder Better Faster", artist: "Daft Punk", duration: "3:45" },
  { id: "t11", title: "One More Time", artist: "Daft Punk", duration: "5:20" },
  { id: "t12", title: "Blinding Lights", artist: "The Weeknd", duration: "3:20" },
  { id: "t13", title: "Starboy", artist: "The Weeknd", duration: "3:50" },
  { id: "t14", title: "AZAFES - BS", artist: "AZAFES", duration: "6:16" },
  { id: "t15", title: "Smooth", artist: "Santana ft Rob Thomas", duration: "4:59" },
];

interface Props {
  onAddToQueue: (track: { id: string; title: string; artist: string; duration: string }) => void;
}

function TreeNode({ node, depth = 0 }: { node: FileNode; depth?: number }) {
  const [open, setOpen] = useState(depth === 0);

  if (node.type === "folder") {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1 w-full text-left py-0.5 px-1 rounded hover:bg-secondary/50 transition-colors group"
          style={{ paddingLeft: `${depth * 12 + 4}px` }}
        >
          {open ? (
            <ChevronDown size={10} className="text-muted-foreground shrink-0" />
          ) : (
            <ChevronRight size={10} className="text-muted-foreground shrink-0" />
          )}
          {open ? (
            <FolderOpen size={11} className="text-accent shrink-0" />
          ) : (
            <Folder size={11} className="text-muted-foreground shrink-0" />
          )}
          <span className="text-[10px] text-foreground/80 truncate">{node.name}</span>
        </button>
        {open && node.children?.map((child) => (
          <TreeNode key={child.id} node={child} depth={depth + 1} />
        ))}
      </div>
    );
  }

  const Icon = node.type === "mp4" ? Film : FileMusic;
  return (
    <div
      className="flex items-center gap-1 py-0.5 px-1 hover:bg-secondary/50 rounded group cursor-default"
      style={{ paddingLeft: `${depth * 12 + 4}px` }}
    >
      <Icon size={10} className={node.type === "mp4" ? "text-chart-3 shrink-0" : "text-primary/70 shrink-0"} />
      <span className="text-[10px] text-muted-foreground truncate flex-1">{node.name}</span>
      {node.duration && (
        <span className="text-[9px] font-mono text-muted-foreground/60 shrink-0">{node.duration}</span>
      )}
    </div>
  );
}

export default function FileSearch({ onAddToQueue }: Props) {
  const [query, setQuery] = useState("");

  const results = query.trim().length > 0
    ? ALL_TRACKS.filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) ||
          t.artist.toLowerCase().includes(query.toLowerCase())
      )
    : ALL_TRACKS;

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      {/* Search bar */}
      <div className="relative mb-3">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          data-testid="input-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tracks, artists... (live results)"
          className="w-full bg-background border border-input rounded pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
        />
        {query && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-primary font-mono">
            {results.length} found
          </span>
        )}
      </div>

      <div className="grid grid-cols-[200px_1fr] gap-3">
        {/* File Tree */}
        <div className="border border-border/50 rounded bg-background/50">
          <div className="px-2 py-1 border-b border-border/50 flex items-center gap-1.5">
            <Folder size={10} className="text-accent" />
            <span className="text-[9px] font-bold tracking-wider text-muted-foreground uppercase">Library</span>
          </div>
          <div className="p-1 max-h-48 overflow-y-auto">
            {FILE_TREE.map((node) => (
              <TreeNode key={node.id} node={node} depth={0} />
            ))}
          </div>
        </div>

        {/* Search Results */}
        <div className="border border-border/50 rounded bg-background/50">
          <div className="px-2 py-1 border-b border-border/50 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Search size={10} className="text-primary" />
              <span className="text-[9px] font-bold tracking-wider text-muted-foreground uppercase">
                {query ? `Results for "${query}"` : "All Tracks"}
              </span>
            </div>
            <span className="text-[9px] font-mono text-muted-foreground">{results.length} tracks</span>
          </div>
          <div className="max-h-48 overflow-y-auto">
            {results.length === 0 ? (
              <div className="p-4 text-center text-[10px] text-muted-foreground">No tracks found</div>
            ) : (
              results.map((track, i) => (
                <div
                  key={track.id}
                  className="flex items-center gap-2 px-2 py-1.5 hover:bg-secondary/50 border-b border-border/30 last:border-0 group transition-colors"
                  data-testid={`result-track-${track.id}`}
                >
                  <span className="text-[9px] font-mono text-muted-foreground/50 w-4 shrink-0">{i + 1}.</span>
                  <FileMusic size={10} className="text-primary/60 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-foreground truncate block">{track.artist} – {track.title}</span>
                  </div>
                  <span className="text-[9px] font-mono text-muted-foreground shrink-0">{track.duration}</span>
                  <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      data-testid={`btn-add-queue-${track.id}`}
                      onClick={() => onAddToQueue(track)}
                      title="Add to Queue"
                      className="flex items-center justify-center w-5 h-5 rounded bg-primary/20 border border-primary/40 text-primary hover:bg-primary/30 transition-colors"
                    >
                      <ListPlus size={10} />
                    </button>
                    <button
                      data-testid={`btn-add-deck-${track.id}`}
                      title="Load to Deck"
                      className="flex items-center justify-center w-5 h-5 rounded bg-accent/20 border border-accent/40 text-accent hover:bg-accent/30 transition-colors"
                    >
                      <Plus size={10} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
