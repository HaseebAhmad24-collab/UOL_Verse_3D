import { latLonToLocal } from './GeoProjection.js';
import { getFallbackCampusData } from '../data/uolFallback.js';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const BBOX = '31.3855,74.2365,31.3935,74.2465';

function inferStyle(tags = {}) {
  const name = (tags.name || '').toLowerCase();
  if (name.includes('hospital') || name.includes('medical')) return { category: 'hospital', style: 'concrete', height: 22, roofStyle: 'parapet' };
  if (name.includes('library')) return { category: 'library', style: 'glass', height: 15, roofStyle: 'skylight' };
  if (name.includes('cafe') || name.includes('food')) return { category: 'cafe', style: 'brick', height: 8.5, roofStyle: 'pitched' };
  if (name.includes('auditorium') || name.includes('hall')) return { category: 'auditorium', style: 'sandstone', height: 14, roofStyle: 'pitched' };
  if (name.includes('admin')) return { category: 'admin', style: 'sandstone', height: 18, roofStyle: 'dome' };
  const levels = parseInt(tags['building:levels'] || '0', 10);
  const h = parseFloat(tags.height || '0') || (levels > 0 ? levels * 4 : 12 + Math.random() * 8);
  const styles = ['sandstone', 'brick', 'concrete', 'glass'];
  return {
    category: 'academic',
    style: styles[Math.floor(Math.random() * styles.length)],
    height: Math.min(Math.max(h, 7), 28),
    roofStyle: 'parapet',
  };
}

function parseOverpassResponse(data) {
  const nodes = new Map();
  for (const el of data.elements || []) {
    if (el.type === 'node') {
      nodes.set(el.id, latLonToLocal(el.lat, el.lon));
    }
  }

  const buildings = [];
  const roads = [];
  const greens = [];
  const parkings = [];

  for (const el of data.elements || []) {
    if (el.type !== 'way' || !el.nodes || el.nodes.length < 2) continue;
    const pts = el.nodes.map((id) => nodes.get(id)).filter(Boolean);
    if (pts.length < 2) continue;
    const tags = el.tags || {};

    if (tags.building && pts.length >= 3) {
      const meta = inferStyle(tags);
      buildings.push({
        id: `osm-b-${el.id}`,
        name: tags.name || 'Campus Building',
        signText: tags.name ? tags.name.toUpperCase() : null,
        ...meta,
        polygon: pts.slice(0, -1),
      });
    } else if (tags.highway) {
      const isMain = ['primary', 'secondary', 'tertiary', 'unclassified'].includes(tags.highway);
      roads.push({
        id: `osm-r-${el.id}`,
        name: tags.name || 'Campus Road',
        width: isMain ? 10 : 6.5,
        isMain,
        points: pts,
      });
    } else if (tags.amenity === 'parking' && pts.length >= 3) {
      parkings.push({
        id: `osm-p-${el.id}`,
        name: tags.name || 'Parking',
        polygon: pts.slice(0, -1),
      });
    } else if ((tags.leisure === 'pitch' || tags.leisure === 'park' || tags.landuse === 'grass') && pts.length >= 3) {
      greens.push({
        id: `osm-g-${el.id}`,
        name: tags.name || 'Campus Lawn',
        kind: tags.leisure === 'pitch' ? 'pitch' : 'lawn',
        polygon: pts.slice(0, -1),
      });
    }
  }

  return { buildings, roads, greens, parkings };
}

export async function loadCampusMapData(onProgress) {
  const fallback = getFallbackCampusData();
  onProgress?.(25, 'Connecting to OpenStreetMap (UOL Defence Road)...');

  try {
    const query = `[out:json][timeout:6];(way["building"](${BBOX});way["highway"](${BBOX});way["amenity"="parking"](${BBOX});way["leisure"](${BBOX});way["landuse"="grass"](${BBOX}););(._;>;);out body;`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(OVERPASS_URL, {
      method: 'POST',
      body: `data=${encodeURIComponent(query)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    onProgress?.(60, 'Parsing real-world OSM geometry...');
    const json = await res.json();
    const parsed = parseOverpassResponse(json);

    // If OSM has solid coverage, merge iconic UOL landmarks/signboards; otherwise use rich fallback
    if (parsed.buildings.length >= 6 && parsed.roads.length >= 4) {
      onProgress?.(85, 'Enhancing UOL landmarks & textures...');
      return {
        source: `Live OpenStreetMap (${parsed.buildings.length} buildings, ${parsed.roads.length} roads)`,
        buildings: [...fallback.buildings, ...parsed.buildings.slice(0, 18)],
        roads: [...fallback.roads, ...parsed.roads.slice(0, 20)],
        greens: parsed.greens.length ? [...fallback.greens, ...parsed.greens] : fallback.greens,
        parkings: parsed.parkings.length ? [...fallback.parkings, ...parsed.parkings] : fallback.parkings,
      };
    }
  } catch {
    // Graceful offline / timeout fallback
  }

  onProgress?.(85, 'Loaded bundled UOL Main Campus layout...');
  return fallback;
}
