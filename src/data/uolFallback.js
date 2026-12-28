// Authentic UOL Main Campus (Defence Road, Lahore) fallback layout in local meters
// Used automatically if Overpass API is offline or returns sparse tags,
// and merged for iconic UOL landmarks, signboards, and teleport spots.

export const UOL_TELEPORT_SPOTS = [
  { id: 'main-gate', name: 'Main Gate (Defence Rd)', x: 0, z: 168, yaw: Math.PI },
  { id: 'admin', name: 'Admin Block', x: 0, z: 58, yaw: Math.PI },
  { id: 'cs-eng', name: 'Engineering & CS Block', x: -72, z: -12, yaw: Math.PI * 0.5 },
  { id: 'library', name: 'Central Library', x: 56, z: -16, yaw: -Math.PI * 0.5 },
  { id: 'cafeteria', name: 'Cafeteria / Food Court', x: 74, z: 52, yaw: -Math.PI * 0.6 },
  { id: 'auditorium', name: 'UOL Auditorium', x: -64, z: -96, yaw: 0 },
  { id: 'cricket', name: 'Cricket Ground', x: 118, z: -98, yaw: -Math.PI * 0.5 },
  { id: 'hospital', name: 'UOL Teaching Hospital', x: -135, z: 42, yaw: Math.PI * 0.5 },
  { id: 'parking', name: 'Student Parking', x: 96, z: 132, yaw: Math.PI },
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

export function getFallbackCampusData() {
  const buildings = [
    {
      id: 'uol-admin',
      name: 'Admin Block',
      signText: 'ADMINISTRATION BLOCK · UOL',
      category: 'admin',
      height: 18,
      roofStyle: 'dome',
      style: 'sandstone',
      polygon: rectPoly(0, 34, 48, 22),
    },
    {
      id: 'uol-eng-cs',
      name: 'Engineering & CS Block',
      signText: 'DEPARTMENT OF CS & ENGINEERING',
      category: 'academic',
      height: 20,
      roofStyle: 'parapet',
      style: 'brick',
      polygon: rectPoly(-88, -14, 38, 52),
    },
    {
      id: 'uol-eng-wing2',
      name: 'Software & AI Wing',
      signText: 'SCHOOL OF SYSTEMS & TECHNOLOGY',
      category: 'academic',
      height: 16,
      roofStyle: 'parapet',
      style: 'concrete',
      polygon: rectPoly(-86, -68, 34, 28),
    },
    {
      id: 'uol-library',
      name: 'Central Library',
      signText: 'UOL CENTRAL LIBRARY',
      category: 'library',
      height: 15,
      roofStyle: 'skylight',
      style: 'glass',
      polygon: rectPoly(68, -20, 34, 30),
    },
    {
      id: 'uol-cafeteria',
      name: 'Cafeteria / Food Court',
      signText: 'CENTRAL CAFETERIA · FOOD COURT',
      category: 'cafe',
      height: 8.5,
      roofStyle: 'pitched',
      style: 'brick',
      polygon: rectPoly(82, 46, 32, 22),
    },
    {
      id: 'uol-auditorium',
      name: 'UOL Auditorium',
      signText: 'MAIN AUDITORIUM & CONVENTION HALL',
      category: 'auditorium',
      height: 14,
      roofStyle: 'pitched',
      style: 'sandstone',
      polygon: rectPoly(-52, -124, 46, 30),
    },
    {
      id: 'uol-hospital',
      name: 'UOL Teaching Hospital',
      signText: 'UNIVERSITY OF LAHORE TEACHING HOSPITAL',
      category: 'hospital',
      height: 24,
      roofStyle: 'parapet',
      style: 'concrete',
      polygon: rectPoly(-155, 48, 44, 62),
    },
    {
      id: 'uol-pharmacy',
      name: 'Pharmacy & Allied Health',
      signText: 'FACULTY OF ALLIED HEALTH SCIENCES',
      category: 'academic',
      height: 15,
      roofStyle: 'parapet',
      style: 'sandstone',
      polygon: rectPoly(-152, -26, 34, 38),
    },
    {
      id: 'uol-business',
      name: 'Lahore Business School',
      signText: 'LAHORE BUSINESS SCHOOL (LBS)',
      category: 'academic',
      height: 16,
      roofStyle: 'glass',
      style: 'glass',
      polygon: rectPoly(18, -118, 40, 26),
    },
  ];

  const roads = [
    // Defence Road (front main road)
    {
      id: 'defence-road',
      name: 'Defence Road',
      width: 14,
      isMain: true,
      points: [
        { x: -240, z: 192 },
        { x: 240, z: 192 },
      ],
    },
    // Main Entrance Boulevard
    {
      id: 'main-avenue',
      name: 'UOL Main Boulevard',
      width: 10,
      isMain: true,
      points: [
        { x: 0, z: 192 },
        { x: 0, z: 72 },
      ],
    },
    // Central Ring Road
    {
      id: 'central-ring',
      name: 'Campus Ring Road',
      width: 8.5,
      isMain: true,
      points: [
        { x: -120, z: 72 },
        { x: 118, z: 72 },
        { x: 118, z: -78 },
        { x: -120, z: -78 },
        { x: -120, z: 72 },
      ],
    },
    // Cross-campus North Connector
    {
      id: 'north-connector',
      name: 'Auditorium Avenue',
      width: 7.5,
      isMain: false,
      points: [
        { x: -120, z: -78 },
        { x: -120, z: -148 },
        { x: 58, z: -148 },
        { x: 58, z: -78 },
      ],
    },
    // Hospital Link Road
    {
      id: 'hospital-link',
      name: 'Hospital Access Road',
      width: 8,
      isMain: false,
      points: [
        { x: -120, z: 18 },
        { x: -188, z: 18 },
        { x: -188, z: 152 },
        { x: 0, z: 152 },
      ],
    },
    // Parking Link
    {
      id: 'parking-link',
      name: 'Parking Access Lane',
      width: 7,
      isMain: false,
      points: [
        { x: 0, z: 146 },
        { x: 118, z: 146 },
        { x: 118, z: 72 },
      ],
    },
  ];

  const greens = [
    {
      id: 'central-lawn',
      name: 'Central Campus Lawn',
      kind: 'lawn',
      polygon: rectPoly(0, -24, 62, 68),
    },
    {
      id: 'front-lawn-west',
      name: 'Front Garden West',
      kind: 'lawn',
      polygon: rectPoly(-56, 112, 76, 46),
    },
    {
      id: 'cricket-ground',
      name: 'UOL Cricket Ground',
      kind: 'pitch',
      polygon: rectPoly(144, -98, 92, 108),
    },
  ];

  const parkings = [
    {
      id: 'student-parking',
      name: 'Student Parking',
      polygon: rectPoly(92, 112, 54, 44),
    },
    {
      id: 'faculty-parking',
      name: 'Faculty Parking',
      polygon: rectPoly(48, 112, 26, 40),
    },
  ];

  return {
    source: 'UOL Campus Layout (31.3895, 74.2414)',
    buildings,
    roads,
    greens,
    parkings,
  };
}
