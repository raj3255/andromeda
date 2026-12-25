# Shattered Continuum (`andromeda`)

Interactive 6-page **CRT Terminal Visual Tour** & fixed-`60 Hz` **2D Dark-Anime Action-Platformer** (`shattered-continuum/`).

## Highlights
- **Zero-Modal Playable Start (Desktop + Phone)**: Launch straight into Zone 0 (`Dorm 4B Threshold`) on desktop or mobile portrait/landscape touch screens (`◀ / ▶` move pad + `JUMP / SHIELD / DODGE / STASIS / NOVA / PLUNGE / ⚔ SABER` + smart auto-aim), walking seamlessly into Planet Astraea-9.
- **Dual-Hero Tag-Swap (`[1] KAEL` | `[2] VEX` | `[Tab]`)**: Swap between Hero #1 **Kael** (Astral Chrono-Knight Saber + Cosmic Lances, Aerial Plunge Slam, Spherical Omni-Reflect Bubble Shield `[Q]`, Phantom Dodge `[Shift]`) and Hero #2 **Vex** (Cyber-Valkyrie Twin Reverse Katanas + Jet Jump + orb-slicing melee combos).
- **Multi-Portal Ready (CrazyGames, Poki, & Roblox)**:
  - `shattered-continuum/` injects CrazyGames SDK v3 or Poki SDK v2 via `VITE_PORTAL` (`npm run build:cg-flat` for CrazyGames unpacked uploads in `dist-cg-upload/`, `npm run zip:poki` for `poki-build.zip`).
  - `portal-assets/` stores the `1920×1080`, `800×800`, and `800×1200` cover artwork.
  - `roblox-shattered-continuum/` holds the playable 3D **Roblox Studio** place (`ShatteredContinuum.rbxlx`), Luau combat/touch scripts, and `publish-open-cloud.ps1`.
- **Multi-Fold 3-Phase Villain AI & 60 Hz Engine**: Data-driven level geometry (`shattered-continuum/src/levels/astraea9.ldtk.json`), zero-crop dynamic viewport (`viewW × viewH`), offscreen 24-fps video-masked rifts (`DiegeticRift2D`), 3 enemy archetypes (Stalkers, Odachi Wraiths, Aegis Weavers), and a 4-armed 3-phase Hollow Stalker Boss featuring Poise Staggers and Anime Blade Clashes.

## Quick Start

```powershell
cd shattered-continuum
npm install
npm run dev
```

For portal builds:

```powershell
cd shattered-continuum
npm run build:cg-flat   # Unpacked flat HTML5 folder (dist-cg-upload/) for CrazyGames
npm run zip:poki        # Poki SDK zip package (poki-build.zip)
```

See [PROJECT_FILES_GUIDE.md](./PROJECT_FILES_GUIDE.md) and [shattered-continuum/README.md](./shattered-continuum/README.md) for the complete file map and controls.
