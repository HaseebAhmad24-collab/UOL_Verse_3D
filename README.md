# UOL Verse 3D — The University of Lahore (Main Campus)

Interactive 3D campus exploration web game of **The University of Lahore (Main Campus, Defence Road, Lahore)** (`31.3895, 74.2414`), built with **Three.js, Vite, HTML5, CSS3, and Vanilla JavaScript**.

## Features
- **Real-World OSM Layout + Fallback:** Fetches OpenStreetMap data around `31.3895, 74.2414` via Overpass API with a complete bundled UOL Main Campus fallback (`src/data/uolFallback.js`).
- **UOL Landmarks & Signboards:** Grand Main Entrance Gate, Admin Block, Engineering & CS Block, Central Library, Cafeteria / Food Court, UOL Auditorium, UOL Teaching Hospital, Student/Faculty Parking, and Cricket Ground with floodlights.
- **Player & Switchable Golf Cart (`V`):** Walk/sprint/jump on foot or press `V` to drive the Campus Golf Cart with boost (`Shift`), brake lights (`Space`), and night headlights.
- **Day / Sunset / Night + Weather:** Smooth Time-of-Day slider & presets with auto street lights and lit building windows at night, plus **Clear / Morning Smog (`FogExp2`) / Light Rain** weather modes.
- **Zinda Campus & Missions:** AI campus shuttle/traffic, walking 3D students, 8 hidden checkpoints/coins, and a 5-minute timed **Main Gate → Parking → Engineering/CS Block** challenge.
- **Cinematic Drone / Reel Mode (`C`):** Hides HUD and orbits smoothly over the campus for screen recording Reels/LinkedIn videos (`H` toggles the drone hint).

## Setup & Run Locally
- **Quick Start (Windows):** Double-click `Start_UOL_Verse_3D.bat` to auto-install (if needed), start the server, and open the game in your browser.
- **Manual:**
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (default `http://localhost:5173`).

## Production Build
```bash
npm run build
npm run preview
```
