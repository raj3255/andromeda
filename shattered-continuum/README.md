# Shattered Continuum — CRT Visual Tour & 2D Action-Platformer

Multi-page CRT sci-fi terminal experience & mature dark-anime 2D action game featuring an atmospheric video cold-open, tactical zero-latency combat, and a front-facing multi-world Rift Breach ending.

## Pages (Visual Tour Flow)

1. **`index.html` (`00 HUB`)** — Fast terminal boot + 5 Visual Tour cards (live Act I & Rift Finale feeds).
2. **`omen.html` (`01 OMEN`)** — Midnight Dorm fracture feed (`act1_video.mp4` + `tour-dorm.jpg`).
3. **`anchor.html` (`02 ANCHOR`)** — Kary star-map (`tour-kary.jpg`) + Milky Way ↔ Andromeda Anchor Sync.
4. **`play.html` (`03 ASTRAEA-9`)** — Zero-modal playable **Zone 0 Dorm Fracture** (`act1_video.mp4` inside the broken wall) -> **LDtk-driven 60 Hz Astraea-9** cliffs, moving platforms, geysers & checkpoints -> **Hollow Stalker** Boss (`?boss=1`) -> playable **Sky Rift Breach** (`rift_finale.mp4` tearing open directly in the Astraea-9 sky with Endless Rift Waves & walk-in portal to `vespera.html`)!
5. **`vespera.html` (`04 NEO-VESPERA`)** — Multi-Reality Breach video stage (`rift_finale.mp4`), clickable **Web of Realities 2D Radar**, and Ren's Anchor Upgrade Desk.
6. **`dossiers.html` (`05 DOSSIERS`)** — Concise character & threat dossiers linking straight to each featured page.

## Combat Mechanics & Controls (`play.html`)

- **Move**: `A / D` or `Arrow Keys` (Godot-tuned acceleration, turn boost & ledge snap)
- **Jump / Double-Jump**: `Space` / `W` / `Up` (release early for short hop)
- **Dual-Hero Tag-Swap**: `Tab` or `1` (Kael) / `2` (Vex) — swaps cleanly with a Continuum Tag Shockwave
- **Primary Attack (`LMB`)**: **Kael** fires aimed Plasma Lances (4th pierces); **Vex** unleashes a 3-hit Twin Cyan Blade melee combo that slices Void Orbs out of the air
- **Counter Dash (`Shift` / `Right Click`)**: Kael Gravity Dash / Vex Cyber-Blink Strike (perfect-dodging triggers Bullet-Time)
- **Chrono-Stasis Dome (`E`)**: Freezes meteors into Vault platforms & stacks poised Chrono-Spears on frozen foes
- **Radiant Parry (`Q`)**: Reflects Void Orbs at 2.8× velocity, stuns Mimics, shatters Boss Void Armor
- **Ultimate (`F`)**: Kael Supernova Beam / Vex Crimson Eclipse Slash Nova
- **Portal / Endless Waves**: Walk into the **Zone 3 Sky Rift** (or press `Enter`) to leap into `04 Neo-Vespera`, or trigger **Endless Rift Waves** in front of the live breach!

## Commands

- Development server: `npm run dev`
- Type-check & multi-page production build: `npm run build`
