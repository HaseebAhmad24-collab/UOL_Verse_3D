import * as THREE from 'three';
import {
  createFacadeTexture,
  createGrassTexture,
  createAsphaltTexture,
  createSignboardTexture,
  createCircularPaverTexture,
  createStripedTurfTexture,
  createUolCrestSignTexture,
  createGate2BannerTexture,
  createClimbingWallTexture,
  createClockFaceTexture,
  createYellowBlackCurbTexture,
} from './ProceduralTextures.js';

export class CampusBuilder {
  constructor(scene, collisionWorld, atmosphere) {
    this.scene = scene;
    this.collision = collisionWorld;
    this.atmosphere = atmosphere;
    this.labelAnchors = []; // { name, pos: THREE.Vector3 }
    this._nightMaterials = [];
    this._lampEmissives = [];
    this._lampPointLights = [];

    this._initSharedMaterials();
  }

  _initSharedMaterials() {
    this.grassTex = createGrassTexture();
    this.asphaltTex = createAsphaltTexture();
    this.paverTex = createCircularPaverTexture();
    this.turfTex = createStripedTurfTexture();
    this.uolCrestTex = createUolCrestSignTexture();
    this.gate2Tex = createGate2BannerTexture();
    this.climbTex = createClimbingWallTexture();
    this.clockTex = createClockFaceTexture();
    this.curbTex = createYellowBlackCurbTexture();

    this.facadeMats = {};
    for (const style of ['uolBrick', 'sandstone', 'brick', 'concrete', 'granite', 'yellowWing', 'glass']) {
      const map = createFacadeTexture(style, false);
      const emissiveMap = createFacadeTexture(style, true);
      const mat = new THREE.MeshStandardMaterial({
        map,
        emissiveMap,
        emissive: new THREE.Color(0xfef08a),
        emissiveIntensity: 0,
        roughness: style === 'glass' ? 0.22 : 0.78,
        metalness: style === 'glass' ? 0.55 : 0.08,
      });
      this.facadeMats[style] = mat;
      this._nightMaterials.push(mat);
    }

    this.roofMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
    this.pitchedRoofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 });
    this.roadMat = new THREE.MeshStandardMaterial({ map: this.asphaltTex, roughness: 0.9 });
    this.footpathMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });

    this.atmosphere.onNightChange((nf) => {
      for (const m of this._nightMaterials) {
        m.emissiveIntensity = nf * 0.95;
      }
      for (const lm of this._lampEmissives) {
        lm.emissiveIntensity = 0.2 + nf * 2.2;
      }
      for (const pl of this._lampPointLights) {
        pl.intensity = nf * 14;
      }
    });
  }

  build(mapData) {
    this._buildGround();
    this._buildGreens(mapData.greens);
    this._buildParkings(mapData.parkings);
    this._buildRoads(mapData.roads);
    this._buildSpeedBreakers();
    this._buildBoundaryAndGate();
    this._buildBuildings(mapData.buildings);
    this._buildInstancedFoliageAndLights(mapData.roads);
  }

  _buildGround() {
    const groundGeo = new THREE.PlaneGeometry(1200, 1200);
    const groundMat = new THREE.MeshStandardMaterial({
      map: this.grassTex,
      color: 0x86efac,
      roughness: 0.95,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  _buildGreens(greens) {
    for (const g of greens) {
      const shape = new THREE.Shape();
      g.polygon.forEach((p, idx) => {
        if (idx === 0) shape.moveTo(p.x, -p.z);
        else shape.lineTo(p.x, -p.z);
      });
      shape.closePath();

      const geo = new THREE.ShapeGeometry(shape);
      const isPitch = g.kind === 'pitch';
      const mat = new THREE.MeshStandardMaterial({
        map: isPitch ? this.turfTex : this.grassTex,
        color: isPitch ? 0xffffff : 0x4ade80,
        roughness: 0.9,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.03;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      if (isPitch) {
        this._buildCricketGroundDetails(g.polygon);
        this._buildSportsBleachers();
      } else if (g.id === 'central-lawn') {
        this._buildCentralGardenAndPergola(g.polygon);
        this._buildMainParkPond(g.polygon);
      }
    }
  }

  _buildCricketGroundDetails(poly) {
    let cx = 0, cz = 0;
    for (const p of poly) { cx += p.x; cz += p.z; }
    cx /= poly.length;
    cz /= poly.length;

    // Boundary ring
    const ringGeo = new THREE.RingGeometry(36, 37.2, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(cx, 0.06, cz);
    this.scene.add(ring);

    // Central cricket pitch
    const pitchGeo = new THREE.PlaneGeometry(3.2, 20);
    const pitchMat = new THREE.MeshStandardMaterial({ color: 0xd6b88d, roughness: 0.9 });
    const pitch = new THREE.Mesh(pitchGeo, pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.set(cx, 0.07, cz);
    this.scene.add(pitch);

    // 4 Floodlight towers
    const poleGeo = new THREE.CylinderGeometry(0.4, 0.6, 22, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6 });
    const headGeo = new THREE.BoxGeometry(3.5, 1.8, 0.8);
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0xfef9c3,
      emissiveIntensity: 0.2,
    });
    this._lampEmissives.push(headMat);

    const offsets = [
      [-42, -46], [42, -46], [-42, 46], [42, 46],
    ];
    for (const [ox, oz] of offsets) {
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(cx + ox, 11, cz + oz);
      pole.castShadow = true;
      this.scene.add(pole);

      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(cx + ox, 22, cz + oz);
      head.lookAt(cx, 0, cz);
      this.scene.add(head);
    }

    // Football goalposts on turf (from UOL ref 02)
    const goalMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    [-40, 40].forEach((gz) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.2, 8), goalMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(cx, 2.4, cz + gz);
      this.scene.add(bar);
      [-3.6, 3.6].forEach((gx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.4, 8), goalMat);
        post.position.set(cx + gx, 1.2, cz + gz);
        this.scene.add(post);
      });
    });

    this.labelAnchors.push({ name: 'UOL Sports Turf & Cricket Ground', pos: new THREE.Vector3(cx, 10, cz) });
  }

  _buildCentralGardenAndPergola(poly) {
    let cx = 0, cz = 0;
    for (const p of poly) { cx += p.x; cz += p.z; }
    cx /= poly.length;
    cz /= poly.length;

    // Circular Paver Central Plaza & Radiating Walkways (from UOL refs 06, 10)
    const paverMat = new THREE.MeshStandardMaterial({ map: this.paverTex, roughness: 0.85 });
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(12, 12.5, 0.18, 24), paverMat);
    plaza.position.set(cx, 0.08, cz);
    plaza.receiveShadow = true;
    this.scene.add(plaza);

    const pathNS = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.12, 46), paverMat);
    pathNS.position.set(cx, 0.06, cz);
    pathNS.receiveShadow = true;
    this.scene.add(pathNS);

    const pathEW = new THREE.Mesh(new THREE.BoxGeometry(54, 0.12, 5.5), paverMat);
    pathEW.position.set(cx, 0.06, cz);
    pathEW.receiveShadow = true;
    this.scene.add(pathEW);

    // Tiered Central Fountain (from UOL ref 06)
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6c3a5, roughness: 0.7 });
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.35 });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.75, 16), stoneMat);
    basin.position.set(cx, 0.45, cz);
    this.scene.add(basin);

    const water = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.8, 16), waterMat);
    water.position.set(cx, 0.48, cz);
    this.scene.add(water);

    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 1.8, 12), stoneMat);
    tier2.position.set(cx, 1.2, cz);
    this.scene.add(tier2);

    // Arched Green Vine Pergola Tunnel (from UOL refs 05, 06)
    const archMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.4, roughness: 0.4 });
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
    for (let z = cz + 10; z <= cz + 24; z += 3.5) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.12, 6, 16, Math.PI), archMat);
      arch.position.set(cx, 2.6, z);
      this.scene.add(arch);

      const vine = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.25, 5, 14, Math.PI), vineMat);
      vine.position.set(cx, 2.65, z);
      this.scene.add(vine);
    }

    // Blue-Tipped Garden Bollard Lights (from UOL ref 11)
    const bollardMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.4 });
    const tipMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.25,
    });
    this._lampEmissives.push(tipMat);

    [[-10, -10], [10, -10], [-10, 10], [10, 10]].forEach(([bx, bz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 0.45), bollardMat);
      post.position.set(cx + bx, 0.8, cz + bz);
      this.scene.add(post);

      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.35, 0.48), tipMat);
      tip.position.set(cx + bx, 1.75, cz + bz);
      this.scene.add(tip);
    });
  }

  _buildParkings(parkings) {
    const parkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });

    for (const pk of parkings) {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const p of pk.polygon) {
        minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
        minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
      }
      const w = maxX - minX;
      const d = maxZ - minZ;
      const cx = (minX + maxX) / 2;
      const cz = (minZ + maxZ) / 2;

      const pad = new THREE.Mesh(new THREE.PlaneGeometry(w, d), parkMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(cx, 0.04, cz);
      pad.receiveShadow = true;
      this.scene.add(pad);

      // Parking bay stripes
      for (let x = minX + 4; x < maxX - 3; x += 4.5) {
        const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.18, d * 0.7), lineMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(x, 0.055, cz);
        this.scene.add(stripe);
      }

      // Signboard
      this._createSignboard(pk.name.toUpperCase(), cx, 3.2, maxZ + 1.2, 0, '#1e3a8a', '#60a5fa');
    }
  }

  _buildRoads(roads) {
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    for (const r of roads) {
      for (let i = 0; i < r.points.length - 1; i++) {
        const a = r.points[i];
        const b = r.points[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        if (len < 0.5) continue;

        const angle = Math.atan2(dx, dz);
        const mx = (a.x + b.x) / 2;
        const mz = (a.z + b.z) / 2;

        // Footpath / curb slightly wider underneath
        const curb = new THREE.Mesh(
          new THREE.BoxGeometry(r.width + 2.4, 0.14, len + 2),
          this.footpathMat
        );
        curb.position.set(mx, 0.04, mz);
        curb.rotation.y = angle;
        curb.receiveShadow = true;
        this.scene.add(curb);

        // Asphalt surface
        const road = new THREE.Mesh(
          new THREE.BoxGeometry(r.width, 0.18, len + 0.5),
          this.roadMat
        );
        road.position.set(mx, 0.06, mz);
        road.rotation.y = angle;
        road.receiveShadow = true;
        this.scene.add(road);

        // Center dashed lane markings
        if (r.isMain && len > 8) {
          const steps = Math.floor(len / 6);
          for (let s = 0; s < steps; s++) {
            const t = (s + 0.5) / steps - 0.5;
            const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.4), dashMat);
            dash.rotation.x = -Math.PI / 2;
            dash.rotation.z = -angle;
            dash.position.set(mx + Math.sin(angle) * (t * len), 0.16, mz + Math.cos(angle) * (t * len));
            this.scene.add(dash);
          }
        }
      }
    }

    // Zebra crossing near Main Gate & Admin
    this._addZebraCrossing(0, 150, 10, 0);
    this._addZebraCrossing(0, 72, 10, 0);
  }

  _addZebraCrossing(x, z, width, rotY) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 3.2), mat);
      bar.rotation.x = -Math.PI / 2;
      bar.rotation.z = rotY;
      bar.position.set(x + i * 1.3, 0.165, z);
      this.scene.add(bar);
    }
  }

  _buildSpeedBreakers() {
    const bumpMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 });
    const spots = [
      { x: 0, z: 130, rot: 0 },
      { x: 0, z: 92, rot: 0 },
      { x: -60, z: 72, rot: Math.PI / 2 },
      { x: 60, z: 72, rot: Math.PI / 2 },
    ];
    for (const s of spots) {
      const bump = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 9.2, 10), bumpMat);
      bump.rotation.z = Math.PI / 2;
      bump.rotation.y = s.rot;
      bump.position.set(s.x, 0.08, s.z);
      this.scene.add(bump);
    }
  }

  _buildBoundaryAndGate() {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xd6c3a5, roughness: 0.85 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.7 });

    // Campus perimeter walls enclosing Official Orientation Map (Main Gate-1 at x=-125, Gate-2 at x=85, z=192)
    const walls = [
      { x: -168, z: 192, w: 64, d: 1.2 },
      { x: -20, z: 192, w: 188, d: 1.2 },
      { x: 148, z: 192, w: 104, d: 1.2 },
      { x: 0, z: -195, w: 400, d: 1.2 },
      { x: -200, z: -1.5, w: 1.2, d: 388 },
      { x: 200, z: -1.5, w: 1.2, d: 388 },
    ];

    for (const w of walls) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, 3.2, w.d), wallMat);
      mesh.position.set(w.x, 1.6, w.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(w.w + 0.3, 0.25, w.d + 0.3), capMat);
      cap.position.set(w.x, 3.3, w.z);
      this.scene.add(cap);

      this.collision.addBox(w.x - w.w / 2, w.x + w.w / 2, w.z - w.d / 2, w.z + w.d / 2, 'Boundary Wall');
    }

    // 27 - Main Gate-1 (Park Side) at (-125, 192)
    this._createSignboard('27 · MAIN GATE-1 · UOL', -125, 6.2, 192, 0, '#064e3b', '#34d399', 16, 2.4);
    this.labelAnchors.push({ name: '27 · Main Gate-1', pos: new THREE.Vector3(-125, 9.5, 192) });

    // 28 - Authentic UOL Gate No. 2 (from UOL ref 13) on Main Boulevard at (85, 192)
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
    const gateIronMat = new THREE.MeshStandardMaterial({ color: 0x14532d, metalness: 0.4, roughness: 0.6 });

    const colGeo = new THREE.CylinderGeometry(0.45, 0.5, 9.5, 12);
    [[73.5, 192], [76.5, 192], [93.5, 192], [96.5, 192]].forEach(([px, pz]) => {
      const col = new THREE.Mesh(colGeo, steelMat);
      col.position.set(px, 4.75, pz);
      col.castShadow = true;
      this.scene.add(col);
    });

    const bannerMat = new THREE.MeshStandardMaterial({ map: this.gate2Tex, roughness: 0.35 });
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(25, 4.2, 0.5),
      [steelMat, steelMat, steelMat, steelMat, bannerMat, bannerMat]
    );
    banner.position.set(85, 8.2, 192);
    banner.castShadow = true;
    this.scene.add(banner);

    const nodeGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.4, 8);
    const strutGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.6, 6);
    for (let x = 73.5; x <= 96.5; x += 3.8) {
      const topNode = new THREE.Mesh(nodeGeo, steelMat);
      topNode.position.set(x, 13.2, 192);
      this.scene.add(topNode);

      const botNode = new THREE.Mesh(nodeGeo, steelMat);
      botNode.position.set(x, 10.6, 192);
      this.scene.add(botNode);

      const vStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6), steelMat);
      vStrut.position.set(x, 11.9, 192);
      this.scene.add(vStrut);

      if (x + 3.8 <= 97) {
        const dStrut = new THREE.Mesh(strutGeo, steelMat);
        dStrut.position.set(x + 1.9, 11.9, 192);
        dStrut.rotation.z = 0.85;
        this.scene.add(dStrut);

        const hStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.8, 6), steelMat);
        hStrut.position.set(x + 1.9, 13.2, 192);
        hStrut.rotation.z = Math.PI / 2;
        this.scene.add(hStrut);
      }
    }

    const leafGeo = new THREE.BoxGeometry(4.8, 3.4, 0.25);
    const leftLeaf = new THREE.Mesh(leafGeo, gateIronMat);
    leftLeaf.position.set(75.5, 1.7, 192);
    leftLeaf.castShadow = true;
    this.scene.add(leftLeaf);

    const rightLeaf = new THREE.Mesh(leafGeo, gateIronMat);
    rightLeaf.position.set(94.5, 1.7, 192);
    rightLeaf.castShadow = true;
    this.scene.add(rightLeaf);

    const barrierMat = new THREE.MeshStandardMaterial({ map: this.curbTex, roughness: 0.7 });
    [78.5, 91.5].forEach((bx) => {
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 0.7), barrierMat);
      barrier.position.set(bx, 0.55, 196);
      barrier.castShadow = true;
      this.scene.add(barrier);
    });

    const curbLeft = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 290), barrierMat);
    curbLeft.position.set(77.5, 0.12, 42);
    this.scene.add(curbLeft);
    const curbRight = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 290), barrierMat);
    curbRight.position.set(92.5, 0.12, 42);
    this.scene.add(curbRight);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.4, 3.8), wallMat);
    guard.position.set(69.5, 1.7, 189);
    guard.castShadow = true;
    this.scene.add(guard);

    this.labelAnchors.push({ name: '28 · Hostel Gate-2 (Main Blvd)', pos: new THREE.Vector3(85, 14.5, 192) });
  }

  _buildBuildings(buildings) {
    for (const b of buildings) {
      if (!b.polygon || b.polygon.length < 3) continue;

      const shape = new THREE.Shape();
      b.polygon.forEach((p, idx) => {
        if (idx === 0) shape.moveTo(p.x, -p.z);
        else shape.lineTo(p.x, -p.z);
      });
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: b.height,
        bevelEnabled: false,
      });

      // Scale UVs for nice window tiling
      const uv = extrudeGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * 0.12, uv.getY(i) * 0.12);
      }

      const facadeMat = this.facadeMats[b.style] || this.facadeMats.sandstone;
      const mesh = new THREE.Mesh(extrudeGeo, [this.roofMat, facadeMat]);
      mesh.rotation.x = -Math.PI / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      // Compute bounds & center
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const p of b.polygon) {
        minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
        minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
      }
      const cx = (minX + maxX) / 2;
      const cz = (minZ + maxZ) / 2;
      const w = maxX - minX;
      const d = maxZ - minZ;

      this.collision.addBox(minX, maxX, minZ, maxZ, b.name);

      // Distinct Roof Accents & Signature UOL Facades
      if (b.roofStyle === 'mosque') {
        this._buildUolMosqueDetails(cx, cz, w, d, b.height);
        // Paved circular-paver courtyard facing Main Avenue (ref 27)
        const court = new THREE.Mesh(
          new THREE.BoxGeometry(18, 0.14, d + 10),
          new THREE.MeshStandardMaterial({ map: this.paverTex, roughness: 0.85 })
        );
        court.position.set(cx - w / 2 - 9, 0.07, cz);
        court.receiveShadow = true;
        this.scene.add(court);
      } else if (b.roofStyle === 'curvedUol') {
        this._buildCurvedUolFacade(cx, maxZ, w, b.height);
      } else if (b.roofStyle === 'barrel') {
        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(w * 0.5, w * 0.5, d, 14, 1, false, 0, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.rotation.z = Math.PI / 2;
        barrel.position.set(cx, b.height, cz);
        this.scene.add(barrel);
      } else if (b.roofStyle === 'whiteFins' || b.roofStyle === 'mainComplex') {
        // Protruding vertical white concrete fins (from UOL ref 25)
        const finMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
        for (let fz = cz - d / 2 + 6; fz <= cz + d / 2 - 6; fz += 12) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(1.6, b.height + 2.5, 1.4), finMat);
          fin.position.set(minX - 0.6, (b.height + 2.5) / 2, fz);
          fin.castShadow = true;
          this.scene.add(fin);
        }
      } else if (b.roofStyle === 'dome') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(Math.min(w, d) * 0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: 0x065f46, metalness: 0.3, roughness: 0.4 })
        );
        dome.position.set(cx, b.height, cz);
        dome.castShadow = true;
        this.scene.add(dome);
      } else if (b.roofStyle === 'pitched') {
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(Math.max(w, d) * 0.62, 4.5, 4),
          this.pitchedRoofMat
        );
        roof.rotation.y = Math.PI / 4;
        roof.position.set(cx, b.height + 2.2, cz);
        roof.castShadow = true;
        this.scene.add(roof);
      } else if (b.roofStyle === 'skylight') {
        const sky = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.55, 1.4, d * 0.55),
          this.facadeMats.glass
        );
        sky.position.set(cx, b.height + 0.7, cz);
        this.scene.add(sky);
      }

      // 3D Protruding Concrete Pilasters, Horizontal Cornice Ledges & Roof Parapet
      if (b.roofStyle !== 'mosque' && b.height >= 12) {
        this._addBuilding3DTrim(cx, cz, w, d, b.height);
      }

      // Physical Signboard in front of named buildings
      if (b.signText) {
        this._createSignboard(b.signText, cx, 3.6, maxZ + 0.6, 0);
      }

      if (b.name && b.name !== 'Campus Building') {
        this.labelAnchors.push({
          name: b.name,
          pos: new THREE.Vector3(cx, b.height + 6.5, cz),
        });
      }
    }

    // Arched Skybridge Corridor inside Academic Courtyard (LBS <-> Pharmacy)
    this._buildArchedSkybridge(10, 62);
    // Double-Height Arched Glass Canopy Entrance at Engineering Block-2 facing Main Blvd
    this._buildArchedEntranceCanopy(63, -4, Math.PI / 2);
    // Night Wall-Washer Spotlights & Vertical Hanging UOL Banners on Engineering Block-2 East Facade
    this._buildNightWallWashersAndBanners(62.5, -4, 38, 22);
    // Rock Climbing Wall on A.H.S. Tower (22)
    this._buildClimbingWall(-49.5, -142);
    // Campus Clock Tower & Marigold Flowerbed Roundabout at North end of Main Boulevard
    this._buildClockTowerRoundabout(85, -135);
  }

  _buildSportsBleachers() {
    // Red perimeter running track border & covered grandstand beside Sports Ground (23)
    const standMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(6, 3.0, 56), standMat);
    base.position.set(-1, 1.5, -76);
    base.castShadow = true;
    this.scene.add(base);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.35, 58), roofMat);
    canopy.position.set(-1.5, 5.8, -76);
    canopy.rotation.z = 0.15;
    canopy.castShadow = true;
    this.scene.add(canopy);
  }

  _buildMainParkPond(poly) {
    let cx = 0, cz = 0;
    for (const p of poly) { cx += p.x; cz += p.z; }
    cx /= poly.length;
    cz /= poly.length;

    // Scenic blue pond in the landscaped park (refs 22, 24)
    const pondMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.12,
      metalness: 0.45,
    });
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.15, 24), pondMat);
    pond.scale.set(1.3, 1, 0.85);
    pond.position.set(cx - 24, 0.08, cz - 26);
    this.scene.add(pond);
  }

  _buildNightWallWashersAndBanners(x, cz, span, h) {
    // Vertical Hanging UOL Banners flanking main entrance (UMT ref 20 style)
    const bannerMat = new THREE.MeshStandardMaterial({ map: this.uolCrestTex, roughness: 0.4 });
    [-11, 11].forEach((dz) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 10, 4.2), bannerMat);
      b.position.set(x, h * 0.48, cz + dz);
      this.scene.add(b);
    });

    // Warm upward wall-washer light beams at night (UMT ref 20 style)
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.atmosphere.onNightChange((nf) => {
      beamMat.opacity = nf * 0.34;
    });

    for (let dz = -span / 2; dz <= span / 2; dz += 7.5) {
      const beam = new THREE.Mesh(new THREE.ConeGeometry(2.2, h * 0.85, 8, 1, true), beamMat);
      beam.position.set(x - 0.3, h * 0.45, cz + dz);
      this.scene.add(beam);
    }
  }

  _addBuilding3DTrim(cx, cz, w, d, h) {
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.75 });
    // Roof parapet rim
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.75, d + 0.6), trimMat);
    parapet.position.set(cx, h + 0.25, cz);
    this.scene.add(parapet);

    // Protruding vertical concrete pilasters on front & back
    const step = Math.max(8, Math.floor(w / 4));
    for (let x = cx - w / 2 + 2; x <= cx + w / 2 - 2; x += step) {
      const pilF = new THREE.Mesh(new THREE.BoxGeometry(0.65, h, 0.45), trimMat);
      pilF.position.set(x, h / 2, cz + d / 2 + 0.15);
      this.scene.add(pilF);
    }
  }

  _buildArchedEntranceCanopy(x, z, rotY) {
    const group = new THREE.Group();
    const archMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      metalness: 0.5,
      roughness: 0.1,
    });
    [-2.8, 2.8].forEach((ox) => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.35, 8, 16, Math.PI / 2), archMat);
      arch.position.set(ox, 4.2, 0);
      arch.rotation.y = Math.PI / 2;
      group.add(arch);
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 5.5), glassMat);
    canopy.position.set(0, 4.2, 2.8);
    group.add(canopy);

    group.position.set(x, 0, z);
    group.rotation.y = rotY;
    this.scene.add(group);
  }

  _buildClimbingWall(x, z) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 15, 9),
      new THREE.MeshStandardMaterial({ map: this.climbTex, roughness: 0.7 })
    );
    wall.position.set(x, 7.5, z);
    wall.castShadow = true;
    this.scene.add(wall);

    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 3.2, 3.2),
      new THREE.MeshStandardMaterial({ map: this.uolCrestTex, roughness: 0.35 })
    );
    crest.position.set(x + 0.1, 16.5, z);
    this.scene.add(crest);
  }

  _buildClockTowerRoundabout(cx, cz) {
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.8 });
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 0.45, 20), bedMat);
    bed.position.set(cx, 0.22, cz);
    this.scene.add(bed);

    const flowers = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.65, 6, 20), flowerMat);
    flowers.rotation.x = Math.PI / 2;
    flowers.position.set(cx, 0.48, cz);
    this.scene.add(flowers);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, metalness: 0.5, roughness: 0.4 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 6.2, 10), poleMat);
    pole.position.set(cx, 3.1, cz);
    pole.castShadow = true;
    this.scene.add(pole);

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), poleMat);
    head.position.set(cx, 6.4, cz);
    this.scene.add(head);

    const faceMat = new THREE.MeshStandardMaterial({ map: this.clockTex, emissive: 0xfef3c7, emissiveIntensity: 0.2 });
    this._lampEmissives.push(faceMat);
    const face = new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.1, 1.1), faceMat);
    face.position.set(cx, 6.4, cz);
    this.scene.add(face);
  }

  _buildUolMosqueDetails(cx, cz, w, d, h) {
    // Signature Light-Blue Lattice Dome (from UOL refs 04, 11)
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.35,
      metalness: 0.25,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(Math.min(w, d) * 0.34, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat
    );
    dome.position.set(cx, h, cz);
    dome.castShadow = true;
    this.scene.add(dome);

    // Tall Slender Minaret on the West side
    const minMat = new THREE.MeshStandardMaterial({ color: 0xe6c79c, roughness: 0.7 });
    const minaret = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.0, h + 16, 12), minMat);
    minaret.position.set(cx - w * 0.45, (h + 16) / 2, cz - d * 0.35);
    minaret.castShadow = true;
    this.scene.add(minaret);

    const minDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat
    );
    minDome.position.set(cx - w * 0.45, h + 16, cz - d * 0.35);
    this.scene.add(minDome);

    // Warm Golden Night LED Outline Strips (from UOL ref 11)
    const ledMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.15,
    });
    this._lampEmissives.push(ledMat);

    const corniceGlow = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.35, d + 0.4), ledMat);
    corniceGlow.position.set(cx, h + 0.15, cz);
    this.scene.add(corniceGlow);

    const minRing = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.15, 6, 16), ledMat);
    minRing.rotation.x = Math.PI / 2;
    minRing.position.set(cx - w * 0.45, h + 15.8, cz - d * 0.35);
    this.scene.add(minRing);
  }

  _buildCurvedUolFacade(cx, maxZ, w, h) {
    // Curved Red-Brick + White Concrete Ribs + Green UOL Crest (from UOL ref 03)
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.32, w * 0.32, h, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
      this.facadeMats.uolBrick
    );
    drum.position.set(cx, h / 2, maxZ - 3.5);
    drum.castShadow = true;
    this.scene.add(drum);

    // Green square UOL Logo Crest above entrance
    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 4.4, 0.3),
      new THREE.MeshStandardMaterial({ map: this.uolCrestTex, roughness: 0.35 })
    );
    crest.position.set(cx, 6.2, maxZ + w * 0.32 - 3.3);
    this.scene.add(crest);
  }

  _buildArchedSkybridge(x, z) {
    const archMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(8, 0.6, 26), archMat);
    deck.position.set(x, 8.5, z);
    deck.castShadow = true;
    this.scene.add(deck);

    for (let dz = -10; dz <= 10; dz += 5) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.38, 8, 16, Math.PI), archMat);
      arch.position.set(x, 8.8, z + dz);
      this.scene.add(arch);
    }
  }

  _createSignboard(text, x, y, z, rotY = 0, bg = '#064e3b', accent = '#10b981', w = 8.5, h = 1.9) {
    const tex = createSignboardTexture(text, bg, accent);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 0.2),
      [
        new THREE.MeshStandardMaterial({ color: 0x1e293b }),
        new THREE.MeshStandardMaterial({ color: 0x1e293b }),
        new THREE.MeshStandardMaterial({ color: 0x1e293b }),
        new THREE.MeshStandardMaterial({ color: 0x1e293b }),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }),
      ]
    );
    board.position.set(x, y, z);
    board.rotation.y = rotY;
    this.scene.add(board);
  }

  _buildInstancedFoliageAndLights(roads) {
    // 1. Palm Trees along Main Boulevard (x=85) & Defence Road
    const palmSpots = [];
    for (let z = -95; z <= 175; z += 18) {
      palmSpots.push([75, z], [95, z]);
    }
    for (let x = -180; x <= 180; x += 24) {
      if (Math.abs(x - 85) > 16 && Math.abs(x + 125) > 14) palmSpots.push([x, 195]);
    }

    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.38, 7.5, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const crownGeo = new THREE.ConeGeometry(2.8, 2.4, 7);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });

    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmSpots.length);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, palmSpots.length);
    trunks.castShadow = true;
    crowns.castShadow = true;

    const dummy = new THREE.Object3D();
    palmSpots.forEach(([x, z], i) => {
      dummy.position.set(x, 3.75, z);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.scale.setScalar(0.9 + (i % 3) * 0.12);
      dummy.updateMatrix();
      trunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 7.8, z);
      dummy.updateMatrix();
      crowns.setMatrixAt(i, dummy.matrix);
    });
    this.scene.add(trunks, crowns);

    // 2. Shade Trees scattered around lawns
    const treeSpots = [
      [-26, 0], [26, 0], [-24, -40], [24, -40], [-45, 102], [-70, 118],
      [-32, 118], [32, 62], [-35, 62], [110, 18], [110, -25], [-130, -90],
      [-130, -45], [50, -70], [88, -70], [-145, 110], [-165, 125],
    ];
    const sTrunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 4, 6);
    const sLeafGeo = new THREE.IcosahedronGeometry(2.6, 1);
    const sLeafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.85 });

    const sTrunks = new THREE.InstancedMesh(sTrunkGeo, trunkMat, treeSpots.length);
    const sLeaves = new THREE.InstancedMesh(sLeafGeo, sLeafMat, treeSpots.length);
    sTrunks.castShadow = true;
    sLeaves.castShadow = true;

    treeSpots.forEach(([x, z], i) => {
      dummy.position.set(x, 2, z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      sTrunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 5.2, z);
      dummy.scale.setScalar(0.9 + (i % 4) * 0.15);
      dummy.updateMatrix();
      sLeaves.setMatrixAt(i, dummy.matrix);
    });
    this.scene.add(sTrunks, sLeaves);

    // 3. Instanced Street Lights + Benches
    const lampSpots = [];
    for (let z = 78; z <= 165; z += 24) lampSpots.push([-6.5, z], [6.5, z]);
    for (let x = -110; x <= 110; x += 36) lampSpots.push([x, 66], [x, -72]);

    const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 6.2, 6);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6 });
    const bulbGeo = new THREE.SphereGeometry(0.32, 8, 8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde047,
      emissiveIntensity: 0.2,
    });
    this._lampEmissives.push(bulbMat);

    const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampSpots.length);
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampSpots.length);

    lampSpots.forEach(([x, z], i) => {
      dummy.position.set(x, 3.1, z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      poles.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 6.3, z);
      dummy.updateMatrix();
      bulbs.setMatrixAt(i, dummy.matrix);

      // Add real PointLights on key lamps for night ambiance without hurting 60 FPS
      if (i % 4 === 0) {
        const pl = new THREE.PointLight(0xfde047, 0, 28, 1.8);
        pl.position.set(x, 6.0, z);
        this.scene.add(pl);
        this._lampPointLights.push(pl);
      }
    });
    this.scene.add(poles, bulbs);

    // 4. Instanced Benches
    const benchSpots = [
      [-18, -10], [18, -10], [-18, -36], [18, -36],
      [62, 46], [62, 36], [-40, 92], [40, 2],
    ];
    const benchGeo = new THREE.BoxGeometry(2.4, 0.55, 0.8);
    const benchMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.8 });
    const benches = new THREE.InstancedMesh(benchGeo, benchMat, benchSpots.length);
    benches.castShadow = true;
    benchSpots.forEach(([x, z], i) => {
      dummy.position.set(x, 0.3, z);
      dummy.rotation.set(0, i % 2 === 0 ? 0 : Math.PI / 2, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      benches.setMatrixAt(i, dummy.matrix);
    });
    this.scene.add(benches);
  }
}
