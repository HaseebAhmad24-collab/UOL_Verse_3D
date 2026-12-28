import * as THREE from 'three';
import {
  createFacadeTexture,
  createGrassTexture,
  createAsphaltTexture,
  createSignboardTexture,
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

    this.facadeMats = {};
    for (const style of ['sandstone', 'brick', 'concrete', 'glass']) {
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
    const groundGeo = new THREE.PlaneGeometry(750, 750);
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
        color: isPitch ? 0x15803d : 0x22c55e,
        roughness: 0.9,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.03;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      if (isPitch) {
        this._buildCricketGroundDetails(g.polygon);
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

    this.labelAnchors.push({ name: 'UOL Cricket Ground', pos: new THREE.Vector3(cx, 10, cz) });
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

    // Campus perimeter walls (with Main Gate opening at x in [-10, 10], z = 176)
    const walls = [
      // South front wall left & right of Main Gate
      { x: -105, z: 176, w: 190, d: 1.2 },
      { x: 105, z: 176, w: 190, d: 1.2 },
      // North back wall
      { x: 0, z: -175, w: 400, d: 1.2 },
      // West wall
      { x: -200, z: 0, w: 1.2, d: 352 },
      // East wall
      { x: 200, z: 0, w: 1.2, d: 352 },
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

    // Grand UOL Main Gate Arch at (0, 176)
    const pillarGeo = new THREE.BoxGeometry(2.6, 8.5, 2.6);
    const leftPillar = new THREE.Mesh(pillarGeo, wallMat);
    leftPillar.position.set(-9.5, 4.25, 176);
    leftPillar.castShadow = true;
    this.scene.add(leftPillar);

    const rightPillar = new THREE.Mesh(pillarGeo, wallMat);
    rightPillar.position.set(9.5, 4.25, 176);
    rightPillar.castShadow = true;
    this.scene.add(rightPillar);

    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(22, 2.4, 2.4), capMat);
    archBeam.position.set(0, 8.8, 176);
    archBeam.castShadow = true;
    this.scene.add(archBeam);

    // Guardhouse
    const guard = new THREE.Mesh(new THREE.BoxGeometry(4, 3.2, 3.5), wallMat);
    guard.position.set(-13.5, 1.6, 173);
    guard.castShadow = true;
    this.scene.add(guard);

    // Main Gate Signboard
    this._createSignboard('THE UNIVERSITY OF LAHORE · MAIN CAMPUS', 0, 8.8, 177.3, 0, '#064e3b', '#34d399', 14, 2.0);
    this.labelAnchors.push({ name: 'Main Gate (Defence Rd)', pos: new THREE.Vector3(0, 11.5, 176) });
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

      // Distinct Roof Accents
      if (b.roofStyle === 'dome') {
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

      // Physical Signboard in front of named buildings
      if (b.signText) {
        this._createSignboard(b.signText, cx, 3.6, maxZ + 0.4, 0);
      }

      if (b.name && b.name !== 'Campus Building') {
        this.labelAnchors.push({
          name: b.name,
          pos: new THREE.Vector3(cx, b.height + 5.5, cz),
        });
      }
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
    // 1. Palm Trees along Main Boulevard & Defence Road
    const palmSpots = [];
    for (let z = 80; z <= 170; z += 14) {
      palmSpots.push([-9, z], [9, z]);
    }
    for (let x = -180; x <= 180; x += 22) {
      if (Math.abs(x) > 16) palmSpots.push([x, 181]);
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
