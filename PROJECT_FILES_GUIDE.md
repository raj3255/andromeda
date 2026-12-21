# Shattered Continuum — Workspace & File Guide

This workspace contains your original reference media and the **CRT Terminal Visual Tour & Mature 2D Dark-Anime Action Experience** (`shattered-continuum/`).

## Folder Structure

```text
andromeda/
├── .gitignore                   # Excludes node_modules/, dist/, logs & OS metadata
├── README.md                    # GitHub repository overview & quick-start guide
├── PROJECT_FILES_GUIDE.md       # Workspace guide documenting every folder and file
├── reference-media/             # Original reference .jpg frames, Act I & Finale .mp4 videos (untouched)
└── shattered-continuum/         # Multi-page Vite + TypeScript CRT Terminal & 2D Game
    ├── README.md                # Multi-page tour guide, controls & run/build commands
    ├── package.json             # TypeScript & Vite dependencies
    ├── tsconfig.json            # Strict TypeScript compiler config
    ├── vite.config.ts           # Multi-page Rollup build config (6 HTML entrypoints)
    ├── index.html               # 00 HUB — Fast terminal boot + 5 Visual Tour cards (live Omen & Finale feeds)
    ├── omen.html                # 01 OMEN — Midnight Dorm fracture video/still tour
    ├── anchor.html              # 02 ANCHOR — Kary star-map & interactive Beacon Frequency sync
    ├── play.html                # 03 ASTRAEA-9 — Zero-modal playable 60Hz 2D game with In-World Video Rifts, Dual-Hero Swap (Kael & Vex), Boss & Endless Waves
    ├── vespera.html             # 04 NEO-VESPERA — Multi-Reality Breach video, Web of Realities Radar & Upgrades
    ├── dossiers.html            # 05 DOSSIERS — 6 Character & Threat ASCII data sheets
    ├── public/
    │   ├── story/
    │   │   ├── act1_video.mp4   # Zone 0 Dorm Fracture in-world feed (play.html, omen.html, index.html)
    │   │   └── rift_finale.mp4  # Zone 3 Sky Breach in-world feed (play.html, vespera.html, index.html)
    │   └── tour/                # Text-free cohesive 16:9 dark-anime artwork blended into tour & sky backdrops
    │       ├── tour-dorm.jpg
    │       ├── tour-kary.jpg
    │       └── tour-astraea.jpg
    └── src/
        ├── engine/
        │   └── RenderCache2D.ts # Pre-baked 64x64 glow stamps, hex dome canvas & offscreen Astraea backdrop cache
        ├── levels/
        │   ├── astraea9.ldtk.json # LDtk-schema campaign geometry, moving platforms, geysers, checkpoints, crystals & video rifts
        │   └── LevelLoader.ts   # Typed LDtk JSON loader & rock profile pre-builder
        ├── audio/
        │   └── SoundFX.ts       # Web Audio API synth (ticks, chimes, bamboo crack, parry, supernova)
        ├── theme/
        │   ├── terminal.css     # CRT scanlines, 4 Act themes, atmospheric tour blending, HUD comms log & hero tag pill
        │   ├── TerminalState.ts # localStorage persistence (theme, CRT/SFX toggles, shards, upgrades)
        │   ├── TerminalShell.ts # Cracked-glass #bg-canvas (skipped on play.html), floating #top-bar, glitch & golden flash FX
        │   └── TourArtCanvas.ts # Live 16:9 animated 2D anime key-art canvases (Stalker & Neo-Vespera)
        ├── pages/
        │   ├── hubPage.ts       # index.html controller
        │   ├── omenPage.ts      # omen.html controller
        │   ├── anchorPage.ts    # anchor.html controller
        │   ├── playPage.ts      # play.html controller (Dual-Hero UI, diegetic rift strip, [BOSS] & [RIFT FINALE])
        │   ├── vesperaPage.ts   # vespera.html controller
        │   └── dossiersPage.ts  # dossiers.html controller
        └── game2d/
            ├── Entities2D.ts    # HeroId, Player, MovingPlatforms, Checkpoints, Destructible Crystals, Mimics & Boss types
            ├── DiegeticRift2D.ts# Jagged-glass in-world video rift compositor (`act1_video.mp4` & `rift_finale.mp4`)
            ├── World2D.ts       # LDtk-driven Astraea-9 cliffs, Dorm 4B threshold, geysers, checkpoints & backdrop cache
            ├── AnimeSprites2D.ts# 8-head cel-shaded Kael, Hero #2 Vex (Twin Blades), Kary, Mimics & Titan Boss
            ├── RiftBreachSequence.ts # Standalone 2D breach reference renderer
            └── ArenaGame2D.ts   # Fixed 60Hz combat engine: Dual-Hero Tag-Swap, Bullet-Time, Stasis Spears & Endless Waves
```

## Quick Start

```powershell
cd "c:\Users\SUNNY RAJ\Downloads\andromeda\shattered-continuum"
npm install
npm run dev
```

Open `http://localhost:5173/` and explore the Visual Tour or jump directly to `play.html`!
