import * as THREE from 'three';
import { createUolBusTexture } from '../world/ProceduralTextures.js';

export class CampusLife {
  constructor(scene, audioEngine, onToast) {
    this.scene = scene;
    this.audio = audioEngine;
    this.onToast = onToast;

    this.vehicles = [];
    this.npcs = [];
    this.coins = [];
    this.collectedCount = 0;

    this.missionActive = false;
    this.missionStage = 0; // 0: idle, 1: go to parking, 2: go to CS/Eng block
    this.missionTimeLeft = 300;

    this._initTraffic();
    this._initNPCs();
    this._initCoins();
  }

  _initTraffic() {
    // Official UOL Orientation Map Road Loops: Main Boulevard (x=85) <-> West Road (x=-94) <-> Front Drive (z=168)
    const campusLoop = [
      new THREE.Vector3(85, 0, 168),
      new THREE.Vector3(85, 0, -135),
      new THREE.Vector3(-94, 0, -135),
      new THREE.Vector3(-94, 0, 168),
    ];
    const defenceRoad = [
      new THREE.Vector3(-210, 0, 204),
      new THREE.Vector3(210, 0, 204),
      new THREE.Vector3(210, 0, 209),
      new THREE.Vector3(-210, 0, 209),
    ];

    const configs = [
      { path: campusLoop, t: 0.04, speed: 13, color: 0x059669, isShuttle: true },
      { path: campusLoop, t: 0.52, speed: 16, color: 0x3b82f6, isShuttle: false },
      { path: defenceRoad, t: 0.12, speed: 22, color: 0xe11d48, isShuttle: false },
      { path: defenceRoad, t: 0.62, speed: 20, color: 0xf59e0b, isShuttle: false },
    ];

    const busTex = createUolBusTexture();
    const busSideMat = new THREE.MeshStandardMaterial({ map: busTex, roughness: 0.4 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.28, 10);
    wheelGeo.rotateZ(Math.PI / 2);

    for (const cfg of configs) {
      const g = new THREE.Group();
      if (cfg.isShuttle) {
        const busWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(2.4, 2.2, 6.8),
          [busSideMat, busSideMat, busWhite, busWhite, busWhite, busWhite]
        );
        body.position.y = 1.45;
        body.castShadow = true;
        g.add(body);

        const windshield = new THREE.Mesh(
          new THREE.BoxGeometry(2.1, 0.9, 0.1),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15 })
        );
        windshield.position.set(0, 1.85, 3.42);
        g.add(windshield);

        [[-1.15, 2.0], [1.15, 2.0], [-1.15, -2.0], [1.15, -2.0]].forEach(([wx, wz]) => {
          const w = new THREE.Mesh(wheelGeo, wheelMat);
          w.position.set(wx, 0.42, wz);
          g.add(w);
        });
      } else {
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.85, 0.85, 3.9),
          new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.35, metalness: 0.25 })
        );
        body.position.y = 0.7;
        body.castShadow = true;
        g.add(body);

        const cabin = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 0.68, 2.1),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15 })
        );
        cabin.position.y = 1.35;
        g.add(cabin);

        [[-0.92, 1.2], [0.92, 1.2], [-0.92, -1.2], [0.92, -1.2]].forEach(([wx, wz]) => {
          const w = new THREE.Mesh(wheelGeo, wheelMat);
          w.position.set(wx, 0.35, wz);
          w.scale.setScalar(0.8);
          g.add(w);
        });
      }

      this.scene.add(g);
      this.vehicles.push({ mesh: g, path: cfg.path, progress: cfg.t, speed: cfg.speed });
    }
  }

  _initNPCs() {
    const colors = [0x2563eb, 0xd97706, 0x7c3aed, 0x059669, 0xdb2777];
    const routes = [
      [new THREE.Vector3(78, 0, 165), new THREE.Vector3(78, 0, -20)],
      [new THREE.Vector3(92, 0, -20), new THREE.Vector3(92, 0, 165)],
      [new THREE.Vector3(-10, 0, 164), new THREE.Vector3(55, 0, 164)],
      [new THREE.Vector3(-58, 0, 38), new THREE.Vector3(-88, 0, 38)],
      [new THREE.Vector3(-100, 0, 150), new THREE.Vector3(-100, 0, 40)],
      [new THREE.Vector3(-125, 0, 130), new THREE.Vector3(-125, 0, 60)],
      [new THREE.Vector3(38, 0, 30), new THREE.Vector3(-22, 0, 30)],
    ];

    for (let i = 0; i < 14; i++) {
      const route = routes[i % routes.length];
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.7 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.75, 0.28), mat);
      torso.position.y = 1.1;
      torso.castShadow = true;
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xf1c27d })
      );
      head.position.y = 1.65;
      g.add(torso, head);
      this.scene.add(g);

      this.npcs.push({
        mesh: g,
        a: route[0],
        b: route[1],
        t: Math.random(),
        dir: i % 2 === 0 ? 1 : -1,
        speed: 1.6 + Math.random() * 0.8,
      });
    }
  }

  _initCoins() {
    const spots = [
      [85, 175], [-125, 175], [-10, 164], [52, 118],
      [-58, 38], [38, 24], [-44, -76], [-118, -46],
    ];
    const geo = new THREE.OctahedronGeometry(0.75, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.7,
      metalness: 0.6,
      roughness: 0.2,
    });

    for (const [x, z] of spots) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, 1.5, z);
      this.scene.add(mesh);
      this.coins.push({ mesh, collected: false });
    }
  }

  startTimedMission() {
    this.missionActive = true;
    this.missionStage = 1;
    this.missionTimeLeft = 300;
    this.onToast?.('Mission Started: Reach Student Parking first!');
  }

  update(dt, playerPos) {
    // 1. Update AI traffic
    for (const v of this.vehicles) {
      const totalPts = v.path.length;
      const segIdx = Math.floor(v.progress * totalPts) % totalPts;
      const nextIdx = (segIdx + 1) % totalPts;
      const a = v.path[segIdx];
      const b = v.path[nextIdx];
      const segLen = Math.max(a.distanceTo(b), 1);

      v.progress += (v.speed * dt) / (segLen * totalPts);
      if (v.progress >= 1) v.progress -= 1;

      const localT = (v.progress * totalPts) - Math.floor(v.progress * totalPts);
      v.mesh.position.lerpVectors(a, b, localT);
      v.mesh.lookAt(b);
    }

    // 2. Update NPCs
    const time = performance.now() * 0.004;
    for (const n of this.npcs) {
      const dist = Math.max(n.a.distanceTo(n.b), 1);
      n.t += (n.speed * dt * n.dir) / dist;
      if (n.t >= 1) { n.t = 1; n.dir = -1; }
      if (n.t <= 0) { n.t = 0; n.dir = 1; }
      n.mesh.position.lerpVectors(n.a, n.b, n.t);
      n.mesh.position.y = Math.abs(Math.sin(time * 2 + n.t * 10)) * 0.08;
      n.mesh.lookAt(n.dir > 0 ? n.b : n.a);
    }

    // 3. Update Coins
    for (const c of this.coins) {
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 2.2;
      c.mesh.position.y = 1.5 + Math.sin(time + c.mesh.position.x) * 0.25;
      if (playerPos.distanceTo(c.mesh.position) < 2.6) {
        c.collected = true;
        c.mesh.visible = false;
        this.collectedCount++;
        this.audio.playChime();
        this.onToast?.(`Checkpoint Collected! (${this.collectedCount} / ${this.coins.length})`);
      }
    }

    // 4. Timed Mission Logic
    if (this.missionActive) {
      this.missionTimeLeft -= dt;
      if (this.missionTimeLeft <= 0) {
        this.missionActive = false;
        this.missionStage = 0;
        this.onToast?.('Time up! Try the Campus Challenge again.');
      } else if (this.missionStage === 1) {
        // Student Parking around (114, 146)
        if (Math.hypot(playerPos.x - 114, playerPos.z - 146) < 28) {
          this.missionStage = 2;
          this.audio.playChime();
          this.onToast?.('Parking reached! Now head to Engineering Block-2!');
        }
      } else if (this.missionStage === 2) {
        // Engineering Block-2 around (38, -4)
        if (Math.hypot(playerPos.x - 38, playerPos.z + 4) < 34) {
          this.missionActive = false;
          this.missionStage = 0;
          this.audio.playChime();
          const mins = Math.floor(this.missionTimeLeft / 60);
          const secs = Math.floor(this.missionTimeLeft % 60);
          this.onToast?.(`Mission Complete! Time remaining: ${mins}:${secs.toString().padStart(2, '0')}`);
        }
      }
    }
  }
}
