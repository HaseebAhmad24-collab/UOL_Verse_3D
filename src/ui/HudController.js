import * as THREE from 'three';
import { localToLatLon } from '../map/GeoProjection.js';
import { UOL_TELEPORT_SPOTS } from '../data/uolFallback.js';

export class HudController {
  constructor({ engine, atmosphere, audio, player, campusLife, mapData, labelAnchors }) {
    this.engine = engine;
    this.atmosphere = atmosphere;
    this.audio = audio;
    this.player = player;
    this.campusLife = campusLife;
    this.mapData = mapData;
    this.labelAnchors = labelAnchors;

    this._hudHidden = false;
    this._projVec = new THREE.Vector3();

    this._cacheElements();
    this._initLabels();
    this._initTeleportMenu();
    this._bindControls();
  }

  _cacheElements() {
    this.hudEl = document.getElementById('hud');
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');
    this.compassTag = document.getElementById('compass-tag');
    this.coordsReadout = document.getElementById('coords-readout');
    this.zoneNameEl = document.getElementById('zone-name');
    this.modePill = document.getElementById('mode-pill');
    this.speedNum = document.getElementById('speed-num');
    this.coinsMini = document.getElementById('coins-mini');
    this.coinsCounter = document.getElementById('coins-counter');
    this.missionTimer = document.getElementById('mission-timer');
    this.missionDesc = document.getElementById('mission-desc');
    this.timeSlider = document.getElementById('time-slider');
    this.camLabel = document.getElementById('cam-label');
    this.audioBtn = document.getElementById('audio-btn');
    this.teleportMenu = document.getElementById('teleport-menu');
    this.missionPanel = document.getElementById('mission-panel');
    this.droneBanner = document.getElementById('drone-banner');
    this.toastEl = document.getElementById('toast');
    this.labelsLayer = document.getElementById('labels-layer');
  }

  _initLabels() {
    this._labelNodes = this.labelAnchors.map((anchor) => {
      const el = document.createElement('div');
      el.className = 'world-label';
      el.textContent = anchor.name;
      this.labelsLayer.appendChild(el);
      return { el, anchor };
    });
  }

  _initTeleportMenu() {
    const list = document.getElementById('teleport-list');
    UOL_TELEPORT_SPOTS.forEach((spot) => {
      const btn = document.createElement('button');
      btn.className = 'teleport-item';
      btn.innerHTML = `<span>${spot.name}</span><span>↗</span>`;
      btn.addEventListener('click', () => {
        this.player.teleportTo(spot.x, spot.z, spot.yaw);
        this.teleportMenu.classList.add('hidden');
        this.showToast(`Teleported to ${spot.name}`);
      });
      list.appendChild(btn);
    });
  }

  _bindControls() {
    // Time presets
    document.querySelectorAll('[data-time]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-time]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const preset = btn.dataset.time;
        this.atmosphere.setPreset(preset);
        this.timeSlider.value = this.atmosphere.timeOfDay;
      });
    });

    this.timeSlider.addEventListener('input', () => {
      this.atmosphere.setTimeOfDay(parseFloat(this.timeSlider.value));
    });

    // Weather presets
    document.querySelectorAll('[data-weather]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-weather]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.atmosphere.setWeather(btn.dataset.weather);
      });
    });

    document.getElementById('cam-toggle-btn').addEventListener('click', () => {
      const fp = this.player.toggleCameraView();
      this.camLabel.textContent = fp ? '1st Person' : '3rd Person';
    });

    this.audioBtn.addEventListener('click', () => {
      this.audio.setMuted(!this.audio.muted);
      this.audioBtn.textContent = this.audio.muted ? '🔇' : '🔊';
    });

    document.getElementById('teleport-toggle-btn').addEventListener('click', () => {
      this.teleportMenu.classList.toggle('hidden');
      this.missionPanel.classList.add('hidden');
    });

    document.getElementById('mission-toggle-btn').addEventListener('click', () => {
      this.missionPanel.classList.toggle('hidden');
      this.teleportMenu.classList.add('hidden');
    });

    document.getElementById('mission-start-btn').addEventListener('click', () => {
      this.campusLife.startTimedMission();
      this.missionPanel.classList.add('hidden');
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyV') {
        const inCart = this.player.toggleVehicle();
        this.modePill.textContent = inCart ? 'GOLF CART' : 'ON FOOT';
        this.showToast(inCart ? 'Switched to Campus Golf Cart' : 'Switched to On Foot');
      } else if (e.code === 'KeyC') {
        const drone = this.player.toggleDroneMode();
        this.droneBanner.classList.toggle('hidden', !drone);
        this.hudEl.classList.toggle('hidden', drone);
        this.labelsLayer.classList.toggle('hidden', drone);
      } else if (e.code === 'KeyH' && this.player.droneMode) {
        this._hudHidden = !this._hudHidden;
        this.droneBanner.classList.toggle('hidden', this._hudHidden);
      }
    });
  }

  showToast(msg) {
    this.toastEl.textContent = msg;
    this.toastEl.classList.remove('hidden');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toastEl.classList.add('hidden');
    }, 3200);
  }

  update() {
    const pos = this.player.position;
    const kmh = Math.round(Math.abs(this.player.speed) * 3.6);
    this.speedNum.textContent = kmh;

    const totalCoins = this.campusLife.coins.length;
    const got = this.campusLife.collectedCount;
    this.coinsMini.textContent = `★ ${got} / ${totalCoins}`;
    this.coinsCounter.textContent = `Checkpoints: ${got} / ${totalCoins}`;

    if (this.campusLife.missionActive) {
      const m = Math.floor(this.campusLife.missionTimeLeft / 60);
      const s = Math.floor(this.campusLife.missionTimeLeft % 60);
      this.missionTimer.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
      this.missionDesc.textContent = this.campusLife.missionStage === 1
        ? 'Step 1: Drive/walk to Student Parking (East of Main Gate).'
        : 'Step 2: Reach the Engineering & CS Block before time runs out!';
    }

    // Lat/Lon readout
    const ll = localToLatLon(pos.x, pos.z);
    this.coordsReadout.textContent = `${ll.lat.toFixed(4)}° N, ${ll.lon.toFixed(4)}° E`;

    // Compass
    const deg = (((-this.player.camYaw * 180) / Math.PI) % 360 + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    this.compassTag.textContent = dirs[Math.round(deg / 45) % 8];

    // Nearest Zone
    let nearest = 'UOL Campus Grounds';
    let bestD = 90;
    for (const s of UOL_TELEPORT_SPOTS) {
      const d = Math.hypot(pos.x - s.x, pos.z - s.z);
      if (d < bestD) {
        bestD = d;
        nearest = s.name;
      }
    }
    this.zoneNameEl.textContent = `You are near: ${nearest}`;

    this._drawMinimap(pos);
    this._updateWorldLabels(pos);
  }

  _drawMinimap(pos) {
    const ctx = this.minimapCtx;
    const W = 176;
    const H = 176;
    const scale = 0.42;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0b111c';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, H / 2);

    // Draw roads
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    for (const r of this.mapData.roads) {
      ctx.beginPath();
      r.points.forEach((p, idx) => {
        const rx = (p.x - pos.x) * scale;
        const ry = (p.z - pos.z) * scale;
        if (idx === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      });
      ctx.stroke();
    }

    // Draw buildings
    ctx.fillStyle = '#475569';
    for (const b of this.mapData.buildings) {
      if (!b.polygon || b.polygon.length < 3) continue;
      ctx.beginPath();
      b.polygon.forEach((p, idx) => {
        const bx = (p.x - pos.x) * scale;
        const by = (p.z - pos.z) * scale;
        if (idx === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      });
      ctx.closePath();
      ctx.fill();
    }

    // Draw uncollected coins
    ctx.fillStyle = '#fbbf24';
    for (const c of this.campusLife.coins) {
      if (c.collected) continue;
      const cx = (c.mesh.position.x - pos.x) * scale;
      const cy = (c.mesh.position.z - pos.z) * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player arrow
    ctx.rotate(-this.player.yaw + Math.PI);
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4.5, 5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-4.5, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  _updateWorldLabels(playerPos) {
    if (this.player.droneMode) return;
    const cam = this.engine.camera;
    const w = window.innerWidth;
    const h = window.innerHeight;

    for (const { el, anchor } of this._labelNodes) {
      const dist = playerPos.distanceTo(anchor.pos);
      if (dist > 175) {
        el.style.opacity = '0';
        continue;
      }
      this._projVec.copy(anchor.pos).project(cam);
      if (this._projVec.z > 1) {
        el.style.opacity = '0';
        continue;
      }
      const x = (this._projVec.x * 0.5 + 0.5) * w;
      const y = (-this._projVec.y * 0.5 + 0.5) * h;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.opacity = dist < 110 ? '1' : String(Math.max(0, 1 - (dist - 110) / 65));
    }
  }
}
