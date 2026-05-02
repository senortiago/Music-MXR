import { useState, useEffect, useRef } from "react";
import { Radio, Wifi, WifiOff, Settings2, Users } from "lucide-react";

export default function StreamerPanel() {
  const [onAir, setOnAir] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [host, setHost] = useState("icecast.example.com");
  const [port, setPort] = useState("8000");
  const [mount, setMount] = useState("/live");
  const [password, setPassword] = useState("hackme");
  const [bitrate, setBitrate] = useState("128");
  const [listeners] = useState(Math.floor(Math.random() * 40) + 3);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (onAir) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setSeconds(0);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [onAir]);

  const formatTimer = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-3 h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Radio size={14} className={onAir ? "text-destructive" : "text-muted-foreground"} />
          <h3 className="text-[12px] font-bold tracking-widest text-muted-foreground uppercase">Streamer</h3>
          <span className="text-[11px] bg-secondary text-muted-foreground px-1.5 py-0.5 rounded font-bold">ICECAST</span>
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

      <div className="grid grid-cols-[1fr_auto] gap-4">
        {/* Server Settings */}
        <div className="space-y-2">
          <div className="flex items-center gap-1 mb-1">
            <Settings2 size={10} className="text-muted-foreground" />
            <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">Connection</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="text-[11px] text-muted-foreground block mb-0.5">HOST</label>
              <input
                data-testid="input-icecast-host"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                disabled={onAir}
                className="w-full bg-background border border-input rounded px-2 py-1 text-[12px] font-mono text-foreground focus:outline-none focus:border-primary disabled:opacity-50"
              />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground block mb-0.5">PORT</label>
              <input
                data-testid="input-icecast-port"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                disabled={onAir}
                className="w-full bg-background border border-input rounded px-2 py-1 text-[12px] font-mono text-foreground focus:outline-none focus:border-primary disabled:opacity-50"
              />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground block mb-0.5">MOUNT</label>
              <input
                data-testid="input-icecast-mount"
                value={mount}
                onChange={(e) => setMount(e.target.value)}
                disabled={onAir}
                className="w-full bg-background border border-input rounded px-2 py-1 text-[12px] font-mono text-foreground focus:outline-none focus:border-primary disabled:opacity-50"
              />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground block mb-0.5">PASSWORD</label>
              <input
                data-testid="input-icecast-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={onAir}
                className="w-full bg-background border border-input rounded px-2 py-1 text-[12px] font-mono text-foreground focus:outline-none focus:border-primary disabled:opacity-50"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 mt-1">
            <div className="flex items-center gap-1.5">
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
            <div className="flex items-center gap-1">
              {onAir ? <Wifi size={10} className="text-green-400" /> : <WifiOff size={10} className="text-muted-foreground" />}
              <span className={`text-[11px] font-mono ${onAir ? "text-green-400" : "text-muted-foreground"}`}>
                {onAir ? "CONNECTED" : "OFFLINE"}
              </span>
            </div>
          </div>
        </div>

        {/* On Air Controls */}
        <div className="flex flex-col items-center justify-center gap-3 min-w-[100px]">
          {/* Timer */}
          <div
            className={`text-3xl font-mono font-bold tracking-wider ${onAir ? "text-destructive" : "text-muted-foreground"}`}
            data-testid="display-stream-timer"
          >
            {formatTimer(seconds)}
          </div>

          {/* ON AIR Button */}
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
              <div className="text-[11px] text-muted-foreground">streaming to</div>
              <div className="text-[11px] font-mono text-primary truncate max-w-[100px]">{host}:{port}{mount}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
