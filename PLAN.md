# UOL 3D Campus Explorer — Master Implementation Plan (Locked)

**Target:** Interactive 3D web game of **The University of Lahore (Main Campus, Defence Road, Lahore)** (`31.3895, 74.2414`)  
**Stack:** Vanilla JS + Vite + Three.js + HTML5 / CSS3  
**Performance Target:** 60 FPS on standard laptops (`InstancedMesh`, procedural textures, zero broken external CDN assets)

---

## 1. Project Setup & Architecture
- [ ] Initialize Vite + Three.js project in `d:\Semester\CampusGame`
- [ ] Modular folder structure:
  - `src/core/` — Renderer, Scene, Camera, Lighting, Sky/Time-of-Day controller, Audio engine
  - `src/map/` — Overpass API fetcher + bundled UOL GeoJSON fallback, coordinate projection (lat/lon → local meters), collision grid/AABBs
  - `src/world/` — Campus terrain, roads, footpaths, speed breakers, boundary walls, gates, extruded buildings, iconic landmarks, instanced foliage & street furniture
  - `src/entities/` — 3rd-person stylized character (animated walk/run/jump) & switchable Campus Golf Cart (`V` key) with headlights & dust particles
  - `src/ui/` — Dark glassmorphism HUD, interactive 2D Mini-map, Fast Travel menu, Day/Sunset/Night & Audio toggles, Welcome splash screen

---

## 2. Real-World Map & UOL Campus Layout
- [ ] Fetch live OSM data via Overpass API around `31.3895, 74.2414` with automatic local GeoJSON fallback (`src/data/uol-campus.geojson`)
- [ ] Accurate layout of:
  - Defence Road frontage & Grand Main Entrance Gate (arch, pillars, guardhouse, boom barriers)
  - Campus road network, roundabouts, parking lots, paved walkways/footpaths, zebra crossings, and speed breakers
  - Green manicured lawns, central plaza, and **Cricket Ground** (pitch, boundary, floodlight towers, bleachers)
  - Perimeter boundary walls
- [ ] Building extrusion with realistic varying heights, distinct roof styles (flat parapet, pitched, skylight/dome accents), procedural **brick, concrete, and reflective glass textures**, and distance-fading floating labels:
  - Admin Block, Engineering / CS Blocks, Library, Auditorium, Cafeteria / Food Court, UOL Teaching Hospital
- [ ] **Physical Campus Signboards:** HTML Canvas-generated 3D signboards mounted outside buildings & zones (`"Department of CS & IT"`, `"Cafeteria"`, `"Parking"`, `"Library"`, `"Main Gate"`)

---

## 3. Player, Vehicle & Physics
- [ ] 3rd-person character with smooth `WASD`/Arrow movement, `Shift` sprint, `Space` jump, and procedural limb animation
- [ ] Switchable **Campus Golf Cart** (`V` key) with smooth acceleration, steering, `Shift` boost, `Space` brake, glowing brake lights, headlights (auto/night), and subtle boost dust particles
- [ ] Smooth follow-camera with PointerLock / Mouse drag orbit + zoom clamping
- [ ] Reliable collision detection against all extruded buildings, boundary walls, and props

---

## 4. Visual Polish, Atmosphere & 60 FPS Optimization
- [ ] `HemisphereLight` + `DirectionalLight` with `PCFSoftShadowMap` + atmospheric fog
- [ ] **Day / Sunset / Night** dynamic switcher:
  - Day: Crisp Lahore sunlight & bright sky gradient
  - Sunset: Golden-hour warm sky, long dramatic shadows
  - Night: Deep indigo starry sky, glowing street lamps, lit building windows, and vehicle headlights
- [ ] **InstancedMesh** for all repeated props: palm trees, shade trees, street lights, benches, bollards, and road markings
- [ ] Procedural Web Audio API soundscape (footsteps, cart hum, gentle ambient breeze/birds) with mute toggle

---

## 5. Minimal Dark HUD & UX
- [ ] Sleek UOL-themed **Welcome / Loading Screen** with controls preview
- [ ] **Top-left:** Live 2D Mini-map (player position, heading arrow, roads, buildings, compass)
- [ ] **Top-right:** Quick settings (Day / Sunset / Night toggle, Camera mode toggle, Audio Mute)
- [ ] **Bottom-left:** Compact controls guide + dynamic current zone name (*"You are near: Engineering Block"*)
- [ ] **Fast Travel / Teleport Menu:** Main Gate, Admin Block, Engineering/CS Block, Library, Cafeteria, Auditorium, Cricket Ground, UOL Hospital
- [ ] `README.md` with clear setup & run instructions

---

## 6. Realism, Dynamic Life & Reel-Worthy Features (Phase 2)
- [ ] **Smooth Day/Night Cycle Slider + Auto Street Lights:** Time-of-day slider & Day/Sunset/Night presets with automatic emissive window glow and street lamp lighting at dusk/night
- [ ] **Dynamic Campus Traffic & Walking NPCs:** Lightweight AI campus shuttle/cars moving along preset road loops + animated 3D students walking on footpaths (performance-optimized)
- [ ] **Weather & Lahore Atmosphere:** Toggleable **Clear / Morning Smog (`THREE.FogExp2`) / Light Rain** (instanced rain particles) + subtle sun glare
- [ ] **Interactive Missions & Checkpoints:**
  - Timed Campus Mission (e.g., *"Main Gate se Parking dhoond kar CS/Engineering Block class pohncho in 5 mins"*)
  - Hidden UOL Checkpoints / Coins collection tracker
- [ ] **Cinematic Drone / Reel Mode (`C` key):** Hides player & optional HUD for a smooth aerial drone orbit/flyover across UOL Main Campus (ready for Reels/LinkedIn)
