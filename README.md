# Shattered Continuum (`andromeda`)

Interactive 6-page **CRT Terminal Visual Tour** & fixed-`60 Hz` **2D Dark-Anime Action-Platformer** (`shattered-continuum/`).

## Highlights
- **Zero-Modal Playable Start**: Launch straight into Zone 0 (`Dorm 4B Threshold`) with `act1_video.mp4` composited inside a glowing dimensional wall fracture, walking seamlessly into Planet Astraea-9.
- **Dual-Hero Tag-Swap (`[1] KAEL` | `[2] VEX` | `[Tab]`)**: Swap between Hero #1 **Kael** (Astral Chrono-Knight Saber + Cosmic Lances, Aerial Plunge Slam, Active Aether Shield / Perfect Parry `[Q]`, Phantom Dodge `[Shift]`) and Hero #2 **Vex** (Cyber-Valkyrie Twin Reverse Katanas + Jet Jump + orb-slicing melee combos).
- **Multi-Fold 3-Phase Villain AI & 60 Hz Engine**: Data-driven level geometry (`shattered-continuum/src/levels/astraea9.ldtk.json`), zero-crop dynamic viewport (`viewW × viewH`), offscreen 24-fps video-masked rifts (`DiegeticRift2D`), 3 enemy archetypes (Stalkers, Odachi Wraiths, Aegis Weavers), and a 4-armed 3-phase Hollow Stalker Boss featuring Poise Staggers and Anime Blade Clashes.

## Quick Start

```powershell
cd shattered-continuum
npm install
npm run dev
```

For production verification:

```powershell
cd shattered-continuum
npm run build
```

See [PROJECT_FILES_GUIDE.md](./PROJECT_FILES_GUIDE.md) and [shattered-continuum/README.md](./shattered-continuum/README.md) for the complete file map and controls.
