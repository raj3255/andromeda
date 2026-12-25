# Shattered Continuum — CRT Visual Tour & 2D Action-Platformer

Multi-page CRT sci-fi terminal experience & fixed-`60 Hz` dark-anime 2D action game featuring FOUC-free styling, zero-crop responsive viewports, seamless in-world video rifts (`act1_video.mp4`, `rift_finale.mp4`), Dual-Hero Tag-Swap (`Kael` & `Vex`), and 3-Phase Boss combat.

## Pages (Visual Tour Flow)

1. **`index.html` (`00 HUB`)** — Fast terminal boot + 5 Visual Tour cards (live Act I & Rift Finale feeds).
2. **`omen.html` (`01 OMEN`)** — Midnight Dorm fracture feed (`act1_video.mp4` + `tour-dorm.jpg`).
3. **`anchor.html` (`02 ANCHOR`)** — Kary star-map (`tour-kary.jpg`) + Milky Way ↔ Andromeda Anchor Sync.
4. **`play.html` (`03 ASTRAEA-9`)** — Zero-modal playable **Zone 0 Dorm Fracture** (`act1_video.mp4` cached at 24 fps) -> **LDtk-driven Astraea-9** cliffs, moving platforms, geysers & checkpoints -> **3 Villain Archetypes** (Stalkers, Odachi Void Wraiths, Aegis Weavers) -> **3-Phase Hollow Stalker** Boss (`?boss=1`) -> playable **Sky Rift Breach** (`rift_finale.mp4` with Endless Rift Waves & walk-in portal to `vespera.html`)!
5. **`vespera.html` (`04 NEO-VESPERA`)** — Multi-Reality Breach video stage (`rift_finale.mp4`), clickable **Web of Realities 2D Radar**, and Ren's Anchor Upgrade Desk.
6. **`dossiers.html` (`05 DOSSIERS`)** — Concise character & threat dossiers linking straight to each featured page.

## Hero Powers & Controls (`play.html`)

- **Move & Turn**: `A / D` or `Arrow Keys` (Godot acceleration, `2.3×` turn boost & `14px` ledge corner-snap)
- **Jump / Double-Jump / Pogo-Vault**: `Space` / `W` / `Up` (release early for short hop; down-slash enemies or meteors in mid-air to Pogo-Vault)
- **Dual-Hero Tag-Swap (`Tab` / `1` / `2`)**: **Kael** (Astral Chrono-Knight) ↔ **Vex** (Cyber-Valkyrie) with radial Continuum Tag Shockwave
- **Sword Combos & Waves (`LMB`)**: **Kael** 3-hit **Astral Saber** + Cosmic Lance (finisher Crescent Star-Wave); **Vex** 4-hit speed **Twin Katana Flurry** + piercing Crimson X-Wave; both slice enemy Void Orbs out of mid-air and break Wraith guards
- **Aerial Plunge Slam (`S` / `Down` + `LMB` in air)**: Dives downward into a `195px` seismic shockwave shattering Weaver Aegis shells
- **Active Aether Shield & Perfect Riposte (`Hold Q` / `Tap Q`)**: Projects 360° Hex Barrier (`shieldEnergy` blocks orbs, shockwaves, eruptions & lasers); tapping `Q` right at impact triggers **Perfect Parry** (`3×` orb reflect, stun, `+35` Boss Poise break)
- **Phantom Dodge (`Shift` / `Right Click`)**: Invulnerable dash; dodging near attacks activates `0.55s` **Bullet-Time**, instant Dodge reset & **`PHANTOM EDGE` (`2.4×` Sword Crit)**
- **Chrono-Stasis Dome (`E`)**: Freezes meteors & stacks poised **Chrono-Spears** on frozen foes
- **Overdrive (`F`) & Blade Clash (`LMB` / `Q`)**: Kael Supernova Beam / Vex Crimson Eclipse Nova; win Phase 2/3 **Anime Blade Clashes** against the 4-armed Hollow Stalker to fill Boss Poise and trigger `4.5s` Staggers!

- **Phone & Tablet Touch Support**: Responsive Portrait & Landscape touch layout (`◀ / ▶` move pad, `JUMP`, `SHIELD`, `DODGE`, `STASIS`, `NOVA`, `PLUNGE`, `⚔ SABER` with smart auto-aim; `?touch=1` to preview on desktop)
- **Pause / Resume (`ESC` / `P` / `[⏸]`)**: Pauses gameplay, stops `gameplayStart()` telemetry, and provides quick retry or hub links
- **CrazyGames SDK v3 & Poki SDK v2 Integration**: Automatic `init()`, loading complete, `gameplayStart/Stop`, `happytime()`, `midgame`/`commercialBreak` retry ads, and `rewarded` ads (**Watch Ad: Revive + 100% Overdrive** & **2x Shards (+15)**) with background-tab audio suspension

## Commands

- Development server: `npm run dev`
- Type-check & multi-page production build: `npm run build`
- CrazyGames flat unpacked build (`dist-cg-upload/`): `npm run build:cg-flat`
- Package CrazyGames zip (`crazygames-build.zip`): `npm run zip:crazygames`
- Package Poki zip (`poki-build.zip`): `npm run zip:poki`
