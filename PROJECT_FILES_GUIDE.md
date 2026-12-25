# Shattered Continuum — Workspace & File Guide

This workspace contains your original reference media and the **CRT Terminal Visual Tour & Mature 2D Dark-Anime Action Experience** (`shattered-continuum/`).

## Folder Structure

```text
andromeda/
├── .gitignore                   # Excludes node_modules/, dist/, logs & OS metadata
├── README.md                    # GitHub repository overview & quick-start guide
├── PROJECT_FILES_GUIDE.md       # Workspace guide documenting every folder and file
├── portal-assets/               # CrazyGames & Poki store cover art (`cover-1920x1080.png`, `cover-800x800.png`, `cover-800x1200.png`)
├── roblox-shattered-continuum/  # Playable 3D Roblox Studio `.rbxlx` place, Luau server/client + touch scripts & Open Cloud uploader
│   ├── ShatteredContinuum.rbxlx # Ready-to-open & publish Roblox Studio place file
│   ├── build-rbxlx.mjs          # Generates ShatteredContinuum.rbxlx from Luau sources
│   ├── publish-open-cloud.ps1   # Roblox Open Cloud Place Publishing API uploader
│   └── src/
│       ├── ServerMain.server.luau   # 3D Astraea-9 cliffs, sky, Mimics, Stalker Boss, Stasis & Omni-Reflect loop
│       └── ClientCombat.client.luau # Dark-anime HUD, Kary follower & Mobile ContextActionService touch buttons
├── reference-media/             # Original reference .jpg/.mp4 media + hollow_stalker_villain_ref.jpg + kael_shield_comic_ref.jpg + astraea_comic_scene_ref.jpg
└── shattered-continuum/         # Multi-page Vite + TypeScript CRT Terminal & 2D Game
    ├── README.md                # Multi-page tour guide, controls & run/build commands
    ├── package.json             # Build scripts (`build:cg-flat`, `zip:crazygames`, `zip:poki`)
    ├── tsconfig.json            # Strict TypeScript compiler config
    ├── vite.config.ts           # Multi-page Rollup build + VITE_PORTAL SDK injector (CrazyGames / Poki)
    ├── scripts/
    │   └── build-flat-cg.mjs    # Produces flat `dist-cg-upload/` for CrazyGames drag-and-drop upload
    ├── index.html               # 00 HUB — Fast terminal boot + 1-click Play CTA + 5 Visual Tour cards
    ├── omen.html                # 01 OMEN — Midnight Dorm fracture video/still tour
    ├── anchor.html              # 02 ANCHOR — Kary star-map & interactive Beacon Frequency sync
    ├── play.html                # 03 ASTRAEA-9 — Zero-modal playable 60Hz 2D game (Desktop + Mobile Touch) with In-World Video Rifts, Dual-Hero Swap, Boss & Endless Waves
    ├── vespera.html             # 04 NEO-VESPERA — Multi-Reality Breach video, Web of Realities Radar & Upgrades
    ├── dossiers.html            # 05 DOSSIERS — 6 Character & Threat ASCII data sheets
    ├── public/
    │   ├── story/
    │   │   ├── act1_video.mp4   # Zone 0 Dorm Fracture in-world feed (play.html, omen.html, index.html)
    │   │   └── rift_finale.mp4  # Zone 3 Sky Breach in-world feed (play.html, vespera.html, index.html)
    │   └── tour/                # Text-free cohesive 16:9 dark-anime artwork blended into tour & sky backdrops
    │       ├── tour-dorm.jpg
    │       ├── tour-kary.jpg
    │       ├── tour-astraea.jpg
    │       └── astraea-comic-bg.jpg # Painted 16:9 dark-anime cosmic backdrop for play.html
    └── src/
        ├── sdk/
        │   └── CrazyGamesSDK.ts # Unified portal SDK bridge (CrazyGames SDK v3 + Poki SDK v2, ads, data fallback, ?qa=1 telemetry)
        ├── engine/
        │   └── RenderCache2D.ts # Pre-baked glow stamps, hex dome, comic sky backdrop/cliff tile & glass bubble shield caches
        ├── levels/
        │   ├── astraea9.ldtk.json # LDtk-schema campaign geometry, moving platforms, geysers, checkpoints, crystals & video rifts
        │   └── LevelLoader.ts   # Typed LDtk JSON loader & rock profile pre-builder
        ├── audio/
        │   └── SoundFX.ts       # Web Audio API synth with pooled NoiseBuffer & cooldown throttling (sword, shield, parry, clash)
        ├── theme/
        │   ├── terminal.css     # FOUC-free stylesheet, iframe-responsive #hud-top-bar (800x450/907x510), poise/shield bars
        │   ├── TerminalState.ts # CrazyGames.SDK.data + localStorage/memory persistence
        │   ├── TerminalShell.ts # SDK v3 boot/loading hooks, visibility/ad audio suspend, floating #top-bar
        │   └── TourArtCanvas.ts # Live 16:9 animated 2D anime key-art canvases (Stalker & Neo-Vespera)
        ├── pages/
        │   ├── hubPage.ts       # index.html controller
        │   ├── omenPage.ts      # omen.html controller
        │   ├── anchorPage.ts    # anchor.html controller
        │   ├── playPage.ts      # play.html controller (Dual-Hero UI, Shield/Poise bars, focus hygiene)
        │   ├── vesperaPage.ts   # vespera.html controller
        │   └── dossiersPage.ts  # dossiers.html controller
        └── game2d/
            ├── Entities2D.ts    # HeroId, EnemyArchetype, Player (Shield/Plunge/PhantomEdge), FloorEruption, 3-Phase Boss types
            ├── DiegeticRift2D.ts# Offscreen 24fps crystal-masked video rift compositor (auto-pauses offscreen)
            ├── World2D.ts       # Responsive portrait/landscape Astraea-9 cliffs, Dorm 4B threshold, geysers, checkpoints & painted backdrop
            ├── AnimeSprites2D.ts# Kael (Astral Knight + Greatsaber + Bubble Shield), Vex, Kary, Void Villains & 4-Armed Boss
            ├── RiftBreachSequence.ts # Standalone 2D breach reference renderer
            └── ArenaGame2D.ts   # Desktop + Mobile 60Hz combat engine: Touch auto-aim, Greatsaber, Plunge, Omni-Reflect Shield, Blade Clash & Endless Waves
```

## Quick Start

```powershell
cd "c:\Users\SUNNY RAJ\Downloads\andromeda\shattered-continuum"
npm install
npm run dev
```

Open `http://localhost:5173/` and explore the Visual Tour or jump directly to `play.html`!
