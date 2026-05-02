import React from 'react';
import { 
  Play, Pause, SkipForward, SkipBack, Square, 
  Volume2, Sliders, Folder, FileMusic, Search, 
  Radio, Settings, ListMusic, History
} from 'lucide-react';

export default function Neon() {
  return (
    <div className="font-mono text-[11px] leading-tight select-none flex flex-col" 
         style={{ 
           width: 1280, 
           height: 800, 
           overflow: 'hidden', 
           backgroundColor: '#000000',
           color: '#aaaaaa'
         }}>
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap');
        .neon-font { font-family: 'JetBrains Mono', monospace; }
        .neon-green { color: #00ff41; }
        .neon-green-bg { background-color: #00ff41; color: #000; }
        .neon-green-border { border-color: #00ff41; }
        .neon-green-shadow { box-shadow: 0 0 5px #00ff41, inset 0 0 5px #00ff41; }
        
        .neon-pink { color: #ff0080; }
        .neon-pink-bg { background-color: #ff0080; color: #000; }
        .neon-pink-border { border-color: #ff0080; }
        .neon-pink-shadow { box-shadow: 0 0 5px #ff0080, inset 0 0 5px #ff0080; }
        
        .panel { background-color: #0d0d0d; border: 1px solid #222; }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: #333; }
        ::-webkit-scrollbar-thumb:hover { background: #00ff41; }
      `}} />

      {/* Header */}
      <div className="h-10 border-b border-[#222] bg-[#050508] flex items-center justify-between px-4 shrink-0 neon-font">
        <div className="flex items-center gap-4">
          <div className="font-bold text-lg tracking-widest text-white">MUSIC MXR</div>
          <div className="bg-[#111] px-2 py-0.5 border border-[#333] text-[9px] text-[#888]">v2.4.1</div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#00ff41]" style={{ boxShadow: '0 0 5px #00ff41' }}></div>
            <span className="text-[#00ff41]">ENGINE ACTIVE</span>
          </div>
          <div className="text-[#888]">02:14:35 AM</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col p-2 gap-2 overflow-hidden neon-font">
        
        {/* Upper Half: Mixing Console */}
        <div className="h-[280px] flex gap-2 shrink-0">
          
          {/* Deck A */}
          <div className="flex-1 panel p-3 flex flex-col gap-3 neon-green-border neon-green-shadow">
            <div className="flex justify-between items-start">
              <div className="bg-[#00ff41] text-black px-2 py-1 font-bold">DECK A</div>
              <div className="text-right">
                <div className="text-[#00ff41] font-bold text-lg">CALIFORNICATION</div>
                <div className="text-[#888]">RED HOT CHILI PEPPERS</div>
              </div>
            </div>
            
            {/* Waveform Mock */}
            <div className="h-16 bg-[#111] border border-[#222] relative overflow-hidden flex items-end gap-[1px] p-[1px]">
              {Array.from({length: 80}).map((_, i) => (
                <div key={i} className="flex-1 bg-[#00ff41] opacity-80" style={{ height: `\${Math.max(10, Math.random() * 100)}%` }}></div>
              ))}
              <div className="absolute top-0 bottom-0 left-[35%] w-[1px] bg-white shadow-[0_0_5px_white]"></div>
            </div>
            
            {/* Progress */}
            <div className="flex justify-between text-[#00ff41]">
              <span>02:14</span>
              <span>-03:44</span>
              <span>05:58</span>
            </div>
            
            {/* Controls */}
            <div className="flex justify-between items-end mt-auto">
              <div className="flex gap-2">
                <button className="w-12 h-10 border border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41] hover:text-black transition-colors flex items-center justify-center font-bold">CUE</button>
                <button className="w-16 h-10 border border-[#00ff41] bg-[#00ff41] text-black flex items-center justify-center font-bold shadow-[0_0_10px_#00ff41]">PLAY</button>
                <button className="w-10 h-10 border border-[#222] text-[#888] hover:border-[#00ff41] hover:text-[#00ff41] flex items-center justify-center"><Square size={14} /></button>
              </div>
              
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1">
                  <div className="h-20 w-6 bg-[#111] border border-[#222] relative flex justify-center">
                    <div className="absolute bottom-[70%] w-8 h-3 bg-[#00ff41] border border-white cursor-pointer"></div>
                  </div>
                  <span className="text-[#888] text-[9px]">VOL</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="h-20 w-6 bg-[#111] border border-[#222] relative flex justify-center">
                    <div className="absolute bottom-[50%] w-8 h-3 bg-white border border-[#222] cursor-pointer"></div>
                    <div className="absolute top-1/2 w-full h-[1px] bg-[#333]"></div>
                  </div>
                  <span className="text-[#888] text-[9px]">PITCH</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Center Mixer */}
          <div className="w-32 panel p-3 flex flex-col items-center justify-between">
            <div className="flex flex-col gap-2 w-full">
              <div className="text-center text-[#888] border-b border-[#222] pb-1">MASTER</div>
              <div className="flex justify-between px-2 text-[#00ff41]">
                <div className="w-2 flex flex-col gap-[2px] justify-end h-32">
                  {Array.from({length: 15}).map((_, i) => (
                    <div key={i} className={`w-full h-1 \${i < 3 ? 'bg-red-500' : i < 6 ? 'bg-yellow-500' : 'bg-[#00ff41]'}`}></div>
                  ))}
                </div>
                <div className="w-2 flex flex-col gap-[2px] justify-end h-32">
                  {Array.from({length: 15}).map((_, i) => (
                    <div key={i} className={`w-full h-1 \${i < 3 ? 'bg-red-500' : i < 6 ? 'bg-yellow-500' : 'bg-[#00ff41]'}`}></div>
                  ))}
                </div>
              </div>
            </div>
            
            <button className="w-full py-2 border border-[#333] text-[#888] hover:border-white hover:text-white mt-4">AUTO MIX</button>
            
            <div className="w-full mt-4 flex flex-col items-center">
              <div className="w-full h-6 bg-[#111] border border-[#222] relative flex items-center">
                <div className="absolute left-1/2 w-[1px] h-full bg-[#333]"></div>
                <div className="absolute left-[40%] w-4 h-8 bg-white border border-[#222] cursor-pointer -translate-y-1"></div>
              </div>
              <span className="text-[#888] text-[9px] mt-2">XFADE</span>
            </div>
          </div>

          {/* Deck B */}
          <div className="flex-1 panel p-3 flex flex-col gap-3 neon-pink-border">
            <div className="flex justify-between items-start">
              <div className="bg-[#111] text-[#ff0080] border border-[#ff0080] px-2 py-1 font-bold">DECK B</div>
              <div className="text-right">
                <div className="text-[#ff0080] font-bold text-lg">GET LUCKY</div>
                <div className="text-[#888]">DAFT PUNK</div>
              </div>
            </div>
            
            {/* Waveform Mock */}
            <div className="h-16 bg-[#111] border border-[#222] relative overflow-hidden flex items-end gap-[1px] p-[1px]">
              {Array.from({length: 80}).map((_, i) => (
                <div key={i} className="flex-1 bg-[#ff0080] opacity-40" style={{ height: `\${Math.max(10, Math.random() * 100)}%` }}></div>
              ))}
              <div className="absolute top-0 bottom-0 left-[0%] w-[1px] bg-white"></div>
            </div>
            
            {/* Progress */}
            <div className="flex justify-between text-[#888]">
              <span>00:00</span>
              <span>-06:09</span>
              <span>06:09</span>
            </div>
            
            {/* Controls */}
            <div className="flex justify-between items-end mt-auto">
              <div className="flex gap-2">
                <button className="w-12 h-10 border border-[#ff0080] text-[#ff0080] hover:bg-[#ff0080] hover:text-black transition-colors flex items-center justify-center font-bold">CUE</button>
                <button className="w-16 h-10 border border-[#ff0080] text-[#ff0080] hover:bg-[#ff0080] hover:text-black flex items-center justify-center font-bold">PLAY</button>
                <button className="w-10 h-10 border border-[#ff0080] bg-[#ff0080] text-black shadow-[0_0_10px_#ff0080] flex items-center justify-center"><Square size={14} /></button>
              </div>
              
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1">
                  <div className="h-20 w-6 bg-[#111] border border-[#222] relative flex justify-center">
                    <div className="absolute bottom-[70%] w-8 h-3 bg-[#ff0080] border border-white cursor-pointer"></div>
                  </div>
                  <span className="text-[#888] text-[9px]">VOL</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="h-20 w-6 bg-[#111] border border-[#222] relative flex justify-center">
                    <div className="absolute bottom-[50%] w-8 h-3 bg-white border border-[#222] cursor-pointer"></div>
                    <div className="absolute top-1/2 w-full h-[1px] bg-[#333]"></div>
                  </div>
                  <span className="text-[#888] text-[9px]">PITCH</span>
                </div>
              </div>
            </div>
          </div>
          
        </div>

        {/* Lower Section (2 column) */}
        <div className="flex-1 flex gap-2 overflow-hidden">
          
          {/* Library Panel */}
          <div className="flex-[3] panel flex flex-col overflow-hidden">
            <div className="border-b border-[#222] p-2 flex gap-2 items-center bg-[#0a0a0c]">
              <Search size={14} className="text-[#888]" />
              <input type="text" placeholder="SEARCH TRACKS..." className="bg-transparent border-none outline-none text-white w-full placeholder:text-[#555]" />
            </div>
            <div className="flex flex-1 overflow-hidden">
              <div className="w-48 border-r border-[#222] p-2 overflow-y-auto">
                <div className="text-[#888] mb-2 font-bold">LIBRARY</div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-[#00ff41] bg-[#111] p-1 border-l-2 border-[#00ff41]"><Folder size={12}/> ALL TRACKS</div>
                  <div className="flex items-center gap-2 text-[#aaa] hover:text-white p-1 pl-4"><Folder size={12}/> HIP HOP</div>
                  <div className="flex items-center gap-2 text-[#aaa] hover:text-white p-1 pl-4"><Folder size={12}/> ELECTRONIC</div>
                  <div className="flex items-center gap-2 text-[#aaa] hover:text-white p-1 pl-4"><Folder size={12}/> R&B</div>
                  <div className="flex items-center gap-2 text-[#aaa] hover:text-white p-1 pl-4"><Folder size={12}/> ROCK</div>
                </div>
              </div>
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex text-[#888] border-b border-[#222] p-2 bg-[#0a0a0c]">
                  <div className="w-8">#</div>
                  <div className="flex-1">TITLE</div>
                  <div className="flex-1">ARTIST</div>
                  <div className="w-20">BPM</div>
                  <div className="w-20">TIME</div>
                </div>
                <div className="flex-1 overflow-y-auto p-1">
                  {[
                    { title: "CALIFORNICATION", artist: "RED HOT CHILI PEPPERS", bpm: "96.0", time: "05:58", active: 'A' },
                    { title: "GET LUCKY", artist: "DAFT PUNK", bpm: "116.0", time: "06:09", active: 'B' },
                    { title: "AROUND THE WORLD", artist: "DAFT PUNK", bpm: "121.3", time: "07:09" },
                    { title: "STRESS", artist: "JUSTICE", bpm: "118.0", time: "04:59" },
                    { title: "LOSE YOURSELF TO DANCE", artist: "DAFT PUNK", bpm: "100.0", time: "05:53" },
                    { title: "NIGHTCRAWLER", artist: "TRAVIS SCOTT", bpm: "128.0", time: "05:21" },
                  ].map((track, i) => (
                    <div key={i} className={`flex p-2 items-center hover:bg-[#111] \${track.active === 'A' ? 'text-[#00ff41]' : track.active === 'B' ? 'text-[#ff0080]' : 'text-[#ccc]'}`}>
                      <div className="w-8">{i + 1}</div>
                      <div className="flex-1">{track.title}</div>
                      <div className="flex-1">{track.artist}</div>
                      <div className="w-20">{track.bpm}</div>
                      <div className="w-20">{track.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Queue & History */}
          <div className="flex-[2] flex flex-col gap-2 overflow-hidden">
            <div className="flex-1 panel flex flex-col overflow-hidden">
              <div className="border-b border-[#222] p-2 text-[#888] font-bold flex gap-2 items-center bg-[#0a0a0c]">
                <ListMusic size={14} /> QUEUE
              </div>
              <div className="flex-1 overflow-y-auto p-1">
                {[
                  { title: "HARDER BETTER FASTER STRONGER", artist: "DAFT PUNK" },
                  { title: "STARBOY", artist: "THE WEEKND" },
                  { title: "SICKO MODE", artist: "TRAVIS SCOTT" },
                  { title: "BLINDING LIGHTS", artist: "THE WEEKND" }
                ].map((track, i) => (
                  <div key={i} className="p-2 border-b border-[#111] hover:bg-[#111]">
                    <div className="text-white">{track.title}</div>
                    <div className="text-[#888] text-[9px]">{track.artist}</div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex-1 panel flex flex-col overflow-hidden">
              <div className="border-b border-[#222] p-2 text-[#888] font-bold flex gap-2 items-center bg-[#0a0a0c]">
                <History size={14} /> HISTORY
              </div>
              <div className="flex-1 overflow-y-auto p-1">
                {[
                  { title: "ONE MORE TIME", artist: "DAFT PUNK", time: "10 MIN AGO" },
                  { title: "D.A.N.C.E", artist: "JUSTICE", time: "16 MIN AGO" },
                  { title: "HUMBLE", artist: "KENDRICK LAMAR", time: "22 MIN AGO" }
                ].map((track, i) => (
                  <div key={i} className="p-2 border-b border-[#111] flex justify-between items-center">
                    <div>
                      <div className="text-[#666]">{track.title}</div>
                      <div className="text-[#444] text-[9px]">{track.artist}</div>
                    </div>
                    <div className="text-[#444] text-[9px]">{track.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom Row */}
        <div className="h-40 flex gap-2 shrink-0">
          
          {/* EQ */}
          <div className="flex-[2] panel p-3 flex flex-col">
            <div className="text-[#888] mb-2 font-bold">MASTER EQ</div>
            <div className="flex-1 flex justify-between px-4">
              {['32','64','125','250','500','1k','2k','4k','8k','16k'].map((hz, i) => (
                <div key={hz} className="flex flex-col items-center gap-2 h-full">
                  <div className="flex-1 w-4 bg-[#111] border border-[#222] relative flex justify-center">
                    <div className="absolute top-1/2 w-full h-[1px] bg-[#333]"></div>
                    <div className="absolute w-6 h-2 bg-[#00ff41] border border-[#000] cursor-pointer" style={{ bottom: `\${50 + (Math.sin(i) * 20)}%` }}></div>
                  </div>
                  <span className="text-[#666] text-[8px]">{hz}</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Streamer Panel */}
          <div className="flex-[1] panel p-3 flex flex-col">
            <div className="flex justify-between items-center border-b border-[#222] pb-2 mb-2">
              <div className="text-[#888] font-bold flex items-center gap-2"><Radio size={14} /> BROADCAST</div>
              <div className="text-red-500 animate-pulse border border-red-500 px-2 py-0.5 shadow-[0_0_5px_red]">ON AIR</div>
            </div>
            
            <div className="flex gap-2 mb-3">
              <div className="bg-[#222] text-white px-2 py-1 text-[9px] border border-[#444]">ICECAST</div>
              <div className="text-[#666] px-2 py-1 text-[9px] border border-transparent hover:border-[#222]">SHOUTCAST V1</div>
              <div className="text-[#666] px-2 py-1 text-[9px] border border-transparent hover:border-[#222]">SHOUTCAST V2</div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="flex flex-col gap-1">
                <span className="text-[#666] text-[8px]">SERVER IP</span>
                <div className="bg-[#050508] border border-[#222] p-1 text-white text-[10px]">stream.radio.co</div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[#666] text-[8px]">PORT</span>
                <div className="bg-[#050508] border border-[#222] p-1 text-white text-[10px]">8000</div>
              </div>
            </div>
            
            <button className="w-full mt-auto py-2 border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition-colors font-bold tracking-widest">
              END BROADCAST
            </button>
          </div>
          
        </div>
        
      </div>
    </div>
  );
}
