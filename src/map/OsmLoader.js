import { latLonToLocal } from './GeoProjection.js';
import { getCampusLandmarkBuildings, getCampusGreensAndParkings } from '../data/uolFallback.js';
import realOsmSnapshot from '../data/uol-osm-real.json';

function inferStyle(tags = {}) {
  const name = (tags.name || '').toLowerCase();
  if (name.includes('mosque')) return { category: 'mosque', style: 'sandstone', height: 14, roofStyle: 'mosque' };
  if (name.includes('cs')) return { category: 'academic', style: 'uolBrick', height: 18, roofStyle: 'parapet' };
  if (name.includes('soca')) return { category: 'academic', style: 'granite', height: 15, roofStyle: 'skylight' };
  if (name.includes('hut') || tags.building === 'shed') return { category: 'cafe', style: 'uolBrick', height: 4.5, roofStyle: 'pitched' };
  if (name.includes('hospital') || name.includes('medical')) return { category: 'hospital', style: 'concrete', height: 22, roofStyle: 'parapet' };
  if (name.includes('library')) return { category: 'library', style: 'granite', height: 15, roofStyle: 'skylight' };
  const levels = parseInt(tags['building:levels'] || '0', 10);
  const h = parseFloat(tags.height || '0') || (levels > 0 ? levels * 4 : 13);
  return {
    category: 'academic',
    style: 'uolBrick',
    height: Math.min(Math.max(h, 5), 26),
    roofStyle: 'parapet',
  };
}

function parseOsmData(data) {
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
      const nearCampus = pts.some((p) => Math.abs(p.x) < 420 && Math.abs(p.z) < 360);
      if (!nearCampus) continue;

      const isMain = ['primary', 'secondary', 'tertiary'].includes(tags.highway);
      const width = tags.highway === 'steps' ? 3.5 : isMain ? 10 : 6.5;
      roads.push({
        id: `osm-r-${el.id}`,
        name: tags.name || 'Campus Road',
        width,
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
  onProgress?.(45, 'Loading real UOL OpenStreetMap geometry...');
  const parsed = parseOsmData(realOsmSnapshot);
  const landmarks = getCampusLandmarkBuildings();
  const { greens, parkings } = getCampusGreensAndParkings();

  onProgress?.(85, 'Aligning UOL buildings & road network...');
  return {
    source: `Real UOL OSM (${parsed.roads.length} roads, ${parsed.buildings.length} OSM + ${landmarks.length} campus blocks)`,
    buildings: [...parsed.buildings, ...landmarks],
    roads: parsed.roads,
    greens: [...greens, ...parsed.greens],
    parkings: [...parkings, ...parsed.parkings],
  };
}
