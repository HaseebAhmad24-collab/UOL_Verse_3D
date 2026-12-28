import * as THREE from 'three';
import { Engine } from './core/Engine.js';
import { Atmosphere } from './core/Atmosphere.js';
import { AudioEngine } from './core/AudioEngine.js';
import { loadCampusMapData } from './map/OsmLoader.js';
import { CollisionWorld } from './map/CollisionWorld.js';
import { CampusBuilder } from './world/CampusBuilder.js';
import { PlayerController } from './entities/PlayerController.js';
import { CampusLife } from './entities/CampusLife.js';
import { HudController } from './ui/HudController.js';

const loadingFill = document.getElementById('loading-fill');
const loadingText = document.getElementById('loading-text');
const startBtn = document.getElementById('start-btn');
const splashScreen = document.getElementById('splash-screen');
const hudEl = document.getElementById('hud');

function setProgress(pct, msg) {
  loadingFill.style.width = `${pct}%`;
  loadingText.textContent = msg;
}

async function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const engine = new Engine(canvas);
  const atmosphere = new Atmosphere(engine.scene);
  const audio = new AudioEngine();
  const collision = new CollisionWorld();

  const mapData = await loadCampusMapData(setProgress);
  setProgress(92, 'Constructing UOL 3D Campus...');

  const builder = new CampusBuilder(engine.scene, collision, atmosphere);
  builder.build(mapData);

  const player = new PlayerController(engine.scene, engine.camera, collision, atmosphere);

  let hud = null;
  const campusLife = new CampusLife(engine.scene, audio, (msg) => hud?.showToast(msg));

  hud = new HudController({
    engine,
    atmosphere,
    audio,
    player,
    campusLife,
    mapData,
    labelAnchors: builder.labelAnchors,
  });

  setProgress(100, `Ready (${mapData.source})`);
  startBtn.disabled = false;
  startBtn.textContent = 'Explore UOL Campus';

  startBtn.addEventListener('click', () => {
    audio.init();
    splashScreen.classList.add('hidden');
    hudEl.classList.remove('hidden');
    hud.showToast('Welcome to UOL Verse 3D! Press V for Golf Cart, C for Drone Reel Mode');
  });

  // Optional PointerLock on double-click for immersive mouse look
  canvas.addEventListener('dblclick', () => {
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.();
    }
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    player.update(dt);
    campusLife.update(dt, player.position);
    atmosphere.update(dt, player.position);
    audio.update(dt, Math.abs(player.speed), player.inVehicle);
    hud.update();

    engine.render();
  }

  animate();
}

bootstrap();
