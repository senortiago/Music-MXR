import React from 'react';
import { 
  Play, Pause, SkipForward, Square, Radio, Search, Folder, Music, 
  Clock, Activity, Disc3, HardDrive, Wifi, Shield, SlidersHorizontal,
  ChevronDown, ChevronRight, ListMusic, History
} from 'lucide-react';

export default function Glass() {
  return (
    <div 
      style={{ width: 1280, height: 800, overflow: 'hidden' }} 
      className="relative bg-[#0a0a1a] text-slate-200 font-sans select-none flex flex-col"
    >
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-[#8b5cf6] rounded-full mix-blend-screen filter blur-[150px] opacity-20 pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[500px] h-[500px] bg-[#00d4ff] rounded-full mix-blend-screen filter blur-[150px] opacity-15 pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[30%] w-[700px] h-[500px] bg-[#8b5cf6] rounded-full mix-blend-screen filter blur-[150px] opacity-10 pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 flex flex-col h-full p-4 gap-4">
        
        {/* Top Header Bar */}
        <header className="h-14 flex items-center justify-between px-6 rounded-2xl bg-white/5 backdrop-blur-[20px] border border-white/10 shadow-lg shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#00d4ff] to-[#8b5cf6] flex items-center justify-center shadow-[0_0_15px_rgba(0,212,255,0.4)]">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">MUSIC MXR</h1>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-medium text-slate-300 ml-2 border border-white/5">v2.4.1</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#00d4ff] shadow-[0_0_8px_#00d4ff] animate-pulse"></div>
              <span className="text-xs font-medium text-slate-300">AUDIO ENGINE: ON</span>
            </div>
            <div className="w-px h-6 bg-white/10"></div>
            <div className="flex items-center gap-2 text-slate-300">
              <Clock className="w-4 h-4" />
              <span className="font-medium tracking-wider text-sm">23:45:12</span>
            </div>
          </div>
        </header>

        {/* Mixing Console (Upper Half) */}
        <div className="flex gap-4 h-[280px] shrink-0">
          
          {/* Deck A */}
          <div className="flex-1 rounded-3xl bg-white/5 backdrop-blur-[20px] border border-white/10 shadow-lg p-5 flex flex-col relative overflow-hidden group hover:border-white/20 transition-colors">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#00d4ff] to-transparent"></div>
            
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-[#00d4ff]/20 text-[#00d4ff] text-xs font-bold rounded-full border border-[#00d4ff]/30">DECK A</div>
                <div className="text-xs text-slate-400 font-medium tracking-widest">PLAYING</div>
              </div>
              <div className="text-xs font-bold text-slate-400 bg-black/40 px-3 py-1 rounded-full border border-white/5">120.0 BPM</div>
            </div>

            <div className="flex gap-5 flex-1">
              {/* Artwork / Vinyl */}
              <div className="w-32 h-32 rounded-full border-[4px] border-white/10 relative flex items-center justify-center bg-black/50 shadow-[0_0_30px_rgba(0,212,255,0.15)] animate-[spin_4s_linear_infinite]">
                <div className="absolute inset-0 rounded-full border border-[#00d4ff]/30 m-1"></div>
                <Disc3 className="w-10 h-10 text-slate-600" />
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00d4ff] to-[#8b5cf6] absolute flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                </div>
              </div>

              {/* Track Info & Transport */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white drop-shadow-md truncate">Californication</h2>
                  <p className="text-slate-400 text-sm font-medium">Red Hot Chili Peppers</p>
                </div>
                
                {/* Waveform Bar */}
                <div className="w-full h-12 rounded-lg bg-black/30 border border-white/5 overflow-hidden flex items-center px-1 gap-[2px] relative mt-2">
                  <div className="absolute left-[35%] top-0 bottom-0 w-px bg-white z-10 shadow-[0_0_8px_white]"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-[#00d4ff]/20 to-transparent w-[35%]"></div>
                  {Array.from({ length: 60 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`flex-1 rounded-sm ${i < 21 ? 'bg-gradient-to-t from-[#8b5cf6] to-[#00d4ff]' : 'bg-slate-700'}`}
                      style={{ height: `${Math.max(10, Math.random() * 100)}%` }}
                    ></div>
                  ))}
                </div>

                {/* Progress */}
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                  <span className="text-[#00d4ff]">2:14</span>
                  <span>-3:44</span>
                  <span>5:58</span>
                </div>

                {/* Transport Controls */}
                <div className="flex items-center gap-3 mt-auto">
                  <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 transition-all hover:text-white">
                    <span className="text-[10px] font-bold">CUE</span>
                  </button>
                  <button className="w-12 h-12 rounded-full bg-gradient-to-br from-[#00d4ff] to-[#0096d6] hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] flex items-center justify-center text-white transition-all pl-1">
                    <Play className="w-5 h-5 fill-current" />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 transition-all hover:text-white">
                    <Square className="w-4 h-4 fill-current" />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 transition-all hover:text-white">
                    <SkipForward className="w-4 h-4 fill-current" />
                  </button>
                </div>
              </div>
              
              {/* Sliders */}
              <div className="w-16 flex flex-col gap-4 pl-4 border-l border-white/10">
                <div className="flex-1 flex flex-col items-center">
                  <span className="text-[9px] text-slate-500 mb-2">VOL</span>
                  <div className="flex-1 w-1.5 bg-black/50 rounded-full relative">
                    <div className="absolute bottom-0 w-full h-[80%] bg-gradient-to-t from-[#00d4ff] to-[#8b5cf6] rounded-full"></div>
                    <div className="absolute bottom-[80%] -ml-[5px] w-4 h-2 bg-white rounded-[2px] shadow-[0_0_8px_white]"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Center Mixer */}
          <div className="w-24 rounded-3xl bg-white/5 backdrop-blur-[20px] border border-white/10 shadow-lg flex flex-col items-center py-6 relative">
             <button className="w-16 h-16 rounded-full bg-black/40 border border-white/10 shadow-inner flex flex-col items-center justify-center gap-1 hover:border-[#8b5cf6]/50 transition-all group">
               <Radio className="w-5 h-5 text-slate-400 group-hover:text-[#8b5cf6]" />
               <span className="text-[9px] font-bold text-slate-400 group-hover:text-slate-200">AUTO MIX</span>
             </button>

             <div className="mt-auto w-full flex flex-col items-center">
               <span className="text-[10px] font-bold text-slate-500 tracking-widest mb-3">XFADE</span>
               <div className="w-full h-8 bg-black/40 border-y border-white/5 relative flex items-center justify-center">
                 {/* Crossfader track */}
                 <div className="w-full h-1 bg-black rounded-full relative mx-2">
                   <div className="absolute left-[50%] -ml-1 top-[-8px] w-2 h-5 bg-gradient-to-b from-white to-slate-300 rounded-[2px] shadow-[0_0_10px_rgba(255,255,255,0.5)] cursor-pointer"></div>
                 </div>
               </div>
             </div>
          </div>

          {/* Deck B */}
          <div className="flex-1 rounded-3xl bg-white/5 backdrop-blur-[20px] border border-white/10 shadow-lg p-5 flex flex-col relative overflow-hidden group hover:border-white/20 transition-colors">
            <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-[#8b5cf6] to-transparent"></div>
            
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="px-3 py-1 bg-[#8b5cf6]/20 text-[#8b5cf6] text-xs font-bold rounded-full border border-[#8b5cf6]/30">DECK B</div>
                <div className="text-xs text-slate-500 font-medium tracking-widest">PAUSED</div>
              </div>
              <div className="text-xs font-bold text-slate-400 bg-black/40 px-3 py-1 rounded-full border border-white/5">116.0 BPM</div>
            </div>

            <div className="flex gap-5 flex-1">
               {/* Sliders (Left for symmetry) */}
               <div className="w-16 flex flex-col gap-4 pr-4 border-r border-white/10">
                <div className="flex-1 flex flex-col items-center">
                  <span className="text-[9px] text-slate-500 mb-2">VOL</span>
                  <div className="flex-1 w-1.5 bg-black/50 rounded-full relative">
                    <div className="absolute bottom-0 w-full h-[60%] bg-gradient-to-t from-[#8b5cf6] to-[#00d4ff] rounded-full"></div>
                    <div className="absolute bottom-[60%] -ml-[5px] w-4 h-2 bg-white rounded-[2px] shadow-[0_0_8px_white]"></div>
                  </div>
                </div>
              </div>

              {/* Track Info & Transport */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white drop-shadow-md truncate">Get Lucky</h2>
                  <p className="text-slate-400 text-sm font-medium">Daft Punk ft. Pharrell</p>
                </div>
                
                {/* Waveform Bar */}
                <div className="w-full h-12 rounded-lg bg-black/30 border border-white/5 overflow-hidden flex items-center px-1 gap-[2px] relative mt-2 opacity-50 grayscale transition-all hover:grayscale-0">
                  <div className="absolute left-[0%] top-0 bottom-0 w-px bg-white z-10 shadow-[0_0_8px_white]"></div>
                  {Array.from({ length: 60 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`flex-1 rounded-sm bg-slate-700`}
                      style={{ height: `${Math.max(10, Math.random() * 100)}%` }}
                    ></div>
                  ))}
                </div>

                {/* Progress */}
                <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                  <span>0:00</span>
                  <span>-4:08</span>
                  <span>4:08</span>
                </div>

                {/* Transport Controls */}
                <div className="flex items-center gap-3 mt-auto">
                  <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 transition-all hover:text-white">
                    <span className="text-[10px] font-bold">CUE</span>
                  </button>
                  <button className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-slate-200 transition-all pl-1">
                    <Play className="w-5 h-5 fill-current" />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 transition-all hover:text-white text-[#8b5cf6]">
                    <Pause className="w-4 h-4 fill-current" />
                  </button>
                  <button className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 transition-all hover:text-white">
                    <SkipForward className="w-4 h-4 fill-current" />
                  </button>
                </div>
              </div>

               {/* Artwork / Vinyl */}
               <div className="w-32 h-32 rounded-full border-[4px] border-white/10 relative flex items-center justify-center bg-black/50 opacity-80 grayscale transition-all hover:grayscale-0">
                <div className="absolute inset-0 rounded-full border border-[#8b5cf6]/30 m-1"></div>
                <Disc3 className="w-10 h-10 text-slate-600" />
                <div className="w-12 h-12 rounded-full bg-slate-800 absolute flex items-center justify-center border border-white/10">
                  <div className="w-2 h-2 rounded-full bg-slate-500"></div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Lower Section (3 Columns basically: Library | Queue & History | Bottom row overlapping) */}
        
        <div className="flex gap-4 flex-1 min-h-0">
          
          {/* Library Section */}
          <div className="w-[500px] flex flex-col gap-4">
            <div className="flex-1 rounded-3xl bg-white/5 backdrop-blur-[20px] border border-white/10 shadow-lg p-4 flex flex-col relative overflow-hidden">
              {/* Search */}
              <div className="relative mb-4">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search tracks, artists..." 
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00d4ff]/50 focus:ring-1 focus:ring-[#00d4ff]/50 transition-all"
                  value=""
                  readOnly
                />
              </div>

              <div className="flex gap-4 flex-1 min-h-0">
                {/* Folders */}
                <div className="w-[160px] flex flex-col gap-1 overflow-y-auto pr-2 custom-scrollbar">
                  <div className="text-[10px] font-bold tracking-widest text-slate-500 mb-2 pl-2">FOLDERS</div>
                  <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-white/10 text-white text-sm">
                    <ChevronDown className="w-4 h-4 text-[#00d4ff]" />
                    <Folder className="w-4 h-4 text-[#00d4ff] fill-[#00d4ff]/20" />
                    <span>All Tracks</span>
                  </button>
                  <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 text-slate-400 text-sm transition-colors">
                    <ChevronRight className="w-4 h-4" />
                    <Folder className="w-4 h-4" />
                    <span>Hip Hop</span>
                  </button>
                  <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 text-slate-400 text-sm transition-colors">
                    <ChevronRight className="w-4 h-4" />
                    <Folder className="w-4 h-4" />
                    <span>Electronic</span>
                  </button>
                  <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 text-slate-400 text-sm transition-colors">
                    <ChevronRight className="w-4 h-4" />
                    <Folder className="w-4 h-4" />
                    <span>R&B / Soul</span>
                  </button>
                  <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 text-slate-400 text-sm transition-colors">
                    <ChevronRight className="w-4 h-4" />
                    <HardDrive className="w-4 h-4" />
                    <span>Local Disk</span>
                  </button>
                </div>

                {/* Track List */}
                <div className="flex-1 flex flex-col overflow-hidden">
                   <div className="grid grid-cols-12 gap-2 text-[10px] font-bold tracking-widest text-slate-500 pb-2 border-b border-white/10 mb-2 px-2">
                     <div className="col-span-6">TITLE</div>
                     <div className="col-span-4">BPM</div>
                     <div className="col-span-2 text-right">TIME</div>
                   </div>
                   <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1">
                     {[
                       { title: "Starboy", artist: "The Weeknd", bpm: "128.0", time: "3:50" },
                       { title: "Blinding Lights", artist: "The Weeknd", bpm: "171.0", time: "3:20" },
                       { title: "One More Time", artist: "Daft Punk", bpm: "122.8", time: "5:20" },
                       { title: "Midnight City", artist: "M83", bpm: "105.0", time: "4:03" },
                       { title: "Innerbloom", artist: "RÜFÜS DU SOL", bpm: "122.0", time: "9:38" },
                       { title: "Strobe", artist: "deadmau5", bpm: "128.0", time: "10:37" },
                     ].map((t, i) => (
                       <div key={i} className="grid grid-cols-12 gap-2 items-center px-2 py-2 rounded-lg hover:bg-white/5 group cursor-pointer transition-colors">
                         <div className="col-span-6 flex flex-col overflow-hidden">
                           <span className="text-sm font-medium text-slate-200 truncate group-hover:text-white">{t.title}</span>
                           <span className="text-[10px] text-slate-500 truncate">{t.artist}</span>
                         </div>
                         <div className="col-span-4 text-xs font-mono text-slate-400">{t.bpm}</div>
                         <div className="col-span-2 text-xs font-mono text-slate-400 text-right">{t.time}</div>
                       </div>
                     ))}
                   </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Area (Queue / History + Bottom EQ / Streamer) */}
          <div className="flex-1 flex flex-col gap-4">
            
            {/* Split Top */}
            <div className="flex gap-4 h-[240px]">
              {/* Queue */}
              <div className="flex-1 rounded-3xl bg-white/5 backdrop-blur-[20px] border border-white/10 shadow-lg p-4 flex flex-col">
                <div className="flex items-center gap-2 mb-3 px-2">
                  <ListMusic className="w-4 h-4 text-[#8b5cf6]" />
                  <span className="text-xs font-bold tracking-widest text-slate-300">UP NEXT (QUEUE)</span>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-2">
                  {[
                    { t: "Feel Good Inc.", a: "Gorillaz", time: "3:42" },
                    { t: "Kids", a: "MGMT", time: "5:02" },
                    { t: "Walking On A Dream", a: "Empire of the Sun", time: "3:18" },
                    { t: "Shooting Stars", a: "Bag Raiders", time: "3:55" },
                  ].map((track, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-black/20 border border-white/5 hover:border-white/10 transition-colors">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8b5cf6]/20 to-transparent flex items-center justify-center shrink-0">
                          <Music className="w-4 h-4 text-[#8b5cf6]/60" />
                        </div>
                        <div className="flex flex-col overflow-hidden">
                           <span className="text-sm font-medium text-white truncate">{track.t}</span>
                           <span className="text-[10px] text-slate-400 truncate">{track.a}</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-slate-500">{track.time}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* History */}
              <div className="flex-1 rounded-3xl bg-white/5 backdrop-blur-[20px] border border-white/10 shadow-lg p-4 flex flex-col">
                <div className="flex items-center gap-2 mb-3 px-2">
                  <History className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-bold tracking-widest text-slate-300">HISTORY</span>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-2 opacity-60">
                  {[
                    { t: "Around the World", a: "Daft Punk" },
                    { t: "Praise You", a: "Fatboy Slim" },
                    { t: "Insomnia", a: "Faithless" },
                  ].map((track, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 rounded-xl border border-transparent">
                      <div className="flex flex-col">
                         <span className="text-sm font-medium text-slate-300 line-through decoration-slate-600">{track.t}</span>
                         <span className="text-[10px] text-slate-500">{track.a}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Row (EQ & Streamer) */}
            <div className="flex gap-4 flex-1 min-h-0">
              
              {/* Equalizer */}
              <div className="flex-[2] rounded-3xl bg-black/40 backdrop-blur-[20px] border border-white/10 shadow-lg p-4 flex flex-col relative overflow-hidden">
                <div className="flex items-center gap-2 mb-4">
                  <SlidersHorizontal className="w-4 h-4 text-[#00d4ff]" />
                  <span className="text-xs font-bold tracking-widest text-slate-300">MASTER EQ</span>
                </div>
                
                <div className="flex-1 flex justify-between px-4 pb-2">
                  {['32', '64', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'].map((freq, i) => {
                    const height = 40 + Math.random() * 40;
                    return (
                      <div key={freq} className="flex flex-col items-center gap-2 h-full">
                        <div className="flex-1 w-1.5 bg-white/5 rounded-full relative flex items-end py-1">
                           <div className="absolute top-[50%] w-3 h-px bg-white/20 -ml-[3px]"></div>
                           <div 
                             className="w-full bg-gradient-to-t from-[#8b5cf6] to-[#00d4ff] rounded-full relative shadow-[0_0_8px_rgba(0,212,255,0.3)]"
                             style={{ height: `${height}%` }}
                           >
                             <div className="absolute top-0 -ml-[3.5px] w-3 h-1.5 bg-white rounded-[1px] shadow-[0_0_4px_white]"></div>
                           </div>
                        </div>
                        <span className="text-[9px] text-slate-500 font-mono">{freq}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Streamer Panel */}
              <div className="flex-[1.5] rounded-3xl bg-gradient-to-br from-[#8b5cf6]/10 to-[#00d4ff]/10 backdrop-blur-[20px] border border-white/10 shadow-lg p-4 flex flex-col relative overflow-hidden">
                 <div className="flex items-center justify-between mb-3">
                   <div className="flex items-center gap-2">
                     <Radio className="w-4 h-4 text-white" />
                     <span className="text-xs font-bold tracking-widest text-white">BROADCAST</span>
                   </div>
                   <div className="flex gap-1">
                     <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#00d4ff]/20 text-[#00d4ff]">ICECAST</span>
                     <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-white/5 text-slate-400">SHOUTCAST</span>
                   </div>
                 </div>

                 <div className="flex flex-col gap-2 flex-1">
                    <div className="bg-black/30 border border-white/5 rounded-lg px-3 py-2 flex items-center gap-2">
                      <Wifi className="w-3 h-3 text-slate-400" />
                      <span className="text-xs text-slate-300 font-mono">stream.mxr.io:8000</span>
                    </div>
                    <div className="bg-black/30 border border-white/5 rounded-lg px-3 py-2 flex items-center gap-2">
                      <Shield className="w-3 h-3 text-slate-400" />
                      <span className="text-xs text-slate-300 font-mono">••••••••••••</span>
                    </div>
                 </div>

                 <button className="w-full py-3 mt-auto rounded-xl bg-gradient-to-r from-[#00d4ff] to-[#8b5cf6] text-white font-bold text-sm shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:shadow-[0_0_30px_rgba(0,212,255,0.6)] transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2">
                   <Activity className="w-4 h-4" />
                   GO LIVE
                 </button>
              </div>

            </div>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.02);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.1);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.2);
        }
      `}} />
    </div>
  );
}