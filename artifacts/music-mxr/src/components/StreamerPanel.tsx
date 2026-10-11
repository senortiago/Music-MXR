import { useState, useEffect, useRef } from "react";
import { Radio, Wifi, WifiOff, Settings2, Users } from "lucide-react";

type Protocol = "icecast" | "shoutcast1" | "shoutcast2";

const PROTOCOL_LABELS: Record<Protocol, string> = {
  icecast: "Icecast",
  shoutcast1: "SHOUTcast v1",
  shoutcast2: "SHOUTcast v2",
};

const inputCls =
  "w-full bg-background border border-input rounded px-2 py-1 text-[12px] font-mono text-foreground focus:outline-none focus:border-primary disabled:opacity-50";
const labelCls = "text-[11px] text-muted-foreground block mb-0.5";

export default function StreamerPanel() {
  const [onAir, setOnAir] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [protocol, setProtocol] = useState<Protocol>("icecast");

  // Shared
  const [host, setHost] = useState("stream.example.com");
  const [port, setPort] = useState("8000");
  const [password, setPassword] = useState("hackme");
  const [bitrate, setBitrate] = useState("128");

  // Icecast-specific
  const [mount, setMount] = useState("/live");

  // SHOUTcast-specific
  const [streamId, setStreamId] = useState("1");
  const [djPassword, setDjPassword] = useState("dj-secret");
  const [adminPassword, setAdminPassword] = useState("admin-secret");

  const [listeners] = useState(Math.floor(Math.random() * 40) + 3);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (onAir) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setSeconds(0);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [onAir]);

  const formatTimer = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const streamUrl = protocol === "icecast"
    ? `${host}:${port}${mount}`
    : `${host}:${port}/${streamId}`;

  return (
    <div className="bg-card/95 border border-border/80 rounded-lg p-3 h-full shadow-sm dj-panel-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5 pb-1.5 border-b border-border/40">
        <div className="flex items-center gap-2">
          <Radio size={14} className={onAir ? "text-destructive" : "text-primary"} />
          <h3 className="text-[12px] font-bold tracking-widest text-primary uppercase font-mono">Broadcaster</h3>
        </div>
        {onAir && (
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500 live-dot" />
            <span className="text-[12px] font-bold text-green-400">LIVE</span>
            <div className="flex items-center gap-1 ml-2">
              <Users size={10} className="text-muted-foreground" />
              <span className="text-[12px] font-mono text-muted-foreground">{listeners}</span>
            </div>
          </div>
        )}
      </div>

      {/* Protocol selector */}
      <div className="flex gap-1 mb-2.5">
        {(["icecast", "shoutcast1", "shoutcast2"] as Protocol[]).map((p) => (
          <button
            key={p}
            disabled={onAir}
            onClick={() => setProtocol(p)}
            className={`text-[11px] font-bold px-2 py-0.5 rounded border transition-colors disabled:opacity-50 ${
              protocol === p
                ? "bg-primary/20 border-primary/60 text-primary"
                : "border-border text-muted-foreground hover:border-primary/40"
            }`}
          >
            {PROTOCOL_LABELS[p]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-4">
        {/* Connection fields */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 mb-1">
            <Settings2 size={10} className="text-muted-foreground" />
            <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">Connection</span>
            <span className="ml-auto flex items-center gap-1">
              {onAir ? <Wifi size={10} className="text-green-400" /> : <WifiOff size={10} className="text-muted-foreground" />}
              <span className={`text-[11px] font-mono ${onAir ? "text-green-400" : "text-muted-foreground"}`}>
                {onAir ? "LIVE" : "OFFLINE"}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className={labelCls}>HOST</label>
              <input value={host} onChange={(e) => setHost(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-stream-host" />
            </div>
            <div>
              <label className={labelCls}>PORT</label>
              <input value={port} onChange={(e) => setPort(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-stream-port" />
            </div>

            {protocol === "icecast" && (
              <>
                <div>
                  <label className={labelCls}>MOUNT POINT</label>
                  <input value={mount} onChange={(e) => setMount(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-icecast-mount" />
                </div>
                <div>
                  <label className={labelCls}>SOURCE PASSWORD</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-stream-password" />
                </div>
              </>
            )}

            {protocol === "shoutcast1" && (
              <>
                <div>
                  <label className={labelCls}>STREAM ID (SID)</label>
                  <input value={streamId} onChange={(e) => setStreamId(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-sc1-sid" />
                </div>
                <div>
                  <label className={labelCls}>DJ PASSWORD</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-sc1-password" />
                </div>
              </>
            )}

            {protocol === "shoutcast2" && (
              <>
                <div>
                  <label className={labelCls}>STREAM ID (SID)</label>
                  <input value={streamId} onChange={(e) => setStreamId(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-sc2-sid" />
                </div>
                <div>
                  <label className={labelCls}>DJ PASSWORD</label>
                  <input type="password" value={djPassword} onChange={(e) => setDjPassword(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-sc2-dj-pw" />
                </div>
                <div>
                  <label className={labelCls}>ADMIN PASSWORD</label>
                  <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} disabled={onAir} className={inputCls} data-testid="input-sc2-admin-pw" />
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 mt-0.5">
            <label className="text-[11px] text-muted-foreground">BITRATE</label>
            <select
              data-testid="select-bitrate"
              value={bitrate}
              onChange={(e) => setBitrate(e.target.value)}
              disabled={onAir}
              className="bg-background border border-input rounded px-1.5 py-0.5 text-[12px] font-mono text-foreground focus:outline-none focus:border-primary disabled:opacity-50"
            >
              <option value="64">64 kbps</option>
              <option value="96">96 kbps</option>
              <option value="128">128 kbps</option>
              <option value="192">192 kbps</option>
              <option value="320">320 kbps</option>
            </select>
          </div>
        </div>

        {/* On Air Controls */}
        <div className="flex flex-col items-center justify-center gap-3 min-w-[100px]">
          <div
            className={`text-3xl font-mono font-bold tracking-wider ${onAir ? "text-destructive" : "text-muted-foreground"}`}
            data-testid="display-stream-timer"
          >
            {formatTimer(seconds)}
          </div>

          <button
            data-testid="btn-on-air"
            onClick={() => setOnAir(!onAir)}
            className={`w-full py-2.5 rounded-md border-2 font-bold text-sm tracking-widest transition-all ${
              onAir
                ? "bg-destructive/20 border-destructive text-destructive on-air-active"
                : "bg-secondary border-border text-muted-foreground hover:border-destructive/50 hover:text-destructive/70"
            }`}
          >
            {onAir ? "ON AIR" : "GO LIVE"}
          </button>

          {onAir && (
            <div className="text-center">
              <div className="text-[10px] text-muted-foreground">{PROTOCOL_LABELS[protocol]}</div>
              <div className="text-[11px] font-mono text-primary truncate max-w-[100px]">{streamUrl}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
