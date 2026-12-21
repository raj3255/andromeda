# Shattered Continuum (`andromeda`)

Interactive 6-page **CRT Terminal Visual Tour** & fixed-`60 Hz` **2D Dark-Anime Action-Platformer** (`shattered-continuum/`).

## Highlights
- **Zero-Modal Playable Start**: Launch straight into Zone 0 (`Dorm 4B Threshold`) with `act1_video.mp4` composited inside a glowing dimensional wall fracture, walking seamlessly into Planet Astraea-9.
- **Dual-Hero Tag-Swap (`[1] KAEL` | `[2] VEX` | `[Tab]`)**: Swap between Hero #1 **Kael** (Cosmic Plasma Lances, Counter Dash, Supernova Beam) and Hero #2 **Vex** (Twin Cyan Blade melee combo that slices Void Orbs out of mid-air, Cyber-Blink Strike, Crimson Eclipse Nova).
- **LDtk-Schema Level & 60 Hz Engine**: Data-driven level geometry (`shattered-continuum/src/levels/astraea9.ldtk.json`), offscreen texture/glow cache (`RenderCache2D`), Chrono-Stasis Spear stacking `[E]`, Radiant Parry `[Q]`, Endless Rift Waves, and a live in-world `rift_finale.mp4` Sky Breach portal.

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
