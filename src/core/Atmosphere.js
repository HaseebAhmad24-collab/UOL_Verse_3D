import * as THREE from 'three';

export class Atmosphere {
  constructor(scene) {
    this.scene = scene;
    this.timeOfDay = 11.5; // 0 - 24
    this.weather = 'clear'; // 'clear' | 'smog' | 'rain'
    this.nightFactor = 0;

    this._nightListeners = [];
    this._setupLights();
    this._setupSkyDome();
    this._setupFog();
    this._setupRain();
    this.setTimeOfDay(this.timeOfDay);
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 2.0);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 360;
    const d = 110;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  _setupSkyDome() {
    const skyGeo = new THREE.SphereGeometry(950, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x2563eb) },
        horizonColor: { value: new THREE.Color(0xbfdbfe) },
        sunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3) },
        sunColor: { value: new THREE.Color(0xfff7ed) },
        nightMix: { value: 0.0 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 sunDir;
        uniform vec3 sunColor;
        uniform float nightMix;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(horizonColor, topColor, pow(h, 0.55));
          float sunDot = max(dot(dir, normalize(sunDir)), 0.0);
          col += sunColor * pow(sunDot, 48.0) * (1.0 - nightMix * 0.85) * 0.7;
          col += sunColor * smoothstep(0.9985, 0.9996, sunDot) * (1.0 - nightMix);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, this.skyMat);
    this.scene.add(this.skyMesh);

    // Stars for night mode
    const starCount = 450;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 0.85 + 0.15);
      const r = 880;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 2.2,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.stars = new THREE.Points(starGeo, this.starMat);
    this.scene.add(this.stars);
  }

  _setupFog() {
    this.fog = new THREE.FogExp2(0xcbd5e1, 0.0012);
    this.scene.fog = this.fog;
  }

  _setupRain() {
    this.rainCount = 1200;
    const pos = new Float32Array(this.rainCount * 3);
    for (let i = 0; i < this.rainCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 90;
      pos[i * 3 + 1] = Math.random() * 40;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.rainMat = new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.35,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.rainPoints = new THREE.Points(geo, this.rainMat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);
  }

  onNightChange(cb) {
    this._nightListeners.push(cb);
  }

  setPreset(preset) {
    if (preset === 'day') this.setTimeOfDay(11.5);
    else if (preset === 'sunset') this.setTimeOfDay(17.7);
    else if (preset === 'night') this.setTimeOfDay(21.5);
  }

  setTimeOfDay(hours) {
    this.timeOfDay = hours;
    const angle = ((hours - 6) / 24) * Math.PI * 2;
    const elev = Math.sin(angle);
    const sunDir = new THREE.Vector3(Math.cos(angle) * 0.8, Math.max(elev, -0.35), 0.45).normalize();

    this.skyMat.uniforms.sunDir.value.copy(sunDir);
    this._sunOffset = sunDir.clone().multiplyScalar(140);

    // Night factor: 0 during day, 1 at night
    const nf = THREE.MathUtils.clamp(1 - (elev + 0.12) / 0.35, 0, 1);
    this.nightFactor = nf;
    this.skyMat.uniforms.nightMix.value = nf;
    this.starMat.opacity = nf * 0.85;

    // Sunset warmth around elev in [0, 0.28]
    const sunsetFactor = THREE.MathUtils.clamp(1 - Math.abs(elev - 0.1) / 0.22, 0, 1);

    const dayTop = new THREE.Color(0x1d4ed8);
    const dayHor = new THREE.Color(0xbae6fd);
    const setTop = new THREE.Color(0x4c1d95);
    const setHor = new THREE.Color(0xf97316);
    const nightTop = new THREE.Color(0x030712);
    const nightHor = new THREE.Color(0x0f172a);

    const topCol = dayTop.clone().lerp(setTop, sunsetFactor).lerp(nightTop, nf);
    const horCol = dayHor.clone().lerp(setHor, sunsetFactor).lerp(nightHor, nf);

    this.skyMat.uniforms.topColor.value.copy(topCol);
    this.skyMat.uniforms.horizonColor.value.copy(horCol);

    this.sunLight.intensity = THREE.MathUtils.lerp(2.1, 0.22, nf);
    this.sunLight.color.copy(new THREE.Color(0xfffbeb).lerp(new THREE.Color(0xfb923c), sunsetFactor).lerp(new THREE.Color(0x93c5fd), nf));
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.9, 0.28, nf);

    this._updateFog();
    for (const cb of this._nightListeners) cb(nf);
  }

  setWeather(weather) {
    this.weather = weather;
    this.rainPoints.visible = weather === 'rain';
    this._updateFog();
  }

  _updateFog() {
    const baseColor = this.skyMat.uniforms.horizonColor.value.clone();
    if (this.weather === 'smog') {
      this.fog.density = 0.0052;
      this.fog.color.copy(baseColor.lerp(new THREE.Color(0xd6d3d1), 0.45 * (1 - this.nightFactor * 0.7)));
    } else if (this.weather === 'rain') {
      this.fog.density = 0.004;
      this.fog.color.copy(baseColor.lerp(new THREE.Color(0x475569), 0.5));
    } else {
      this.fog.density = 0.0011;
      this.fog.color.copy(baseColor);
    }
  }

  update(dt, focusPos) {
    if (focusPos && this._sunOffset) {
      this.sunLight.position.copy(focusPos).add(this._sunOffset);
      this.sunLight.target.position.copy(focusPos);
      this.skyMesh.position.copy(focusPos);
      this.stars.position.copy(focusPos);
    }

    if (this.weather === 'rain' && focusPos) {
      this.rainPoints.position.set(focusPos.x, 0, focusPos.z);
      const posAttr = this.rainPoints.geometry.getAttribute('position');
      for (let i = 0; i < this.rainCount; i++) {
        let y = posAttr.getY(i) - dt * 28;
        if (y < 0) y = 40;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  }
}
