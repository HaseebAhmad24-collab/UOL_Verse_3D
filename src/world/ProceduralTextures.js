import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createFacadeTexture(style = 'sandstone', isEmissive = false) {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');

  if (!isEmissive) {
    const baseColors = {
      sandstone: '#d6c3a5',
      brick: '#a8523d',
      concrete: '#cbd5e1',
      glass: '#334155',
    };
    ctx.fillStyle = baseColors[style] || '#d6c3a5';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle material grain / courses
    if (style === 'brick') {
      ctx.strokeStyle = 'rgba(60, 20, 12, 0.25)';
      ctx.lineWidth = 1;
      for (let y = 0; y < 256; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
    } else if (style === 'concrete' || style === 'sandstone') {
      ctx.fillStyle = 'rgba(0,0,0,0.03)';
      for (let i = 0; i < 400; i++) {
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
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
        const lit = Math.random() > 0.25;
        ctx.fillStyle = lit ? (Math.random() > 0.3 ? '#fde68a' : '#fef3c7') : '#090d14';
        ctx.fillRect(x, y, winW, winH);
      } else {
        const grad = ctx.createLinearGradient(x, y, x, y + winH);
        if (style === 'glass') {
          grad.addColorStop(0, '#38bdf8');
          grad.addColorStop(1, '#0f172a');
        } else {
          grad.addColorStop(0, '#1e293b');
          grad.addColorStop(1, '#0f172a');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, winW, winH);

        // Window frame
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
