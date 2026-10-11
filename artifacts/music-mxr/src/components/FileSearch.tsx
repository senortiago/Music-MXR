import { useState, useRef, useCallback, useEffect } from "react";
import {
  Search, Folder, FolderOpen, FileMusic, Film,
  ChevronRight, ChevronDown, FolderInput, X, CheckSquare, Square, Trash2,
  ArrowUp, ArrowDown, FileUp, Plus,
} from "lucide-react";

declare module "react" {
  interface InputHTMLAttributes<T> {
    webkitdirectory?: boolean | string;
    mozdirectory?: boolean | string;
  }
}
import type { LoadedTrack } from "@/components/DeckPlayer";
import { extractAudioMetadata } from "@/lib/audioMetadata";
import { saveAudioBlob, getAudioBlob, removeAudioBlob } from "@/lib/trackStorage";

interface FileNode {
  id: string;
  name: string;
  type: "folder" | "mp3" | "mp4";
  children?: FileNode[];
  title?: string;
  artist?: string;
  album?: string;
  year?: string;
  genre?: string;
  trackNumber?: string;
  duration?: string;
  url?: string;
}

interface TrackInfo {
  id: string;
  title: string;
  artist: string;
  album?: string;
  year?: string;
  genre?: string;
  trackNumber?: string;
  filename?: string;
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
  { id: "t1", title: "Californication", artist: "Red Hot Chili Peppers", album: "Californication", year: "1999", genre: "Alternative Rock", trackNumber: "6", duration: "8:06", filename: "06. Red Hot Chili Peppers - Californication.mp3" },
  { id: "t2", title: "Oh My Goodness", artist: "Red Hot Chili Peppers", album: "Stadium Arcadium", year: "2006", genre: "Funk Rock", trackNumber: "3", duration: "3:44", filename: "03. Red Hot Chili Peppers - Oh My Goodness.mp3" },
  { id: "t3", title: "Scar Tissue", artist: "Red Hot Chili Peppers", album: "Californication", year: "1999", genre: "Alternative Rock", trackNumber: "3", duration: "3:37", filename: "03. Red Hot Chili Peppers - Scar Tissue.mp3" },
  { id: "t4", title: "Under the Bridge", artist: "Red Hot Chili Peppers", album: "Blood Sugar Sex Magik", year: "1991", genre: "Alternative Rock", trackNumber: "11", duration: "4:24", filename: "11. Red Hot Chili Peppers - Under the Bridge.mp3" },
  { id: "t5", title: "Mamun", artist: "Tassé Ménorat", album: "African Waves", year: "2018", genre: "Afrobeat", trackNumber: "1", duration: "6:16", filename: "01. Tassé Ménorat - Mamun.mp3" },
  { id: "t6", title: "Dounia", artist: "Tassé Ménorat", album: "African Waves", year: "2018", genre: "Afrobeat", trackNumber: "2", duration: "4:52", filename: "02. Tassé Ménorat - Dounia.mp3" },
  { id: "t7", title: "Odds On", artist: "Indiana Ekemvya", album: "Nightfall", year: "2021", genre: "Hip-Hop", trackNumber: "4", duration: "3:19", filename: "04. Indiana Ekemvya - Odds On.mp3" },
  { id: "t8", title: "Elevation", artist: "Indiana Ekemvya", album: "Nightfall", year: "2021", genre: "Hip-Hop", trackNumber: "5", duration: "5:01", filename: "05. Indiana Ekemvya - Elevation.mp4" },
  { id: "t9", title: "Get Lucky", artist: "Daft Punk ft. Pharrell Williams", album: "Random Access Memories", year: "2013", genre: "Disco / Funk", trackNumber: "8", duration: "4:08", filename: "08. Daft Punk - Get Lucky.mp3" },
  { id: "t10", title: "Harder Better Faster Stronger", artist: "Daft Punk", album: "Discovery", year: "2001", genre: "Electronic / House", trackNumber: "4", duration: "3:45", filename: "04. Daft Punk - Harder Better Faster.mp3" },
  { id: "t11", title: "One More Time", artist: "Daft Punk", album: "Discovery", year: "2001", genre: "French House", trackNumber: "1", duration: "5:20", filename: "01. Daft Punk - One More Time.mp3" },
  { id: "t12", title: "Blinding Lights", artist: "The Weeknd", album: "After Hours", year: "2020", genre: "Synth-pop", trackNumber: "9", duration: "3:20", filename: "09. The Weeknd - Blinding Lights.mp3" },
  { id: "t13", title: "Starboy", artist: "The Weeknd ft. Daft Punk", album: "Starboy", year: "2016", genre: "R&B / Pop", trackNumber: "1", duration: "3:50", filename: "01. The Weeknd - Starboy.mp4" },
  { id: "t14", title: "AZAFES - BS", artist: "AZAFES", album: "Underground Sessions", year: "2022", genre: "R&B", trackNumber: "2", duration: "6:16", filename: "02. AZAFES - BS.mp3" },
  { id: "t15", title: "Smooth", artist: "Santana ft. Rob Thomas", album: "Supernatural", year: "1999", genre: "Latin Rock", trackNumber: "5", duration: "4:59", filename: "05. Santana - Smooth.mp3" },
];

const ABQ_A = "text-[11px] font-bold px-1.5 py-0.5 rounded border bg-primary/20 border-primary/50 text-primary hover:bg-primary/30 transition-colors";
const ABQ_B = "text-[11px] font-bold px-1.5 py-0.5 rounded border bg-accent/20 border-accent/50 text-accent hover:bg-accent/30 transition-colors";
const ABQ_Q = "text-[11px] font-bold px-1.5 py-0.5 rounded border bg-secondary border-border text-muted-foreground hover:border-primary/40 transition-colors";

function collectLeafIds(node: FileNode): string[] {
  if (node.type !== "folder") return [node.id];
  return (node.children ?? []).flatMap(collectLeafIds);
}

function removeNodeFromTree(
  nodes: FileNode[],
  id: string,
): { nodes: FileNode[]; removedIds: string[] } {
  const removedIds: string[] = [];
  function walk(arr: FileNode[]): FileNode[] {
    return arr.filter((n) => {
      if (n.id === id) {
        removedIds.push(...collectLeafIds(n));
        return false;
      }
      if (n.children) n = { ...n, children: walk(n.children) };
      return true;
    });
  }
  return { nodes: walk(nodes), removedIds };
}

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

async function buildTreeFromFiles(
  files: FileList | File[],
): Promise<{ node: FileNode | null; tracks: TrackInfo[] }> {
  const all = Array.from(files).filter((f) => /\.(mp3|mp4)$/i.test(f.name));
  if (all.length === 0) return { node: null, tracks: [] };

  const rootName = all[0].webkitRelativePath
    ? all[0].webkitRelativePath.split("/")[0]
    : "Local Files";

  type DirBucket = { dirs: Map<string, DirBucket>; files: FileNode[] };
  const root: DirBucket = { dirs: new Map(), files: [] };
  const allTracks: TrackInfo[] = [];

  for (const file of all) {
    const duration = await getFileDuration(file);
    const url = URL.createObjectURL(file);
    const ext = (file.name.split(".").pop()?.toLowerCase() ?? "mp3") as "mp3" | "mp4";
    const id = `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    saveAudioBlob(id, file.name, file);
    const meta = await extractAudioMetadata(file);
    const parts = file.webkitRelativePath
      ? file.webkitRelativePath.split("/")
      : [rootName, file.name];
    const folderArtist = parts.length > 2 ? parts[parts.length - 2] : rootName;
    const title = meta.title || fileNameToTitle(file.name);
    const artist = meta.artist || folderArtist;
    const album = meta.album || (parts.length > 2 ? parts[parts.length - 2] : undefined);
    const year = meta.year;
    const genre = meta.genre;
    const trackNumber = meta.trackNumber;

    const fileNode: FileNode = {
      id,
      name: file.name,
      type: ext,
      duration,
      url,
      title,
      artist,
      album,
      year,
      genre,
      trackNumber,
    };
    allTracks.push({
      id,
      title,
      artist,
      album,
      year,
      genre,
      trackNumber,
      filename: file.name,
      duration,
      url,
    });

    let cur = root;
    for (let i = 1; i < parts.length - 1; i++) {
      const seg = parts[i];
      if (!cur.dirs.has(seg)) cur.dirs.set(seg, { dirs: new Map(), files: [] });
      cur = cur.dirs.get(seg)!;
    }
    cur.files.push(fileNode);
  }

  function bucketToNode(name: string, bucket: DirBucket): FileNode {
    const children: FileNode[] = [
      ...bucket.files,
      ...Array.from(bucket.dirs.entries()).map(([n, b]) => bucketToNode(n, b)),
    ];
    return { id: `dir-${Date.now()}-${Math.random().toString(36).slice(2)}`, name, type: "folder", children };
  }

  const node = bucketToNode(rootName, root);
  if (!node.children?.length) return { node: null, tracks: [] };
  return { node, tracks: allTracks };
}

async function buildTreeFromDirHandle(
  handle: FileSystemDirectoryHandle,
  depth = 0,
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
      saveAudioBlob(id, file.name, file);
      const meta = await extractAudioMetadata(file);
      const title = meta.title || fileNameToTitle(file.name);
      const artist = meta.artist || handle.name;
      const album = meta.album || handle.name;
      const year = meta.year;
      const genre = meta.genre;
      const trackNumber = meta.trackNumber;

      children.push({
        id,
        name: file.name,
        type: ext,
        duration,
        url,
        title,
        artist,
        album,
        year,
        genre,
        trackNumber,
      });
      tracks.push({
        id,
        title,
        artist,
        album,
        year,
        genre,
        trackNumber,
        filename: file.name,
        duration,
        url,
      });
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

function parseDuration(d: string): number {
  const parts = d.split(":").map(Number);
  if (parts.length === 2) return (parts[0] || 0) * 60 + (parts[1] || 0);
  if (parts.length === 3) return (parts[0] || 0) * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
  return 0;
}

function TreeNode({
  node,
  depth = 0,
  onAddToQueue,
  onLoadToDeckA,
  onLoadToDeckB,
  onRemove,
  selectMode,
  selectedIds,
  onToggleSelect,
}: {
  node: FileNode;
  depth?: number;
  onAddToQueue: Props["onAddToQueue"];
  onLoadToDeckA: Props["onLoadToDeckA"];
  onLoadToDeckB: Props["onLoadToDeckB"];
  onRemove: (id: string) => void;
  selectMode: boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(depth === 0);
  const isSelected = selectedIds.has(node.id);

  if (node.type === "folder") {
    return (
      <div>
        <div
          className="flex items-center gap-1 w-full py-0.5 px-1 rounded hover:bg-secondary/50 transition-colors group"
          style={{ paddingLeft: `${depth * 12 + 4}px` }}
        >
          {selectMode && (
            <button onClick={() => onToggleSelect(node.id)} className="shrink-0 text-muted-foreground hover:text-primary">
              {isSelected ? <CheckSquare size={10} className="text-primary" /> : <Square size={10} />}
            </button>
          )}
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-1 flex-1 text-left min-w-0"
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
            <span className="text-[12px] text-foreground/80 truncate">{node.name}</span>
          </button>
          <button
            onClick={() => onRemove(node.id)}
            className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-0.5 rounded"
            title="Remove from library"
          >
            <X size={9} />
          </button>
        </div>
        {open &&
          node.children?.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              onAddToQueue={onAddToQueue}
              onLoadToDeckA={onLoadToDeckA}
              onLoadToDeckB={onLoadToDeckB}
              onRemove={onRemove}
              selectMode={selectMode}
              selectedIds={selectedIds}
              onToggleSelect={onToggleSelect}
            />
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
      {selectMode && (
        <button onClick={() => onToggleSelect(node.id)} className="shrink-0 text-muted-foreground hover:text-primary">
          {isSelected ? <CheckSquare size={10} className="text-primary" /> : <Square size={10} />}
        </button>
      )}
      <Icon size={10} className={node.type === "mp4" ? "text-chart-3 shrink-0" : "text-primary/70 shrink-0"} />
      <span className="text-[12px] text-muted-foreground truncate flex-1">{node.name}</span>
      {node.duration && (
        <span className="text-[11px] font-mono text-muted-foreground/60 shrink-0">{node.duration}</span>
      )}
      <button
        onClick={() => onRemove(node.id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-0.5 rounded shrink-0"
        title="Remove from library"
      >
        <X size={9} />
      </button>
    </div>
  );
}

const TREE_STORAGE_KEY = "mxr-file-tree";
const TRACKS_STORAGE_KEY = "mxr-file-tracks";

export default function FileSearch({ onAddToQueue, onLoadToDeckA, onLoadToDeckB }: Props) {
  const [query, setQuery] = useState("");
  const [tree, setTree] = useState<FileNode[]>(() => {
    try {
      const stored = localStorage.getItem(TREE_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return HARDCODED_TREE;
  });

  const [tracks, setTracks] = useState<TrackInfo[]>(() => {
    try {
      const stored = localStorage.getItem(TRACKS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return HARDCODED_TRACKS;
  });

  useEffect(() => {
    try {
      const cleanTree = JSON.parse(JSON.stringify(tree, (key, value) => (key === "url" ? undefined : value)));
      localStorage.setItem(TREE_STORAGE_KEY, JSON.stringify(cleanTree));
    } catch {}
  }, [tree]);

  useEffect(() => {
    try {
      const cleanTracks = JSON.parse(JSON.stringify(tracks, (key, value) => (key === "url" ? undefined : value)));
      localStorage.setItem(TRACKS_STORAGE_KEY, JSON.stringify(cleanTracks));
    } catch {}
  }, [tracks]);

  // On mount: Rehydrate blob URLs from IndexedDB for any tracks that lost their URL on refresh
  useEffect(() => {
    let active = true;
    const rehydrate = async () => {
      const tracksNeedingUrl = tracks.filter((t) => !t.url && t.id.startsWith("local-"));
      if (tracksNeedingUrl.length === 0) return;

      const urlMap = new Map<string, string>();
      for (const t of tracksNeedingUrl) {
        const blob = await getAudioBlob(t.id);
        if (blob && active) {
          const url = URL.createObjectURL(blob);
          urlMap.set(t.id, url);
          objectUrlsRef.current.push(url);
        }
      }

      if (urlMap.size > 0 && active) {
        setTracks((prev) =>
          prev.map((t) => (urlMap.has(t.id) ? { ...t, url: urlMap.get(t.id) } : t))
        );
        setTree((prev) => {
          function restoreNodeUrls(nodes: FileNode[]): FileNode[] {
            return nodes.map((n) => {
              const url = urlMap.get(n.id) ?? n.url;
              const children = n.children ? restoreNodeUrls(n.children) : undefined;
              return { ...n, url, children };
            });
          }
          return restoreNodeUrls(prev);
        });
      }
    };
    rehydrate();
    return () => {
      active = false;
    };
  }, []);

  const [loading, setLoading] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [trackSelectMode, setTrackSelectMode] = useState(false);
  const [trackSelectedIds, setTrackSelectedIds] = useState<Set<string>>(new Set());
  const [sortField, setSortField] = useState<"default" | "title" | "artist" | "duration">("default");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dirInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => { urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);

  const filtered =
    query.trim().length > 0
      ? tracks.filter(
          (t) =>
            t.title.toLowerCase().includes(query.toLowerCase()) ||
            t.artist.toLowerCase().includes(query.toLowerCase()),
        )
      : tracks;

  const results =
    sortField === "default"
      ? filtered
      : [...filtered].sort((a, b) => {
          let cmp = 0;
          if (sortField === "title") cmp = a.title.localeCompare(b.title);
          else if (sortField === "artist") cmp = a.artist.localeCompare(b.artist);
          else if (sortField === "duration")
            cmp = parseDuration(a.duration) - parseDuration(b.duration);
          return sortDir === "asc" ? cmp : -cmp;
        });

  const removeNode = useCallback((id: string) => {
    setTree((prev) => {
      const { nodes: newNodes, removedIds } = removeNodeFromTree(prev, id);
      removedIds.forEach((rid) => removeAudioBlob(rid));
      removeAudioBlob(id);
      setTracks((t) => t.filter((track) => !removedIds.includes(track.id)));
      setSelectedIds((sel) => {
        const next = new Set(sel);
        removedIds.forEach((rid) => next.delete(rid));
        next.delete(id);
        return next;
      });
      return newNodes;
    });
  }, []);

  const removeSelected = useCallback(() => {
    if (selectedIds.size === 0) return;
    setTree((prev) => {
      let current = prev;
      const allRemovedIds: string[] = [];
      selectedIds.forEach((id) => {
        const { nodes, removedIds } = removeNodeFromTree(current, id);
        current = nodes;
        allRemovedIds.push(...removedIds);
      });
      allRemovedIds.forEach((rid) => removeAudioBlob(rid));
      setTracks((t) => t.filter((track) => !allRemovedIds.includes(track.id)));
      setSelectedIds(new Set());
      return current;
    });
  }, [selectedIds]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const toggleTrackSelect = useCallback((id: string) => {
    setTrackSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const removeTrackSelected = useCallback(() => {
    if (trackSelectedIds.size === 0) return;
    const ids = new Set(trackSelectedIds);
    setTree((prev) => {
      let current = prev;
      const allRemovedIds: string[] = [];
      ids.forEach((id) => {
        const { nodes, removedIds } = removeNodeFromTree(current, id);
        current = nodes;
        allRemovedIds.push(...removedIds, id);
      });
      allRemovedIds.forEach((rid) => removeAudioBlob(rid));
      setTracks((t) => t.filter((track) => !allRemovedIds.includes(track.id)));
      return current;
    });
    setTrackSelectedIds(new Set());
    setTrackSelectMode(false);
  }, [trackSelectedIds]);

  const toggleSortField = useCallback((field: "title" | "artist" | "duration") => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortField("default");
      setSortDir("asc");
    }
  }, [sortField, sortDir]);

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
      saveAudioBlob(id, file.name, file);
      const meta = await extractAudioMetadata(file);
      const title = meta.title || fileNameToTitle(file.name);
      const artist = meta.artist || "Local File";
      const album = meta.album;
      const year = meta.year;
      const genre = meta.genre;
      const trackNumber = meta.trackNumber;

      newTracks.push({
        id,
        title,
        artist,
        album,
        year,
        genre,
        trackNumber,
        filename: file.name,
        duration,
        url,
      });
      newNodes.push({
        id,
        name: file.name,
        type: ext,
        duration,
        url,
        title,
        artist,
        album,
        year,
        genre,
        trackNumber,
      });
    }
    newTracks.forEach((t) => { if (t.url) objectUrlsRef.current.push(t.url); });
    setTracks((prev) => [...prev, ...newTracks]);
    setTree((prev) => {
      const existing = prev.find((n) => n.name === "Local Files");
      if (existing) {
        return prev.map((n) =>
          n.name === "Local Files"
            ? { ...n, children: [...(n.children ?? []), ...newNodes] }
            : n,
        );
      }
      return [...prev, { id: `local-folder-${Date.now()}`, name: "Local Files", type: "folder", children: newNodes }];
    });
    setLoading(false);
  }, []);

  const addNodes = useCallback((node: FileNode, newTracks: TrackInfo[]) => {
    newTracks.forEach((t) => { if (t.url) objectUrlsRef.current.push(t.url); });
    setTree((prev) => [...prev, node]);
    setTracks((prev) => [...prev, ...newTracks]);
  }, []);

  const chooseFiles = useCallback(async () => {
    if ("showOpenFilePicker" in window) {
      try {
        const handles = await (window as any).showOpenFilePicker({
          multiple: true,
          types: [{ description: "Audio Files", accept: { "audio/*": [".mp3", ".mp4", ".wav", ".m4a", ".ogg"] } }],
        });
        if (handles && handles.length > 0) {
          const files: File[] = [];
          for (const h of handles) {
            files.push(await h.getFile());
          }
          await processFiles(files);
        }
      } catch {}
    } else {
      fileInputRef.current?.click();
    }
  }, [processFiles]);

  const chooseFolder = useCallback(async () => {
    if ("showDirectoryPicker" in window) {
      try {
        const handle = await window.showDirectoryPicker({ mode: "read" });
        setLoading(true);
        const { node, tracks: newTracks } = await buildTreeFromDirHandle(handle);
        if (node) addNodes(node, newTracks);
        setLoading(false);
      } catch {
        setLoading(false);
      }
    } else {
      dirInputRef.current?.click();
    }
  }, [addNodes]);

  return (
    <div className="bg-card border border-border rounded-lg p-3">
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
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-primary font-mono">
              {results.length} found
            </span>
          )}
        </div>

        <button
          data-testid="btn-open-files"
          onClick={chooseFiles}
          disabled={loading}
          title="Add audio files (.mp3, .mp4, etc.) without browser upload warnings"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-primary/50 bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-[12px] font-medium disabled:opacity-50 shrink-0"
        >
          <FileUp size={12} />
          <span>Add Files</span>
        </button>

        <button
          data-testid="btn-open-folder"
          onClick={chooseFolder}
          disabled={loading}
          title="Choose a folder to load music from"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-accent/50 bg-accent/10 text-accent hover:bg-accent/20 transition-colors text-[12px] font-medium disabled:opacity-50 shrink-0"
        >
          <FolderInput size={12} />
          {loading ? "Loading…" : "Choose Folder"}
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
        {/* Folder picker fallback (used when showDirectoryPicker is unavailable) */}
        <input
          ref={dirInputRef}
          type="file"
          webkitdirectory=""
          multiple
          accept=".mp3,.mp4"
          className="hidden"
          data-testid="input-dir-fallback"
          onChange={async (e) => {
            const files = e.target.files;
            if (!files || files.length === 0) return;
            setLoading(true);
            const { node, tracks: newTracks } = await buildTreeFromFiles(files);
            if (node) addNodes(node, newTracks);
            setLoading(false);
            e.target.value = "";
          }}
        />
      </div>

      <div className="grid grid-cols-[200px_1fr] gap-3">
        {/* File Tree */}
        <div className="border border-border/50 rounded bg-background/50">
          <div className="px-2 py-1 border-b border-border/50 flex items-center gap-1.5">
            <Folder size={10} className="text-accent" />
            <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">Library</span>
            <div className="ml-auto flex items-center gap-1">
              {selectMode && selectedIds.size > 0 && (
                <button
                  onClick={removeSelected}
                  className="flex items-center gap-0.5 text-[10px] bg-destructive/20 text-destructive border border-destructive/40 px-1 py-0.5 rounded hover:bg-destructive/30 transition-colors font-bold"
                  title="Remove selected"
                >
                  <Trash2 size={8} />
                  {selectedIds.size}
                </button>
              )}
              <button
                onClick={() => { setSelectMode((v) => !v); setSelectedIds(new Set()); }}
                className={`text-[10px] px-1 py-0.5 rounded border transition-colors font-bold ${
                  selectMode
                    ? "bg-primary/20 border-primary/50 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40"
                }`}
                title="Toggle multi-select"
              >
                {selectMode ? "Done" : "Select"}
              </button>
            </div>
          </div>
          <div className="p-1 max-h-48 overflow-y-auto">
            {tree.map((node) => (
              <TreeNode
                key={node.id}
                node={node}
                depth={0}
                onAddToQueue={onAddToQueue}
                onLoadToDeckA={onLoadToDeckA}
                onLoadToDeckB={onLoadToDeckB}
                onRemove={removeNode}
                selectMode={selectMode}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
              />
            ))}
          </div>
        </div>

        {/* Search Results / Track List */}
        <div className="border border-border/50 rounded bg-background/50">
          <div className="px-2 py-1 border-b border-border/50 flex items-center gap-1.5 flex-wrap">
            <Search size={10} className="text-primary shrink-0" />
            <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              {query ? `Results for "${query}"` : "All Tracks"}
            </span>
            <span className="text-[11px] font-mono text-muted-foreground ml-1 mr-auto">{results.length} tracks</span>

            {/* Sort buttons */}
            {(["title", "artist", "duration"] as const).map((f) => {
              const active = sortField === f;
              return (
                <button
                  key={f}
                  onClick={() => toggleSortField(f)}
                  className={`flex items-center gap-0.5 text-[10px] px-1 py-0.5 rounded border font-bold transition-colors ${
                    active
                      ? "bg-primary/20 border-primary/50 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {f === "title" ? "Title" : f === "artist" ? "Artist" : "Dur"}
                  {active && (sortDir === "asc" ? <ArrowUp size={8} /> : <ArrowDown size={8} />)}
                </button>
              );
            })}

            {/* Track multiselect controls */}
            {trackSelectMode && trackSelectedIds.size > 0 && (
              <button
                onClick={removeTrackSelected}
                className="flex items-center gap-0.5 text-[10px] bg-destructive/20 text-destructive border border-destructive/40 px-1 py-0.5 rounded hover:bg-destructive/30 transition-colors font-bold"
              >
                <Trash2 size={8} />
                {trackSelectedIds.size}
              </button>
            )}
            <button
              onClick={() => { setTrackSelectMode((v) => !v); setTrackSelectedIds(new Set()); }}
              className={`text-[10px] px-1 py-0.5 rounded border transition-colors font-bold ${
                trackSelectMode
                  ? "bg-primary/20 border-primary/50 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40"
              }`}
            >
              {trackSelectMode ? "Done" : "Select"}
            </button>
          </div>
          <div className="max-h-48 overflow-y-auto">
            {results.length === 0 ? (
              <div className="p-4 text-center text-[12px] text-muted-foreground">No tracks found</div>
            ) : (
              results.map((track, i) => {
                const isTrackSelected = trackSelectedIds.has(track.id);
                return (
                  <div
                    key={track.id}
                    className={`flex items-center gap-1.5 px-2 py-1.5 border-b border-border/30 last:border-0 group transition-colors ${
                      isTrackSelected ? "bg-primary/10" : "hover:bg-secondary/50"
                    }`}
                    data-testid={`result-track-${track.id}`}
                  >
                    {trackSelectMode ? (
                      <button onClick={() => toggleTrackSelect(track.id)} className="shrink-0 text-muted-foreground hover:text-primary">
                        {isTrackSelected ? <CheckSquare size={10} className="text-primary" /> : <Square size={10} />}
                      </button>
                    ) : (
                      <span className="text-[11px] font-mono text-muted-foreground/50 w-4 shrink-0">{i + 1}.</span>
                    )}
                    <FileMusic size={10} className={track.url ? "text-accent/80 shrink-0" : "text-primary/60 shrink-0"} />
                    <div className="flex-1 min-w-0">
                      <span className="text-[12px] text-foreground truncate block">
                        {track.artist ? `${track.artist} – ` : ""}{track.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-muted-foreground shrink-0">{track.duration}</span>
                    <div className="flex gap-0.5 shrink-0 items-center">
                      {!trackSelectMode && (
                        <>
                          <button
                            data-testid={`btn-track-deck-a-${track.id}`}
                            onClick={() => onLoadToDeckA({
                              title: track.title,
                              artist: track.artist,
                              album: track.album,
                              year: track.year,
                              genre: track.genre,
                              trackNumber: track.trackNumber,
                              filename: track.filename,
                              duration: track.duration,
                              url: track.url,
                            })}
                            className={ABQ_A}
                            title="Load to Deck A"
                          >A</button>
                          <button
                            data-testid={`btn-track-deck-b-${track.id}`}
                            onClick={() => onLoadToDeckB({
                              title: track.title,
                              artist: track.artist,
                              album: track.album,
                              year: track.year,
                              genre: track.genre,
                              trackNumber: track.trackNumber,
                              filename: track.filename,
                              duration: track.duration,
                              url: track.url,
                            })}
                            className={ABQ_B}
                            title="Load to Deck B"
                          >B</button>
                          <button
                            data-testid={`btn-track-queue-${track.id}`}
                            onClick={() => onAddToQueue(track)}
                            className={ABQ_Q}
                            title="Add to Queue"
                          >Q</button>
                        </>
                      )}
                      <button
                        onClick={() => removeNode(track.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-0.5 rounded"
                        title="Remove from library"
                      >
                        <X size={9} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
