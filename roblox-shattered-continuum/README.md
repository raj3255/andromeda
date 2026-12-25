# Shattered Continuum — Roblox Edition (`ShatteredContinuum.rbxlx`)

Because Roblox requires games to run in Luau on the Roblox 3D Engine (HTML5/JS zip builds cannot be uploaded to Roblox directly), this folder provides a ready-to-publish **Roblox Studio XML Place (`ShatteredContinuum.rbxlx`)** implementing the **Astraea-9** campaign in 3D with full Desktop + Phone/Mobile touch controls.

## Included Features
- **3D Andromeda Sky**: Monstrous Purple-Gold Black Hole + Accretion Disk, Twin Colliding Molten Moons, Obsidian Crystal Cliffs, Dorm 4B Fracture, and Meteor Chasm
- **Heroes & Powers (Desktop + Automatic Mobile Touch Buttons)**:
  - **Astral Greatsaber / Twin Katanas (`LMB` / Mobile `SABER`)**
  - **Hero Tag-Swap (`Tab` / Mobile `SWAP`)**: Switch between **Kael** & **Vex**
  - **Omni-Reflect Bubble Shield (`Q` / Mobile `SHIELD`)**: Reflects enemy Void Orbs back at enemies
  - **Gravity Dash (`LeftShift` / Mobile `DODGE`)**
  - **Kary Chrono-Stasis Dome (`E` / Mobile `STASIS`)**: Freezes falling chasm meteors into stepping platforms + freezes Mimics & Boss
  - **Supernova Overdrive (`F` / Mobile `NOVA`)**
- **Enemies & Boss**: 4-state Bamboo-Neck Void Mimics and the 4-Armed Hollow Stalker Boss unlocking the Neo-Vespera Climax Rift Portal.

## How to Publish on Roblox

### Option A — 3-Click Roblox Studio Publish (Easiest)
1. Double-click `ShatteredContinuum.rbxlx` to open it in **Roblox Studio**.
2. Click **Home → Play** to verify in Studio (or **Test → Device** for Phone preview).
3. Click **File → Publish to Roblox** → name it **Shattered Continuum**, ensure **Phone / Tablet / Desktop** are enabled under **Game Settings → Places / Devices**, and set Permissions to **Public**.

### Option B — Roblox Open Cloud API Upload
Create an API Key in the [Roblox Creator Dashboard](https://create.roblox.com/dashboard/credentials) with `universe-places:write` access, then run:

```powershell
.\publish-open-cloud.ps1 -ApiKey "<YOUR_API_KEY>" -UniverseId "<UNIVERSE_ID>" -PlaceId "<PLACE_ID>"
```
