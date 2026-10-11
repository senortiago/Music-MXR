# Music-MXR

A modern, high-performance DJ deck and audio mixer web application built with React, Vite, Tailwind CSS, Express, and Drizzle ORM. Designed for live streaming, DJ sets, cueing, EQ filtering, sound pads, and playlist management.

---

## Features

- **Dual Deck DJ Player**: Pitch bend, tempo slider, vinyl jog scratch, hot cues, loop control, play/pause/sync.
- **Audio Equalizer & FX**: 3-band EQ (Low, Mid, High), gain trim, low-pass and high-pass filters, crossfader.
- **Microphone & Streamer Panel**: Live mic overlay, ducking, sound effects / sample pads, broadcast status.
- **Draggable & Resizable Layout**: Customize your workspace by dragging and resizing decks, queue, file search, and EQ panels.
- **Flexible Database**: Out-of-the-box SQLite support (zero configuration required) with optional MySQL support via Drizzle ORM.
- **Windows-Ready**: Native Windows support with zero Unix shell dependencies.

---

### One-Click Start (Windows)

Simply double-click:
```
start.bat
```
This script will automatically:
1. Verify Node.js and pnpm.
2. Install packages if not already present.
3. Initialize the SQLite database at `data/music_mxr.db` if needed.
4. Launch the API server and frontend development server.
5. Open your default web browser directly to `http://localhost:3000`.

---

### Manual / Command Line Start

### 1. Install Dependencies

```powershell
pnpm install
```

### 2. Start Development

Run the frontend:
```powershell
pnpm run dev
# or
pnpm run dev:client
```
The app will open at `http://localhost:3000`.

To run the API server:
```powershell
pnpm run dev:server
```
The API server runs at `http://localhost:8080`.

To run all apps concurrently:
```powershell
pnpm run dev:all
```

---

## Database Configuration

The application is configured to use **SQLite** by default, storing data in `./data/music_mxr.db` with zero configuration or installation of external services needed.

### Using SQLite (Default)

No setup required! Just run the app or push the schema:
```powershell
pnpm --filter @workspace/db run push
```

### Using MySQL

To connect to a MySQL database instead:
1. Set the environment variable `DATABASE_URL` (or in a `.env` file):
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
│   ├── music-mxr/        # Main DJ & Mixer React/Vite application
│   ├── api-server/       # Express 5 REST API server
│   └── mockup-sandbox/   # UI mockup preview sandbox
├── lib/
│   ├── db/               # Drizzle ORM schema & client (SQLite / MySQL)
│   ├── api-spec/         # OpenAPI specification & Orval codegen
│   ├── api-zod/          # Zod validation schemas
│   └── api-client-react/ # React Query client bindings
└── scripts/              # Helper utilities
```

---

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the Music-MXR frontend |
| `pnpm run dev:server` | Start the API server |
| `pnpm run build` | Typecheck and build all workspace packages |
| `pnpm run typecheck` | Run TypeScript typechecking across all packages |
| `pnpm --filter @workspace/db run push` | Push database schema changes |
