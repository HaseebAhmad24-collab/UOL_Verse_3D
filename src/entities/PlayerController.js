import * as THREE from 'three';

export class PlayerController {
  constructor(scene, camera, collisionWorld, atmosphere) {
    this.scene = scene;
    this.camera = camera;
    this.collision = collisionWorld;
    this.atmosphere = atmosphere;

    this.position = new THREE.Vector3(-6, 0, 196);
    this.velocity = new THREE.Vector3();
    this.yaw = Math.PI; // Facing North into campus
    this.camYaw = Math.PI;
    this.camPitch = 0.34;
    this.camDistance = 11;

    this.inVehicle = false;
    this.droneMode = false;
    this.droneAngle = 0;
    this.firstPerson = false;

    this.speed = 0;
    this.grounded = true;
    this.yVel = 0;
    this._walkCycle = 0;
    this._keys = {};
    this._isDragging = false;

    this._buildCharacter();
    this._buildGolfCart();
    this._bindInputs();
  }

  _buildCharacter() {
    this.charGroup = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 });
    const jacketMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.65 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 0.38), jacketMat);
    torso.position.y = 1.25;
    torso.castShadow = true;
    this.charGroup.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), skinMat);
    head.position.y = 1.92;
    head.castShadow = true;
    this.charGroup.add(head);

    this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.2), jacketMat);
    this.leftArm.position.set(-0.46, 1.24, 0);
    this.leftArm.castShadow = true;
    this.charGroup.add(this.leftArm);

    this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.72, 0.2), jacketMat);
    this.rightArm.position.set(0.46, 1.24, 0);
    this.rightArm.castShadow = true;
    this.charGroup.add(this.rightArm);

    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.8, 0.26), pantsMat);
    this.leftLeg.position.set(-0.17, 0.42, 0);
    this.leftLeg.castShadow = true;
    this.charGroup.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.8, 0.26), pantsMat);
    this.rightLeg.position.set(0.17, 0.42, 0);
    this.rightLeg.castShadow = true;
    this.charGroup.add(this.rightLeg);

    this.charGroup.position.copy(this.position);
    this.scene.add(this.charGroup);
  }

  _buildGolfCart() {
    this.cartGroup = new THREE.Group();
    this.cartGroup.visible = false;

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.15 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.5 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.65, 3.1), bodyMat);
    chassis.position.y = 0.65;
    chassis.castShadow = true;
    this.cartGroup.add(chassis);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 1.0), trimMat);
    hood.position.set(0, 0.95, 0.9);
    this.cartGroup.add(hood);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.9), new THREE.MeshStandardMaterial({ color: 0x334155 }));
    seat.position.set(0, 1.1, -0.2);
    this.cartGroup.add(seat);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 2.4), bodyMat);
    roof.position.set(0, 2.25, -0.2);
    roof.castShadow = true;
    this.cartGroup.add(roof);

    // 4 Roof pillars
    const pillarGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6);
    [[-0.75, 0.8], [0.75, 0.8], [-0.75, -1.2], [0.75, -1.2]].forEach(([px, pz]) => {
      const p = new THREE.Mesh(pillarGeo, trimMat);
      p.position.set(px, 1.6, pz);
      this.cartGroup.add(p);
    });

    // Wheels
    this.wheels = [];
    const wGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 12);
    wGeo.rotateZ(Math.PI / 2);
    [[-0.88, 1.05], [0.88, 1.05], [-0.88, -1.05], [0.88, -1.05]].forEach(([wx, wz]) => {
      const w = new THREE.Mesh(wGeo, wheelMat);
      w.position.set(wx, 0.35, wz);
      w.castShadow = true;
      this.cartGroup.add(w);
      this.wheels.push(w);
    });

    // Headlights & Brake lights
    this.headlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 0.2,
    });
    this.brakeMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.2,
    });

    [-0.55, 0.55].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.1), this.headlightMat);
      hl.position.set(lx, 0.72, 1.56);
      this.cartGroup.add(hl);

      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.1), this.brakeMat);
      bl.position.set(lx, 0.72, -1.56);
      this.cartGroup.add(bl);
    });

    this.headSpot = new THREE.SpotLight(0xfef9c3, 0, 42, Math.PI / 5, 0.5, 1.4);
    this.headSpot.position.set(0, 0.85, 1.5);
    this.headSpot.target.position.set(0, 0.2, 14);
    this.cartGroup.add(this.headSpot);
    this.cartGroup.add(this.headSpot.target);

    this.atmosphere.onNightChange((nf) => {
      this.headlightMat.emissiveIntensity = 0.2 + nf * 2.5;
      this.headSpot.intensity = this.inVehicle ? nf * 24 : 0;
    });

    this.scene.add(this.cartGroup);
  }

  _bindInputs() {
    window.addEventListener('keydown', (e) => {
      this._keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => {
      this._keys[e.code] = false;
    });

    const canvas = document.getElementById('game-canvas');
    canvas.addEventListener('mousedown', () => {
      this._isDragging = true;
    });
    window.addEventListener('mouseup', () => {
      this._isDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === canvas || this._isDragging) {
        this.camYaw -= e.movementX * 0.0045;
        this.camPitch = THREE.MathUtils.clamp(this.camPitch + e.movementY * 0.0035, 0.08, 1.15);
      }
    });
    canvas.addEventListener('wheel', (e) => {
      this.camDistance = THREE.MathUtils.clamp(this.camDistance + e.deltaY * 0.01, 5, 28);
    }, { passive: true });
  }

  toggleVehicle() {
    this.inVehicle = !this.inVehicle;
    this.charGroup.visible = !this.inVehicle && !this.droneMode;
    this.cartGroup.visible = this.inVehicle && !this.droneMode;
    this.headSpot.intensity = this.inVehicle ? this.atmosphere.nightFactor * 24 : 0;
    this.speed = 0;
    return this.inVehicle;
  }

  toggleDroneMode() {
    this.droneMode = !this.droneMode;
    this.charGroup.visible = !this.inVehicle && !this.droneMode;
    this.cartGroup.visible = this.inVehicle && !this.droneMode;
    return this.droneMode;
  }

  toggleCameraView() {
    this.firstPerson = !this.firstPerson;
    return this.firstPerson;
  }

  teleportTo(x, z, yaw = Math.PI) {
    this.position.set(x, 0, z);
    this.yaw = yaw;
    this.camYaw = yaw;
    this.speed = 0;
  }

  update(dt) {
    if (this.droneMode) {
      this.droneAngle += dt * 0.14;
      const r = 145;
      this.camera.position.set(
        Math.cos(this.droneAngle) * r,
        62 + Math.sin(this.droneAngle * 2) * 12,
        Math.sin(this.droneAngle) * r
      );
      this.camera.lookAt(0, 8, 0);
      return;
    }

    const f = (this._keys['KeyW'] || this._keys['ArrowUp']) ? 1 : 0;
    const b = (this._keys['KeyS'] || this._keys['ArrowDown']) ? 1 : 0;
    const l = (this._keys['KeyA'] || this._keys['ArrowLeft']) ? 1 : 0;
    const r = (this._keys['KeyD'] || this._keys['ArrowRight']) ? 1 : 0;
    const boost = this._keys['ShiftLeft'] || this._keys['ShiftRight'];
    const space = this._keys['Space'];

    if (this.inVehicle) {
      this._updateVehicle(dt, f - b, l - r, boost, space);
    } else {
      this._updateCharacter(dt, f - b, r - l, boost, space);
    }

    // Clamp to campus outer bounds
    this.position.x = THREE.MathUtils.clamp(this.position.x, -340, 340);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -280, 280);

    // Resolve building & wall collisions
    this.collision.resolveCircle(this.position, this.inVehicle ? 1.55 : 0.65);

    this.charGroup.position.copy(this.position);
    this.charGroup.rotation.y = this.yaw;
    this.cartGroup.position.copy(this.position);
    this.cartGroup.rotation.y = this.yaw;

    this._updateCamera(dt);
  }

  _updateCharacter(dt, moveZ, moveX, sprint, jump) {
    const maxSpeed = sprint ? 14 : 7.5;
    if (moveZ !== 0 || moveX !== 0) {
      const inputAngle = Math.atan2(moveX, -moveZ);
      const targetYaw = this.camYaw + inputAngle;
      // Smooth yaw interpolation
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 12);

      this.speed = THREE.MathUtils.lerp(this.speed, maxSpeed, dt * 8);
      this.position.x += Math.sin(this.yaw) * this.speed * dt;
      this.position.z += Math.cos(this.yaw) * this.speed * dt;

      this._walkCycle += dt * this.speed * 1.4;
      const swing = Math.sin(this._walkCycle) * 0.55;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.8;
      this.rightArm.rotation.x = swing * 0.8;
    } else {
      this.speed = THREE.MathUtils.lerp(this.speed, 0, dt * 10);
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.leftArm.rotation.x *= 0.85;
      this.rightArm.rotation.x *= 0.85;
    }

    if (jump && this.grounded) {
      this.yVel = 7.5;
      this.grounded = false;
    }
    if (!this.grounded) {
      this.yVel -= 20 * dt;
      this.position.y += this.yVel * dt;
      if (this.position.y <= 0) {
        this.position.y = 0;
        this.yVel = 0;
        this.grounded = true;
      }
    }
  }

  _updateVehicle(dt, throttle, steer, boost, brake) {
    const maxFwd = boost ? 32 : 21;
    const accel = boost ? 24 : 15;

    if (brake) {
      this.speed = THREE.MathUtils.lerp(this.speed, 0, dt * 6);
      this.brakeMat.emissiveIntensity = 2.5;
    } else {
      this.brakeMat.emissiveIntensity = 0.2;
      if (throttle > 0) {
        this.speed = Math.min(maxFwd, this.speed + accel * dt);
      } else if (throttle < 0) {
        this.speed = Math.max(-10, this.speed - accel * dt);
      } else {
        this.speed = THREE.MathUtils.lerp(this.speed, 0, dt * 2.2);
      }
    }

    if (Math.abs(this.speed) > 0.3 && steer !== 0) {
      const dir = this.speed >= 0 ? 1 : -1;
      this.yaw += steer * 2.1 * dir * dt;
    }

    this.position.x += Math.sin(this.yaw) * this.speed * dt;
    this.position.z += Math.cos(this.yaw) * this.speed * dt;

    for (const w of this.wheels) {
      w.rotation.x += this.speed * dt * 2.2;
    }
  }

  _updateCamera(dt) {
    if (this.firstPerson) {
      const eyeY = this.inVehicle ? 1.55 : 1.75;
      this.camera.position.set(this.position.x, this.position.y + eyeY, this.position.z);
      const lookX = this.position.x + Math.sin(this.camYaw) * Math.cos(this.camPitch - 0.3) * 10;
      const lookY = this.position.y + eyeY - Math.sin(this.camPitch - 0.3) * 10;
      const lookZ = this.position.z + Math.cos(this.camYaw) * Math.cos(this.camPitch - 0.3) * 10;
      this.camera.lookAt(lookX, lookY, lookZ);
      return;
    }

    const dist = this.inVehicle ? this.camDistance + 2.5 : this.camDistance;
    const targetPos = new THREE.Vector3(
      this.position.x - Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist,
      this.position.y + 2.2 + Math.sin(this.camPitch) * dist,
      this.position.z - Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist
    );
    this.camera.position.lerp(targetPos, Math.min(1, dt * 10));
    this.camera.lookAt(this.position.x, this.position.y + 1.8, this.position.z);
  }
}
