import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Authentic UOL Red-Brick + White Concrete Columns + Green-Tinted Windows
export function createFacadeTexture(style = 'uolBrick', isEmissive = false) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  if (!isEmissive) {
    const baseColors = {
      uolBrick: '#9e4733',
      brick: '#a34835',
      sandstone: '#d8c3a5',
      concrete: '#cbd5e1',
      granite: '#1e242b',
      yellowWing: '#facc15',
      glass: '#1e3a4c',
    };
    ctx.fillStyle = baseColors[style] || '#9e4733';
    ctx.fillRect(0, 0, 256, 256);

    // Brick courses
    if (style === 'uolBrick' || style === 'brick') {
      ctx.strokeStyle = 'rgba(55, 18, 10, 0.35)';
      ctx.lineWidth = 1;
      for (let y = 0; y < 256; y += 8) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      // Signature white concrete vertical columns & horizontal floor bands
      ctx.fillStyle = '#edeae4';
      for (let x = 0; x < 256; x += 64) {
        ctx.fillRect(x, 0, 8, 256);
      }
      for (let y = 0; y < 256; y += 64) {
        ctx.fillRect(0, y, 256, 7);
      }
    } else if (style === 'yellowWing') {
      ctx.fillStyle = '#f8fafc';
      for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 10, 256);
      for (let y = 0; y < 256; y += 64) ctx.fillRect(0, y, 256, 8);
    } else if (style === 'granite') {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      for (let i = 0; i < 300; i++) {
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
      }
    }
  } else {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 256, 256);
  }

  // Windows grid (4 rows x 4 cols)
  const cols = 4;
  const rows = 4;
  const padX = 14;
  const padY = 14;
  const winW = (256 - padX * (cols + 1)) / cols;
  const winH = (256 - padY * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = padX + col * (winW + padX);
      const y = padY + r * (winH + padY);
      if (isEmissive) {
        const lit = Math.random() > 0.28;
        ctx.fillStyle = lit ? (Math.random() > 0.35 ? '#fde68a' : '#fef3c7') : '#05080f';
        ctx.fillRect(x, y, winW, winH);
      } else {
        const grad = ctx.createLinearGradient(x, y, x, y + winH);
        if (style === 'glass' || style === 'granite') {
          grad.addColorStop(0, '#38bdf8');
          grad.addColorStop(1, '#0f172a');
        } else {
          // UOL signature green-tinted reflective glass
          grad.addColorStop(0, '#2c6e63');
          grad.addColorStop(1, '#102a27');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, winW, winH);

        ctx.strokeStyle = style === 'glass' ? '#94a3b8' : '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, winW, winH);
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = isEmissive ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  return tex;
}

// Concentric Red-Brick & Grey Interlocking Paver Pattern (from UOL refs 01, 09, 10)
export function createCircularPaverTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  const rings = [
    { r: 120, color: '#9ca3af' },
    { r: 102, color: '#a84b38' },
    { r: 84, color: '#cbd5e1' },
    { r: 64, color: '#b4533c' },
    { r: 44, color: '#9ca3af' },
    { r: 24, color: '#a84b38' },
  ];
  for (const ring of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
  }

  // Subtle paver grid lines
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 16) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Two-Tone Striped Sports Turf (from UOL ref 02)
export function createStripedTurfTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#16a34a' : '#15803d';
    ctx.fillRect(i * 32, 0, 32, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Green Square UOL Crest Logo (from UOL ref 03)
export function createUolCrestSignTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 236, 236);

  // Stylized Minar circle
  ctx.beginPath();
  ctx.arc(128, 76, 34, 0, Math.PI * 2);
  ctx.strokeStyle = '#dcfce7';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#dcfce7';
  ctx.fillRect(124, 50, 8, 48);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.fillText('THE', 128, 138);
  ctx.font = 'bold 23px Inter, sans-serif';
  ctx.fillText('UNIVERSITY OF', 128, 168);
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText('LAHORE', 128, 206);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Gate No. 2 White Banner with Green Minar Crest & Typography (from UOL ref 13)
export function createGate2BannerTexture() {
  const c = makeCanvas(1024, 192);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1024, 192);

  // Subtle top/bottom trim
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 1024, 8);
  ctx.fillRect(0, 184, 1024, 8);

  // Circular Minar-e-Pakistan crest on left
  ctx.beginPath();
  ctx.arc(145, 96, 62, 0, Math.PI * 2);
  ctx.strokeStyle = '#047857';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#047857';
  ctx.fillRect(140, 48, 10, 78);
  ctx.beginPath();
  ctx.arc(145, 118, 24, 0, Math.PI, true);
  ctx.stroke();

  // Bold Emerald Green Typography
  ctx.fillStyle = '#047857';
  ctx.textAlign = 'left';
  ctx.font = 'bold 28px Inter, Segoe UI, sans-serif';
  ctx.fillText('THE', 240, 52);
  ctx.font = 'bold 42px Inter, Segoe UI, sans-serif';
  ctx.fillText('UNIVERSITY OF', 240, 100);
  ctx.font = 'bold 64px Inter, Segoe UI, sans-serif';
  ctx.fillText('LAHORE', 240, 162);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Geometric Rock Climbing Wall Texture (from UOL ref 17)
export function createClimbingWallTexture() {
  const c = makeCanvas(256, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 512);

  const tris = [
    { pts: [[0, 0], [80, 90], [0, 180]], col: '#ea580c' },
    { pts: [[0, 180], [80, 90], [80, 270]], col: '#fef3c7' },
    { pts: [[0, 180], [80, 270], [0, 380]], col: '#c2410c' },
    { pts: [[0, 380], [80, 270], [80, 512]], col: '#fde68a' },
    { pts: [[256, 0], [176, 110], [256, 220]], col: '#ea580c' },
    { pts: [[256, 220], [176, 110], [176, 320]], col: '#fef3c7' },
    { pts: [[256, 220], [176, 320], [256, 440]], col: '#c2410c' },
    { pts: [[256, 440], [176, 320], [176, 512]], col: '#fde68a' },
  ];
  for (const t of tris) {
    ctx.beginPath();
    ctx.moveTo(t.pts[0][0], t.pts[0][1]);
    ctx.lineTo(t.pts[1][0], t.pts[1][1]);
    ctx.lineTo(t.pts[2][0], t.pts[2][1]);
    ctx.closePath();
    ctx.fillStyle = t.col;
    ctx.fill();
  }

  // Climbing holds
  const holdColors = ['#dc2626', '#2563eb', '#eab308', '#16a34a'];
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = holdColors[i % holdColors.length];
    ctx.beginPath();
    ctx.arc(30 + Math.random() * 196, 20 + Math.random() * 470, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// UOL White & Green Campus Bus Livery (from UOL ref 14)
export function createUolBusTexture() {
  const c = makeCanvas(512, 192);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 192);

  // Lime-green lower stripe
  ctx.fillStyle = '#84cc16';
  ctx.fillRect(0, 146, 512, 46);

  // Tinted windows row
  ctx.fillStyle = '#1e293b';
  for (let x = 24; x < 480; x += 68) {
    ctx.fillRect(x, 22, 54, 58);
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE UNIVERSITY OF LAHORE', 256, 122);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createClockFaceTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(64, 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(94, 64); ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createYellowBlackCurbTexture() {
  const c = makeCanvas(128, 32);
  const ctx = c.getContext('2d');
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#1e293b';
    ctx.fillRect(i * 32, 0, 32, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGrassTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d6a3e';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(74, 222, 128, 0.14)' : 'rgba(20, 83, 45, 0.18)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAsphaltTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#262b33';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 700; i++) {
    const v = 30 + Math.floor(Math.random() * 25);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignboardTexture(text, bgColor = '#064e3b', accent = '#10b981') {
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px Inter, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 66, 460);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
