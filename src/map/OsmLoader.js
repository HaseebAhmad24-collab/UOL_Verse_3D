import { getMasterplanData } from '../data/uolFallback.js';

export async function loadCampusMapData(onProgress) {
  onProgress?.(45, 'Loading Official UOL Main Campus Masterplan...');
  const data = getMasterplanData();
  onProgress?.(85, 'Preparing 3D buildings, Mosque, Sports Turf & Park...');
  return data;
}
