export class CollisionWorld {
  constructor() {
    this.boxes = []; // { minX, maxX, minZ, maxZ, name }
  }

  addBox(minX, maxX, minZ, maxZ, name = '') {
    this.boxes.push({ minX, maxX, minZ, maxZ, name });
  }

  addPolygonBounds(polygon, name = '') {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of polygon) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    this.addBox(minX, maxX, minZ, maxZ, name);
  }

  resolveCircle(pos, radius) {
    let hit = false;
    for (const b of this.boxes) {
      const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        hit = true;
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          // Inside box fallback: push out along nearest edge
          const left = Math.abs(pos.x - b.minX);
          const right = Math.abs(b.maxX - pos.x);
          const top = Math.abs(pos.z - b.minZ);
          const bottom = Math.abs(b.maxZ - pos.z);
          const m = Math.min(left, right, top, bottom);
          if (m === left) pos.x = b.minX - radius;
          else if (m === right) pos.x = b.maxX + radius;
          else if (m === top) pos.z = b.minZ - radius;
          else pos.z = b.maxZ + radius;
        }
      }
    }
    return hit;
  }
}
