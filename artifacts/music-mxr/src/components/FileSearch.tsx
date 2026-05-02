import { useState, useRef, useCallback, useEffect } from "react";
import {
  Search, Folder, FolderOpen, FileMusic, Film,
  ChevronRight, ChevronDown, FolderInput,
} from "lucide-react";
import type { LoadedTrack } from "@/components/DeckPlayer";

interface FileNode {
  id: string;
  name: string;
  type: "folder" | "mp3" | "mp4";
  children?: FileNode[];
  artist?: string;
  duration?: string;
  url?: string;
}

interface TrackInfo {
  id: string;
  title: string;
  artist: string;
  duration: string;
  url?: string;
}

const HARDCODED_TREE: FileNode[] = [
  {
    id: "f1", name: "Hip Hop", type: "folder", children: [
      {
        id: "f1a", name: "Red Hot Chili Peppers", type: "folder", children: [
          { id: "t1", name: "Californication.mp3", type: "mp3", artist: "Red Hot Chili Peppers", duration: "8:06" },
          { id: "t2", name: "Oh My Goodness.mp3", type: "mp3", artist: "Red Hot Chili Peppers", duration: "3:44" },
          { id: "t3", name: "Scar Tissue.mp3", type: "mp3", artist: "Red Hot Chili Peppers", duration: "3:37" },
          { id: "t4", name: "Under the Bridge.mp3", type: "mp3", artist: "Red Hot Chili Peppers", duration: "4:24" },
        ],
      },
      {
        id: "f1b", name: "Tassé Ménorat", type: "folder", children: [
          { id: "t5", name: "Mamun.mp3", type: "mp3", artist: "Tassé Ménorat", duration: "6:16" },
          { id: "t6", name: "Dounia.mp3", type: "mp3", artist: "Tassé Ménorat", duration: "4:52" },
        ],
      },
      {
        id: "f1c", name: "Indiana Ekemvya", type: "folder", children: [
          { id: "t7", name: "Odds On.mp3", type: "mp3", artist: "Indiana Ekemvya", duration: "3:19" },
          { id: "t8", name: "Elevation.mp4", type: "mp4", artist: "Indiana Ekemvya", duration: "5:01" },
        ],
      },
    ],
  },
  {
    id: "f2", name: "Electronic", type: "folder", children: [
      {
        id: "f2a", name: "Daft Punk", type: "folder", children: [
          { id: "t9", name: "Get Lucky.mp3", type: "mp3", artist: "Daft Punk", duration: "4:08" },
          { id: "t10", name: "Harder Better Faster.mp3", type: "mp3", artist: "Daft Punk", duration: "3:45" },
          { id: "t11", name: "One More Time.mp3", type: "mp3", artist: "Daft Punk", duration: "5:20" },
        ],
      },
      {
        id: "f2b", name: "The Weeknd", type: "folder", children: [
          { id: "t12", name: "Blinding Lights.mp3", type: "mp3", artist: "The Weeknd", duration: "3:20" },
          { id: "t13", name: "Starboy.mp4", type: "mp4", artist: "The Weeknd", duration: "3:50" },
        ],
      },
    ],
  },
  {
    id: "f3", name: "R&B", type: "folder", children: [
      { id: "t14", name: "AZAFES - BS.mp3", type: "mp3", artist: "AZAFES", duration: "6:16" },
      { id: "t15", name: "Smooth.mp3", type: "mp3", artist: "Santana ft Rob Thomas", duration: "4:59" },
    ],
  },
];

const HARDCODED_TRACKS: TrackInfo[] = [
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

const ABQ_A = "text-[9px] font-bold px-1.5 py-0.5 rounded border bg-primary/20 border-primary/50 text-primary hover:bg-primary/30 transition-colors";
const ABQ_B = "text-[9px] font-bold px-1.5 py-0.5 rounded border bg-accent/20 border-accent/50 text-accent hover:bg-accent/30 transition-colors";
const ABQ_Q = "text-[9px] font-bold px-1.5 py-0.5 rounded border bg-secondary border-border text-muted-foreground hover:border-primary/40 transition-colors";

function getFileDuration(file: File): Promise<string> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const url = URL.createObjectURL(file);
    audio.src = url;
    let settled = false;
    let timerId: ReturnType<typeof setTimeout>;
    const finish = (value: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(timerId);
      URL.revokeObjectURL(url);
      resolve(value);
    };
    audio.addEventListener("loadedmetadata", () => {
      const mins = Math.floor(audio.duration / 60);
      const secs = Math.floor(audio.duration % 60);
      finish(`${mins}:${secs.toString().padStart(2, "0")}`);
    });
    audio.addEventListener("error", () => finish("--:--"));
    timerId = setTimeout(() => finish("--:--"), 5000);
  });
}

function fileNameToTitle(name: string): string {
  return name.replace(/\.(mp3|mp4)$/i, "").replace(/[-_]/g, " ");
}

async function buildTreeFromDirHandle(
  handle: FileSystemDirectoryHandle,
  depth: number = 0,
): Promise<{ node: FileNode | null; tracks: TrackInfo[] }> {
  const children: FileNode[] = [];
  const tracks: TrackInfo[] = [];
  for await (const entry of handle.values()) {
    if (entry.kind === "file") {
      const fileHandle = entry as FileSystemFileHandle;
      const file = await fileHandle.getFile();
      if (!/\.(mp3|mp4)$/i.test(file.name)) continue;
      const duration = await getFileDuration(file);
      const url = URL.createObjectURL(file);
      const ext = (file.name.split(".").pop()?.toLowerCase() ?? "mp3") as "mp3" | "mp4";
      const id = `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const title = fileNameToTitle(file.name);
      children.push({ id, name: file.name, type: ext, duration, url });
      tracks.push({ id, title, artist: handle.name, duration, url });
    } else if (entry.kind === "directory" && depth < 4) {
      const sub = await buildTreeFromDirHandle(entry as FileSystemDirectoryHandle, depth + 1);
      if (sub.node) {
        children.push(sub.node);
        tracks.push(...sub.tracks);
      }
    }
  }
  if (children.length === 0) return { node: null, tracks: [] };
  return {
    node: {
      id: `dir-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: handle.name,
      type: "folder",
      children,
    },
    tracks,
  };
}

interface Props {
  onAddToQueue: (track: { id: string; title: string; artist: string; duration: string; url?: string }) => void;
  onLoadToDeckA: (track: LoadedTrack) => void;
  onLoadToDeckB: (track: LoadedTrack) => void;
}

function TreeNode({
  node,
  depth = 0,
  onAddToQueue,
  onLoadToDeckA,
  onLoadToDeckB,
}: {
  node: FileNode;
  depth?: number;
  onAddToQueue: Props["onAddToQueue"];
  onLoadToDeckA: Props["onLoadToDeckA"];
  onLoadToDeckB: Props["onLoadToDeckB"];
}) {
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
        {open &&
          node.children?.map((child) => (
            <TreeNode key={child.id} node={child} depth={depth + 1} onAddToQueue={onAddToQueue} onLoadToDeckA={onLoadToDeckA} onLoadToDeckB={onLoadToDeckB} />
          ))}
      </div>
    );
  }

  const Icon = node.type === "mp4" ? Film : FileMusic;
  const title = fileNameToTitle(node.name);
  return (
    <div
      className="flex items-center gap-1 py-0.5 px-1 hover:bg-secondary/50 rounded group cursor-default"
      style={{ paddingLeft: `${depth * 12 + 4}px` }}
    >
      <Icon
        size={10}
        className={node.type === "mp4" ? "text-chart-3 shrink-0" : "text-primary/70 shrink-0"}
      />
      <span className="text-[10px] text-muted-foreground truncate flex-1">{node.name}</span>
      {node.duration && (
        <span className="text-[9px] font-mono text-muted-foreground/60 shrink-0">{node.duration}</span>
      )}
      <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onLoadToDeckA({ title, artist: node.artist ?? "", duration: node.duration, url: node.url })} className={ABQ_A} title="Load to Deck A">A</button>
        <button onClick={() => onLoadToDeckB({ title, artist: node.artist ?? "", duration: node.duration, url: node.url })} className={ABQ_B} title="Load to Deck B">B</button>
        {node.url && (
          <button onClick={() => onAddToQueue({ id: node.id, title, artist: node.artist ?? "", duration: node.duration ?? "--:--", url: node.url })} className={ABQ_Q} title="Add to Queue">Q</button>
        )}
      </div>
    </div>
  );
}

export default function FileSearch({ onAddToQueue, onLoadToDeckA, onLoadToDeckB }: Props) {
  const [query, setQuery] = useState("");
  const [localTree, setLocalTree] = useState<FileNode[]>([]);
  const [localTracks, setLocalTracks] = useState<TrackInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => { urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);

  const allTracks = [...HARDCODED_TRACKS, ...localTracks];
  const fileTree = [...HARDCODED_TREE, ...localTree];

  const results =
    query.trim().length > 0
      ? allTracks.filter(
          (t) =>
            t.title.toLowerCase().includes(query.toLowerCase()) ||
            t.artist.toLowerCase().includes(query.toLowerCase()),
        )
      : allTracks;

  const processFiles = useCallback(async (files: File[]) => {
    const mp = files.filter((f) => /\.(mp3|mp4)$/i.test(f.name));
    if (mp.length === 0) return;
    setLoading(true);
    const newTracks: TrackInfo[] = [];
    const newNodes: FileNode[] = [];
    for (const file of mp) {
      const duration = await getFileDuration(file);
      const url = URL.createObjectURL(file);
      const ext = (file.name.split(".").pop()?.toLowerCase() ?? "mp3") as "mp3" | "mp4";
      const id = `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const title = fileNameToTitle(file.name);
      newTracks.push({ id, title, artist: "Local File", duration, url });
      newNodes.push({ id, name: file.name, type: ext, duration, url });
    }
    newTracks.forEach((t) => { if (t.url) objectUrlsRef.current.push(t.url); });
    setLocalTracks((prev) => [...prev, ...newTracks]);
    const folderNode: FileNode = {
      id: `local-folder-${Date.now()}`,
      name: "Local Files",
      type: "folder",
      children: newNodes,
    };
    setLocalTree((prev) => {
      const existing = prev.find((n) => n.name === "Local Files");
      if (existing) {
        return prev.map((n) =>
          n.name === "Local Files"
            ? { ...n, children: [...(n.children ?? []), ...newNodes] }
            : n,
        );
      }
      return [...prev, folderNode];
    });
    setLoading(false);
  }, []);

  const openFolder = useCallback(async () => {
    if ("showDirectoryPicker" in window) {
      try {
        const handle = await window.showDirectoryPicker({ mode: "read" });
        setLoading(true);
        const { node, tracks } = await buildTreeFromDirHandle(handle);
        if (node) {
          tracks.forEach((t) => { if (t.url) objectUrlsRef.current.push(t.url); });
          setLocalTree((prev) => [...prev, node]);
          setLocalTracks((prev) => [...prev, ...tracks]);
        }
        setLoading(false);
      } catch {
        setLoading(false);
      }
    } else {
      fileInputRef.current?.click();
    }
  }, []);

  return (
    <div className="bg-card border border-border rounded-lg p-3">
      {/* Search bar + open folder button */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1">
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

        <button
          data-testid="btn-open-folder"
          onClick={openFolder}
          disabled={loading}
          title="Open folder or pick files"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-accent/50 bg-accent/10 text-accent hover:bg-accent/20 transition-colors text-[10px] font-medium disabled:opacity-50 shrink-0"
        >
          <FolderInput size={12} />
          {loading ? "Loading…" : "Open Folder"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".mp3,.mp4"
          className="hidden"
          data-testid="input-file-fallback"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            processFiles(files);
            e.target.value = "";
          }}
        />
      </div>

      <div className="grid grid-cols-[200px_1fr] gap-3">
        {/* File Tree */}
        <div className="border border-border/50 rounded bg-background/50">
          <div className="px-2 py-1 border-b border-border/50 flex items-center gap-1.5">
            <Folder size={10} className="text-accent" />
            <span className="text-[9px] font-bold tracking-wider text-muted-foreground uppercase">Library</span>
            {localTree.length > 0 && (
              <span className="ml-auto text-[8px] bg-accent/20 text-accent px-1 rounded border border-accent/30 font-mono">
                +local
              </span>
            )}
          </div>
          <div className="p-1 max-h-48 overflow-y-auto">
            {fileTree.map((node) => (
              <TreeNode key={node.id} node={node} depth={0} onAddToQueue={onAddToQueue} onLoadToDeckA={onLoadToDeckA} onLoadToDeckB={onLoadToDeckB} />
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
                  className="flex items-center gap-1.5 px-2 py-1.5 hover:bg-secondary/50 border-b border-border/30 last:border-0 group transition-colors"
                  data-testid={`result-track-${track.id}`}
                >
                  <span className="text-[9px] font-mono text-muted-foreground/50 w-4 shrink-0">{i + 1}.</span>
                  <FileMusic size={10} className={track.url ? "text-accent/80 shrink-0" : "text-primary/60 shrink-0"} />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-foreground truncate block">
                      {track.artist ? `${track.artist} – ` : ""}{track.title}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-muted-foreground shrink-0">{track.duration}</span>
                  <div className="flex gap-0.5 shrink-0">
                    <button
                      data-testid={`btn-track-deck-a-${track.id}`}
                      onClick={() => onLoadToDeckA({ title: track.title, artist: track.artist, duration: track.duration, url: track.url })}
                      className={ABQ_A}
                      title="Load to Deck A"
                    >
                      A
                    </button>
                    <button
                      data-testid={`btn-track-deck-b-${track.id}`}
                      onClick={() => onLoadToDeckB({ title: track.title, artist: track.artist, duration: track.duration, url: track.url })}
                      className={ABQ_B}
                      title="Load to Deck B"
                    >
                      B
                    </button>
                    <button
                      data-testid={`btn-track-queue-${track.id}`}
                      onClick={() => onAddToQueue(track)}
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
      </div>
    </div>
  );
}
