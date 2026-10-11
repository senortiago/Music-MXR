# Music-MXR

A high-performance, studio-grade DJ mixing console and broadcast station web application built with React, Vite, Tailwind CSS, Express, and Drizzle ORM. Designed for live streaming, dual-deck mixing, tactile CUE stuttering, hardware-style 10-band EQ, sound sampler pads, and persistent local music library management.

![Music-MXR DJ Console & Broadcast Station Preview](./project-preview.png)

---

## Key Features

- **Dual-Deck DJ Console**:
  - Independent Deck A & Deck B players with real-time waveform visualizers and BPM counter.
  - Tactile **CUE control**: Press when paused to set a cue point; hold down while paused to stutter/audition the track; press during playback to stop and jump back to cue.
  - **SYNC to BPM**: One-click beat matching between decks.
  - Crossfader with equal-power mixing curve and pitch bend / tempo control (50%–150%).
  - Full metadata parsing for ID3 / MP4 tags (Contributing Artists, Title, Album, Year, Genre, Track Number).
- **Silent Audio & Folder Ingestion**:
  - Load individual tracks or entire folders seamlessly without intrusive browser upload warnings using the File System Access API.
- **Persistent Local Music Storage**:
  - Powered by native browser IndexedDB.
  - Added files, playlists, and cues persist across page refreshes and application restarts without requiring re-uploading.
- **Hardware-Style 10-Band EQ & Real-time Web Audio Engine**:
  - 10-band graphic equalizer with master preamp gain and genre presets (Flat, Club, Vocal, Rock, Bass Boost).
  - Stereo Master VU meter with realistic analog LED segments.
- **Live Streamer & Microphone Panel**:
  - Live microphone input with auto-ducking for voice-over broadcasts.
  - Triggerable sound sampler pads with custom sound effects.
- **Modular Draggable & Resizable Layout**:
  - Reorder console panels (Decks, Library Search, Queue & History, EQ & Streamer) via drag handles.
  - Custom height adjustments on each module with persistent layout memory.
  - Multiple DJ color themes (Cyber Neon, Sunset Glow, Emerald Matrix, Retro Gold, Ice Blue) switchable on the fly from the footer.
- **Zero-Config Database (SQLite / MySQL)**:
  - Out-of-the-box SQLite support storing data in `./data/music_mxr.db` with zero configuration needed.
  - Optional MySQL support switchable via environment variables with Drizzle ORM.
- **Windows-Ready**:
  - Native Windows support with zero Unix shell dependencies and a one-click starter batch script.

---

## Getting Started

### One-Click Start (Windows)

Simply double-click:
```bat
start.bat
```

This script will automatically:
1. Verify Node.js and pnpm installation.
2. Install workspace dependencies if needed.
3. Initialize the SQLite database at `data/music_mxr.db`.
4. Launch the API server and frontend development server.
5. Open your default browser to `http://localhost:3000`.

---

### Manual / Command Line Start

#### 1. Install Dependencies

```powershell
pnpm install
```

#### 2. Start Development

To run the frontend:
```powershell
pnpm run dev
# or
pnpm run dev:client
```
The app will open at `http://localhost:3000`.

To run the backend API server:
```powershell
pnpm run dev:server
```
The API server runs at `http://localhost:8080`.

To run both concurrently:
```powershell
pnpm run dev:all
```

---

## Database Configuration

The application uses **SQLite** by default with zero setup or external services required.

### SQLite (Default)

No setup needed. Just run the app or push schema updates:
```powershell
pnpm --filter @workspace/db run push
```

### MySQL (Optional)

To connect to a MySQL database instead:
1. Set the environment variables in a `.env` file:
   ```env
   DATABASE_URL=mysql://user:password@localhost:3306/music_mxr
   DB_TYPE=mysql
   ```
2. Push the schema:
   ```powershell
   pnpm --filter @workspace/db run push
   ```

---

## Workspace Structure

```
├── artifacts/
│   ├── music-mxr/        # Main DJ & Mixer React/Vite web application
│   ├── api-server/       # Express 5 REST API server
│   └── mockup-sandbox/   # UI mockup preview sandbox
├── lib/
│   ├── db/               # Drizzle ORM schema & client (SQLite / MySQL)
│   ├── api-spec/         # OpenAPI specification & Orval codegen
│   ├── api-zod/          # Zod validation schemas
│   └── api-client-react/ # React Query client bindings
├── data/                 # SQLite database storage directory
└── scripts/              # Helper setup and launch scripts
```

---

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the Music-MXR frontend |
| `pnpm run dev:server` | Start the Express API server |
| `pnpm run dev:all` | Run both frontend and backend concurrently |
| `pnpm run build` | Typecheck and build all workspace packages |
| `pnpm run typecheck` | Run TypeScript typechecking across all packages |
| `pnpm --filter @workspace/db run push` | Push database schema changes |

---

## License

MIT
