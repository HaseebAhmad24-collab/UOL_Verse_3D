// UOL Main Campus (Defence Road, Lahore) — Aligned to real OpenStreetMap roads & buildings
// Origin: 31.3915, 74.2414 (UOL Mosque / Central Campus)

export const UOL_TELEPORT_SPOTS = [
  { id: 'main-gate', name: 'Main Gate (South Entrance)', x: -6, z: 196, yaw: Math.PI },
  { id: 'mosque', name: 'UOL Mosque', x: 0, z: 32, yaw: Math.PI },
  { id: 'cs-dept', name: 'CS Department', x: 88, z: -26, yaw: Math.PI },
  { id: 'soca', name: 'SOCA (Creative Arts)', x: 156, z: -30, yaw: Math.PI },
  { id: 'admin', name: 'Admin Block', x: -16, z: 112, yaw: Math.PI },
  { id: 'engineering', name: 'Engineering Wing', x: -150, z: -15, yaw: Math.PI * 0.5 },
  { id: 'library', name: 'Central Library', x: 96, z: 32, yaw: -Math.PI * 0.5 },
  { id: 'cafeteria', name: 'Cafeteria / Food Court', x: 108, z: 122, yaw: -Math.PI * 0.5 },
  { id: 'cricket', name: 'Cricket Ground', x: 185, z: 25, yaw: -Math.PI * 0.5 },
  { id: 'hospital', name: 'UOL Teaching Hospital', x: -195, z: 85, yaw: Math.PI * 0.5 },
  { id: 'parking', name: 'Student Parking', x: 55, z: 150, yaw: Math.PI },
];

function rectPoly(cx, cz, w, d) {
  const hw = w / 2;
  const hd = d / 2;
  return [
    { x: cx - hw, z: cz - hd },
    { x: cx + hw, z: cz - hd },
    { x: cx + hw, z: cz + hd },
    { x: cx - hw, z: cz + hd },
  ];
}

// Supplemental UOL campus blocks placed strictly inside real OSM road blocks
export function getCampusLandmarkBuildings() {
  return [
    {
      id: 'uol-admin',
      name: 'Admin Block',
      signText: 'ADMINISTRATION BLOCK · UOL',
      category: 'admin',
      height: 18,
      roofStyle: 'curvedUol',
      style: 'uolBrick',
      polygon: rectPoly(-18, 86, 46, 24),
    },
    {
      id: 'uol-eng-block',
      name: 'Engineering Block',
      signText: 'FACULTY OF ENGINEERING & TECHNOLOGY',
      category: 'academic',
      height: 20,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-164, -18, 38, 54),
    },
    {
      id: 'uol-library',
      name: 'Central Library',
      signText: 'UOL CENTRAL LIBRARY',
      category: 'library',
      height: 15,
      roofStyle: 'skylight',
      style: 'granite',
      polygon: rectPoly(96, 32, 34, 30),
    },
    {
      id: 'uol-cafeteria',
      name: 'Cafeteria / Food Court',
      signText: 'CENTRAL CAFETERIA · FOOD COURT',
      category: 'cafe',
      height: 8.5,
      roofStyle: 'pitched',
      style: 'yellowWing',
      polygon: rectPoly(114, 122, 34, 22),
    },
    {
      id: 'uol-auditorium',
      name: 'UOL Auditorium',
      signText: 'MAIN AUDITORIUM & CONVENTION HALL',
      category: 'auditorium',
      height: 14,
      roofStyle: 'pitched',
      style: 'sandstone',
      polygon: rectPoly(-56, -158, 42, 26),
    },
    {
      id: 'uol-hospital',
      name: 'UOL Teaching Hospital',
      signText: 'UNIVERSITY OF LAHORE TEACHING HOSPITAL',
      category: 'hospital',
      height: 24,
      roofStyle: 'parapet',
      style: 'concrete',
      polygon: rectPoly(-205, 85, 44, 60),
    },
  ];
}

export function getCampusGreensAndParkings() {
  return {
    greens: [
      {
        id: 'central-lawn',
        name: 'Mosque & Central Lawn',
        kind: 'lawn',
        polygon: rectPoly(-18, 38, 54, 42),
      },
      {
        id: 'cricket-ground',
        name: 'UOL Cricket Ground',
        kind: 'pitch',
        polygon: rectPoly(185, 25, 86, 100),
      },
    ],
    parkings: [
      {
        id: 'student-parking',
        name: 'Student Parking',
        polygon: rectPoly(55, 142, 44, 28),
      },
      {
        id: 'west-parking',
        name: 'Visitor Parking',
        polygon: rectPoly(-80, 148, 36, 26),
      },
    ],
  };
}
