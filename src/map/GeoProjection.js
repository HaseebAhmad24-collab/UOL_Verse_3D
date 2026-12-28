export const CAMPUS_ORIGIN = {
  lat: 31.3895,
  lon: 74.2414,
};

const METERS_PER_LAT = 110574;
const METERS_PER_LON = 111320 * Math.cos((CAMPUS_ORIGIN.lat * Math.PI) / 180);

export function latLonToLocal(lat, lon) {
  return {
    x: (lon - CAMPUS_ORIGIN.lon) * METERS_PER_LON,
    z: -(lat - CAMPUS_ORIGIN.lat) * METERS_PER_LAT,
  };
}

export function localToLatLon(x, z) {
  return {
    lat: CAMPUS_ORIGIN.lat - z / METERS_PER_LAT,
    lon: CAMPUS_ORIGIN.lon + x / METERS_PER_LON,
  };
}
