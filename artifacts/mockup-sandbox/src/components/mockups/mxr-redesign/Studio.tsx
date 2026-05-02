import React from 'react';
import { Play, Pause, Square, SkipForward, SkipBack, Search, Folder, Music, Settings, Radio, Clock, Disc, LayoutGrid, List } from 'lucide-react';

export default function Studio() {
  return (
    <div
      style={{ width: 1280, height: 800, overflow: 'hidden' }}
      className="bg-[#141210] text-gray-300 font-sans flex flex-col p-4 gap-4 antialiased selection:bg-amber-500/30"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between h-8 shrink-0 px-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Disc className="w-6 h-6 text-amber-500" />
            <span className="font-bold text-lg tracking-tight text-white">MUSIC MXR</span>
          </div>
          <span className="px-2 py-0.5 rounded text-xs font-medium bg-[#1e1b18] text-gray-400 border border-white/5">
            PRO v2.4.1
          </span>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium">
          <div className="flex items-center gap-2 text-gray-400">
            <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse" />
            AUDIO ENGINE ACTIVE
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Clock className="w-4 h-4" />
            <span>14:32:05</span>
          </div>
        </div>
      </div>

      {/* Mixing Console */}
      <div className="flex gap-4 h-[280px] shrink-0">
        {/* Deck A */}
        <div className="flex-1 bg-[#1e1b18] rounded-[12px] p-6 flex flex-col gap-4 border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-amber-500" />
          
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] font-bold tracking-widest text-amber-500/80 mb-1">DECK A &bull; PLAYING</div>
              <h2 className="text-2xl font-bold text-white leading-tight">Californication</h2>
              <p className="text-gray-400 font-medium">Red Hot Chili Peppers</p>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold tracking-widest text-gray-500 mb-1">BPM</div>
              <div className="text-xl font-mono text-amber-500">96.0</div>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-2 mt-2">
            <div className="h-16 w-full rounded bg-black/40 border border-white/5 overflow-hidden flex items-end opacity-90">
               {/* Faux Waveform */}
               {Array.from({ length: 120 }).map((_, i) => (
                 <div key={i} className="flex-1 mx-[1px] bg-gradient-to-t from-amber-600 to-amber-400 rounded-t-sm" style={{ height: `${20 + Math.random() * 80}%`, opacity: i < 40 ? 1 : 0.3 }} />
               ))}
            </div>
            <div className="flex justify-between text-xs font-mono text-gray-400">
              <span className="text-amber-500">2:14</span>
              <span>-3:44</span>
              <span>5:58</span>
            </div>
          </div>

          <div className="flex items-center gap-6 mt-2">
            <div className="flex gap-2">
              <button className="w-12 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/5 flex items-center justify-center text-amber-500 font-bold text-xs transition-colors">
                CUE
              </button>
              <button className="w-14 h-12 rounded-full bg-amber-500 hover:bg-amber-400 flex items-center justify-center text-black shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all">
                <Play className="w-5 h-5 fill-current ml-1" />
              </button>
              <button className="w-12 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/5 flex items-center justify-center text-gray-300 transition-colors">
                <Square className="w-4 h-4 fill-current" />
              </button>
            </div>
            
            <div className="flex-1 flex gap-4 items-center">
              <div className="flex-1 flex flex-col gap-1">
                <div className="text-[10px] font-bold text-gray-500">VOLUME</div>
                <div className="h-8 bg-black/40 rounded-full border border-white/5 relative p-1 cursor-pointer">
                  <div className="absolute left-1 top-1 bottom-1 w-[80%] bg-gradient-to-r from-amber-600/50 to-amber-500 rounded-full" />
                  <div className="absolute left-[80%] top-1 bottom-1 w-6 bg-white rounded-full shadow-md" />
                </div>
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <div className="text-[10px] font-bold text-gray-500">PITCH</div>
                <div className="h-8 bg-black/40 rounded-full border border-white/5 relative p-1 flex items-center cursor-pointer">
                   <div className="absolute left-1/2 top-1 bottom-1 w-px bg-white/20" />
                   <div className="absolute left-[50%] top-1 bottom-1 w-6 bg-gray-400 rounded-full shadow-md -ml-3" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center Crossfader */}
        <div className="w-32 bg-[#1e1b18] rounded-[12px] p-4 flex flex-col items-center justify-between border border-white/5">
          <div className="text-[10px] font-bold tracking-widest text-gray-500">MIXER</div>
          
          <button className="w-full py-2 bg-black/40 border border-white/10 rounded-lg text-xs font-bold text-gray-400 hover:text-white hover:border-white/20 transition-colors mb-4">
            AUTO-MIX
          </button>
          
          <div className="flex-1 flex justify-center w-full relative">
            {/* Fader track */}
            <div className="w-8 h-full bg-black/50 rounded-full border border-white/5 relative p-1 flex flex-col justify-center items-center">
               <div className="w-full h-1/2 bg-gradient-to-b from-amber-500/20 to-transparent absolute top-0 rounded-t-full" />
               <div className="w-full h-1/2 bg-gradient-to-t from-sky-500/20 to-transparent absolute bottom-0 rounded-b-full" />
               
               {/* Fader knob */}
               <div className="w-12 h-6 bg-gradient-to-b from-gray-200 to-gray-400 rounded-md shadow-[0_4px_10px_rgba(0,0,0,0.5)] border border-gray-100 absolute top-[40%] flex flex-col justify-center items-center gap-[2px]">
                 <div className="w-8 h-px bg-black/50" />
                 <div className="w-8 h-px bg-black/50" />
               </div>
               
               {/* Scale marks */}
               <div className="absolute -left-4 top-0 bottom-0 flex flex-col justify-between py-4">
                 <div className="w-2 h-px bg-gray-600" />
                 <div className="w-1 h-px bg-gray-700" />
                 <div className="w-2 h-px bg-gray-600" />
                 <div className="w-1 h-px bg-gray-700" />
                 <div className="w-2 h-px bg-gray-600" />
               </div>
               <div className="absolute -right-4 top-0 bottom-0 flex flex-col justify-between py-4">
                 <div className="w-2 h-px bg-gray-600" />
                 <div className="w-1 h-px bg-gray-700" />
                 <div className="w-2 h-px bg-gray-600" />
                 <div className="w-1 h-px bg-gray-700" />
                 <div className="w-2 h-px bg-gray-600" />
               </div>
            </div>
          </div>
          
          <div className="text-[10px] font-bold tracking-widest text-gray-500 mt-4">XFADE</div>
        </div>

        {/* Deck B */}
        <div className="flex-1 bg-[#1e1b18] rounded-[12px] p-6 flex flex-col gap-4 border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-sky-400" />
          
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] font-bold tracking-widest text-sky-400/80 mb-1">DECK B &bull; PAUSED</div>
              <h2 className="text-2xl font-bold text-white leading-tight">Get Lucky</h2>
              <p className="text-gray-400 font-medium">Daft Punk ft. Pharrell</p>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold tracking-widest text-gray-500 mb-1">BPM</div>
              <div className="text-xl font-mono text-gray-400">116.0</div>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-2 mt-2">
            <div className="h-16 w-full rounded bg-black/40 border border-white/5 overflow-hidden flex items-end opacity-70 grayscale-[30%]">
               {/* Faux Waveform */}
               {Array.from({ length: 120 }).map((_, i) => (
                 <div key={i} className="flex-1 mx-[1px] bg-gradient-to-t from-sky-600 to-sky-400 rounded-t-sm" style={{ height: `${20 + Math.random() * 80}%`, opacity: 0.4 }} />
               ))}
            </div>
            <div className="flex justify-between text-xs font-mono text-gray-500">
              <span>0:00</span>
              <span>-6:09</span>
              <span>6:09</span>
            </div>
          </div>

          <div className="flex items-center gap-6 mt-2">
            <div className="flex gap-2">
              <button className="w-12 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-white/5 flex items-center justify-center text-sky-400 font-bold text-xs transition-colors">
                CUE
              </button>
              <button className="w-14 h-12 rounded-full bg-black/60 hover:bg-black/40 border border-white/10 flex items-center justify-center text-gray-300 transition-colors">
                <Play className="w-5 h-5 fill-current ml-1" />
              </button>
              <button className="w-12 h-10 rounded-full bg-black/40 border border-sky-500/30 flex items-center justify-center text-sky-400 transition-colors">
                <Square className="w-4 h-4 fill-current" />
              </button>
            </div>
            
            <div className="flex-1 flex gap-4 items-center">
              <div className="flex-1 flex flex-col gap-1">
                <div className="text-[10px] font-bold text-gray-500">VOLUME</div>
                <div className="h-8 bg-black/40 rounded-full border border-white/5 relative p-1 cursor-pointer">
                  <div className="absolute left-1 top-1 bottom-1 w-[100%] bg-gradient-to-r from-sky-600/30 to-sky-500/50 rounded-full" />
                  <div className="absolute left-[90%] top-1 bottom-1 w-6 bg-gray-400 rounded-full shadow-md" />
                </div>
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <div className="text-[10px] font-bold text-gray-500">PITCH</div>
                <div className="h-8 bg-black/40 rounded-full border border-white/5 relative p-1 flex items-center cursor-pointer">
                   <div className="absolute left-1/2 top-1 bottom-1 w-px bg-white/20" />
                   <div className="absolute left-[50%] top-1 bottom-1 w-6 bg-gray-400 rounded-full shadow-md -ml-3" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Section (Library + Queue) */}
      <div className="flex gap-4 h-[280px] shrink-0">
        {/* Left: Library */}
        <div className="flex-[3] bg-[#1e1b18] rounded-[12px] p-5 flex flex-col gap-4 border border-white/5">
          <div className="flex justify-between items-center">
            <div className="text-[10px] font-bold tracking-widest text-gray-500">BROWSER</div>
            <div className="relative w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input 
                type="text" 
                placeholder="Search tracks..." 
                className="w-full bg-black/40 border border-white/10 rounded-full py-1.5 pl-9 pr-4 text-sm text-gray-200 focus:outline-none focus:border-amber-500/50 transition-colors placeholder:text-gray-600"
              />
            </div>
          </div>
          
          <div className="flex gap-4 flex-1 min-h-0">
            {/* Tree */}
            <div className="w-48 bg-black/20 rounded-lg border border-white/5 p-3 overflow-y-auto custom-scrollbar">
              <div className="flex flex-col gap-1 text-sm">
                <div className="flex items-center gap-2 text-white font-medium px-2 py-1.5 bg-white/5 rounded">
                  <Folder className="w-4 h-4 text-amber-500 fill-amber-500/20" /> All Tracks
                </div>
                <div className="flex items-center gap-2 text-gray-400 hover:text-gray-200 px-2 py-1.5 rounded cursor-pointer transition-colors">
                  <Folder className="w-4 h-4" /> Hip Hop
                </div>
                <div className="flex items-center gap-2 text-gray-400 hover:text-gray-200 px-2 py-1.5 rounded cursor-pointer transition-colors pl-6">
                  <Folder className="w-4 h-4" /> 90s Classics
                </div>
                <div className="flex items-center gap-2 text-gray-400 hover:text-gray-200 px-2 py-1.5 rounded cursor-pointer transition-colors pl-6">
                  <Folder className="w-4 h-4" /> Modern
                </div>
                <div className="flex items-center gap-2 text-gray-400 hover:text-gray-200 px-2 py-1.5 rounded cursor-pointer transition-colors">
                  <Folder className="w-4 h-4" /> Electronic
                </div>
                <div className="flex items-center gap-2 text-gray-400 hover:text-gray-200 px-2 py-1.5 rounded cursor-pointer transition-colors">
                  <Folder className="w-4 h-4" /> R&B
                </div>
              </div>
            </div>
            
            {/* List */}
            <div className="flex-1 bg-black/20 rounded-lg border border-white/5 overflow-hidden flex flex-col">
              <div className="grid grid-cols-12 gap-4 px-4 py-2 border-b border-white/5 text-xs font-bold text-gray-500 uppercase tracking-wider bg-black/40">
                <div className="col-span-5">Title</div>
                <div className="col-span-4">Artist</div>
                <div className="col-span-2">BPM</div>
                <div className="col-span-1 text-right">Time</div>
              </div>
              <div className="flex-1 overflow-y-auto p-1 custom-scrollbar flex flex-col gap-1">
                {[
                  { title: "Billie Jean", artist: "Michael Jackson", bpm: "117.0", time: "4:54" },
                  { title: "Juicy", artist: "The Notorious B.I.G.", bpm: "96.0", time: "5:02" },
                  { title: "One More Time", artist: "Daft Punk", bpm: "123.0", time: "5:20", active: true },
                  { title: "Smells Like Teen Spirit", artist: "Nirvana", bpm: "116.0", time: "5:01" },
                  { title: "Creep", artist: "Radiohead", bpm: "91.8", time: "3:58" },
                  { title: "No Diggity", artist: "Blackstreet", bpm: "88.5", time: "5:04" },
                ].map((track, i) => (
                  <div key={i} className={`grid grid-cols-12 gap-4 px-3 py-2 text-sm rounded cursor-pointer transition-colors ${track.active ? 'bg-amber-500/10 text-white border border-amber-500/20' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200 border border-transparent'}`}>
                    <div className="col-span-5 truncate font-medium flex items-center gap-2">
                      <Music className={`w-3.5 h-3.5 ${track.active ? 'text-amber-500' : 'text-gray-600'}`} />
                      {track.title}
                    </div>
                    <div className="col-span-4 truncate opacity-80">{track.artist}</div>
                    <div className="col-span-2 font-mono text-xs opacity-60 flex items-center">{track.bpm}</div>
                    <div className="col-span-1 text-right font-mono text-xs opacity-60 flex items-center justify-end">{track.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Queue & History */}
        <div className="flex-[2] flex flex-col gap-4">
          {/* Queue */}
          <div className="flex-1 bg-[#1e1b18] rounded-[12px] p-5 flex flex-col gap-3 border border-white/5 relative overflow-hidden">
            <div className="flex justify-between items-center">
              <div className="text-[10px] font-bold tracking-widest text-amber-500">UP NEXT / QUEUE</div>
              <span className="text-xs font-mono text-gray-500 bg-black/40 px-2 py-0.5 rounded border border-white/5">5 TRACKS</span>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-2">
              {[
                { title: "Lose Yourself", artist: "Eminem", time: "5:26" },
                { title: "HUMBLE.", artist: "Kendrick Lamar", time: "2:57" },
                { title: "In Da Club", artist: "50 Cent", time: "3:13" },
                { title: "Gold Digger", artist: "Kanye West", time: "3:27" },
                { title: "Ms. Jackson", artist: "Outkast", time: "4:30" }
              ].map((track, i) => (
                <div key={i} className="flex justify-between items-center bg-black/20 border border-white/5 p-2.5 rounded-lg group hover:border-white/10 transition-colors">
                   <div className="min-w-0 flex-1">
                     <div className="text-sm font-medium text-gray-200 truncate">{track.title}</div>
                     <div className="text-xs text-gray-500 truncate">{track.artist}</div>
                   </div>
                   <div className="text-xs font-mono text-gray-500 pl-4">{track.time}</div>
                </div>
              ))}
            </div>
          </div>
          
          {/* History */}
          <div className="h-[100px] bg-[#1e1b18] rounded-[12px] p-4 flex flex-col gap-2 border border-white/5">
             <div className="text-[10px] font-bold tracking-widest text-gray-500">PLAY HISTORY</div>
             <div className="flex-1 overflow-hidden flex flex-col gap-1.5">
               <div className="flex justify-between items-center text-xs text-gray-400 opacity-60">
                 <span className="truncate">Under The Bridge &bull; RHCP</span>
                 <span className="font-mono text-[10px]">14:26</span>
               </div>
               <div className="flex justify-between items-center text-xs text-gray-400 opacity-40">
                 <span className="truncate">Starlight &bull; Muse</span>
                 <span className="font-mono text-[10px]">14:21</span>
               </div>
               <div className="flex justify-between items-center text-xs text-gray-400 opacity-20">
                 <span className="truncate">Mr. Brightside &bull; The Killers</span>
                 <span className="font-mono text-[10px]">14:17</span>
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="flex gap-4 h-[140px] shrink-0">
        {/* EQ */}
        <div className="flex-[3] bg-[#1e1b18] rounded-[12px] p-4 flex flex-col gap-2 border border-white/5">
          <div className="flex justify-between items-center mb-1">
            <div className="text-[10px] font-bold tracking-widest text-gray-500">MASTER EQ</div>
            <button className="text-[10px] font-bold text-gray-400 hover:text-white px-2 py-1 bg-black/30 rounded border border-white/5">RESET</button>
          </div>
          <div className="flex-1 flex justify-between items-end px-2">
            {[32, 64, 125, 250, 500, '1k', '2k', '4k', '8k', '16k'].map((freq, i) => {
              const val = [50, 60, 45, 55, 50, 40, 65, 70, 55, 45][i];
              return (
                <div key={i} className="flex flex-col items-center gap-2 group">
                  <div className="h-16 w-3 bg-black/50 rounded-full border border-white/5 relative flex justify-center cursor-pointer">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-px bg-white/10 z-0" />
                    <div 
                      className="w-4 h-3 bg-amber-500/90 rounded-sm shadow-md absolute z-10 hover:bg-amber-400 transition-colors"
                      style={{ bottom: `${val}%`, transform: 'translateY(50%)' }}
                    />
                    <div className="w-1 absolute bottom-0 bg-amber-500/20 rounded-b-full" style={{ height: `${val}%` }} />
                  </div>
                  <div className="text-[9px] font-mono text-gray-600 group-hover:text-gray-400 transition-colors">{freq}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Streamer */}
        <div className="flex-[2] bg-[#1e1b18] rounded-[12px] p-4 flex flex-col gap-3 border border-white/5">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <div className="flex gap-4">
              <span className="text-xs font-bold text-white border-b-2 border-amber-500 pb-2 -mb-2">ICECAST</span>
              <span className="text-xs font-bold text-gray-600 pb-2 -mb-2">SHOUTCAST</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ONLINE
            </div>
          </div>
          
          <div className="flex gap-3">
            <div className="flex-1 flex flex-col gap-2">
              <input type="text" value="stream.radio.co:8000" readOnly className="w-full bg-black/40 border border-white/5 rounded px-2 py-1.5 text-xs text-gray-400 font-mono focus:outline-none" />
              <input type="text" value="Mount: /live" readOnly className="w-full bg-black/40 border border-white/5 rounded px-2 py-1.5 text-xs text-gray-400 font-mono focus:outline-none" />
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex-1 bg-black/30 rounded border border-white/5 flex flex-col items-center justify-center gap-1 text-gray-500">
                <span className="text-[10px] font-bold">LISTENERS</span>
                <span className="text-xl font-mono text-white">1,248</span>
              </div>
            </div>
          </div>
          
          <button className="w-full py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-xs font-bold hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center gap-2">
            <Radio className="w-4 h-4" /> DISCONNECT
          </button>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.2);
        }
      `}} />
    </div>
  );
}
