// Official UOL Orientation Campus Map (All 31 Numbered Landmarks)
// Front: Defence Road (South, z = +208) | Main Boulevard: x = +85 (Gate 2)

export const UOL_TELEPORT_SPOTS = [
  { id: 'gate-2', name: '28 · Hostel Gate-2 (Main Blvd)', x: 85, z: 180, yaw: Math.PI },
  { id: 'gate-1', name: '27 · Main Gate-1 (Park Side)', x: -125, z: 180, yaw: Math.PI },
  { id: 'cafeteria', name: '2 · Central Cafeteria', x: -10, z: 170, yaw: Math.PI },
  { id: 'lbs', name: '6 · L.B.S. & Auditorium 1-2', x: -32, z: 126, yaw: Math.PI },
  { id: 'imbb', name: '8 · IMBB Block', x: 12, z: 126, yaw: Math.PI },
  { id: 'pharmacy-admin', name: '10 · Pharmacy Admin (Curved)', x: 52, z: 118, yaw: Math.PI * 0.75 },
  { id: 'mosque', name: '14 · Masjid (UOL Mosque)', x: -58, z: 42, yaw: Math.PI },
  { id: 'eng-1', name: '15 · Engineering Block-1', x: -24, z: 24, yaw: Math.PI },
  { id: 'eng-2', name: '17 · Engineering Block-2', x: 38, z: 24, yaw: Math.PI },
  { id: 'sports', name: '23 · Sports Ground & Turf', x: -44, z: -72, yaw: Math.PI * 0.5 },
  { id: 'ahs', name: '22 · A.H.S. Tower Block', x: -66, z: -122, yaw: 0 },
  { id: 'cs-soca', name: '18-21 · CS, Law & SOCA Wing', x: -122, z: -45, yaw: Math.PI * 0.5 },
  { id: 'hospital', name: '26 · Teaching Hospital', x: 158, z: 132, yaw: -Math.PI * 0.5 },
  { id: 'hostels', name: '11-12 · Fatima & Razia Hostels', x: 118, z: 60, yaw: -Math.PI * 0.5 },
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

export function getMasterplanData() {
  const buildings = [
    // === FRONT ROW (ALONG DEFENCE ROAD) ===
    {
      id: 'uol-1-guesthouse',
      name: '1 · Guest House',
      signText: '1 · UOL GUEST HOUSE',
      category: 'admin',
      height: 7,
      roofStyle: 'pitched',
      style: 'sandstone',
      polygon: rectPoly(-168, 174, 22, 16),
    },
    {
      id: 'uol-2-cafeteria',
      name: '2 · Cafeteria',
      signText: '2 · CENTRAL CAFETERIA',
      category: 'cafe',
      height: 8.5,
      roofStyle: 'parapet',
      style: 'yellowWing',
      polygon: rectPoly(-10, 148, 66, 20),
    },
    {
      id: 'uol-3-bank',
      name: '3 · Bank',
      signText: '3 · CAMPUS BANK',
      category: 'admin',
      height: 7,
      roofStyle: 'parapet',
      style: 'concrete',
      polygon: rectPoly(106, 174, 18, 16),
    },

    // === CENTRAL INTERCONNECTED ACADEMIC COMPLEX ===
    {
      id: 'uol-4-ucmd-admin',
      name: '4 · UCMD Admin',
      signText: '4 · UCMD ADMIN',
      category: 'admin',
      height: 11,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-68, 108, 22, 22),
    },
    {
      id: 'uol-6-lbs',
      name: '6 · L.B.S. Block / Auditorium 1-2',
      signText: '6 · L.B.S. BLOCK & AUDITORIUM 1-2',
      category: 'academic',
      height: 16,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-32, 106, 34, 28),
    },
    {
      id: 'uol-8-imbb',
      name: '8 · IMBB Block',
      signText: '8 · IMBB BLOCK',
      category: 'academic',
      height: 16,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(12, 106, 34, 28),
    },
    {
      id: 'uol-10-pharmacy-admin',
      name: '10 · Pharmacy Admin Block',
      signText: '10 · PHARMACY ADMIN BLOCK',
      category: 'admin',
      height: 17,
      roofStyle: 'curvedUol',
      style: 'uolBrick',
      polygon: rectPoly(50, 98, 26, 34),
    },
    {
      id: 'uol-7-lbs-classrooms',
      name: '7 · L.B.S. Classrooms',
      signText: '7 · L.B.S. CLASSROOMS',
      category: 'academic',
      height: 17,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-16, 62, 46, 26),
    },
    {
      id: 'uol-9-pharmacy-class',
      name: '9 · Pharmacy Classrooms',
      signText: '9 · PHARMACY CLASSROOMS',
      category: 'academic',
      height: 17,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(36, 62, 40, 26),
    },
    {
      id: 'uol-5-medical',
      name: '5 · Medical Block',
      signText: '5 · MEDICAL BLOCK',
      category: 'hospital',
      height: 16,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-52, 62, 22, 28),
    },
    {
      id: 'uol-14-mosque',
      name: '14 · Masjid (UOL Mosque)',
      signText: '14 · UOL MASJID',
      category: 'mosque',
      height: 13,
      roofStyle: 'mosque',
      style: 'sandstone',
      polygon: rectPoly(-62, 18, 30, 26),
    },
    {
      id: 'uol-16-ahs-admin',
      name: '16 · AHS Admin Block',
      signText: '16 · AHS ADMIN BLOCK',
      category: 'admin',
      height: 16,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-42, 32, 24, 22),
    },
    {
      id: 'uol-15-eng1',
      name: '15 · Engineering Block-1',
      signText: '15 · ENGINEERING BLOCK-1',
      category: 'academic',
      height: 21,
      roofStyle: 'skylight',
      style: 'uolBrick',
      polygon: rectPoly(-22, -4, 42, 42),
    },
    {
      id: 'uol-17-eng2',
      name: '17 · Engineering Block-2',
      signText: '17 · ENGINEERING BLOCK-2',
      category: 'academic',
      height: 22,
      roofStyle: 'mainComplex',
      style: 'uolBrick',
      polygon: rectPoly(38, -4, 48, 46),
    },

    // === NORTH / BACK SPORTS, AHS & CS/SOCA WING ===
    {
      id: 'uol-24-pavilion',
      name: '24 · Sports Pavilion',
      signText: '24 · PAVILION',
      category: 'cafe',
      height: 8,
      roofStyle: 'barrel',
      style: 'uolBrick',
      polygon: rectPoly(6, -72, 12, 32),
    },
    {
      id: 'uol-25-press-hall',
      name: '25 · Press Hall',
      signText: '25 · PRESS HALL',
      category: 'auditorium',
      height: 11,
      roofStyle: 'pitched',
      style: 'sandstone',
      polygon: rectPoly(62, -124, 30, 22),
    },
    {
      id: 'uol-22-ahs-tower',
      name: '22 · A.H.S. Block',
      signText: '22 · A.H.S. BLOCK',
      category: 'academic',
      height: 25,
      roofStyle: 'whiteFins',
      style: 'granite',
      polygon: rectPoly(-68, -142, 36, 30),
    },
    {
      id: 'uol-18-cs2',
      name: '18 · C.S. Block-2',
      signText: '18 · C.S. BLOCK-2',
      category: 'academic',
      height: 17,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-118, -88, 28, 30),
    },
    {
      id: 'uol-19-cs1',
      name: '19 · C.S. Block-1',
      signText: '19 · C.S. BLOCK-1',
      category: 'academic',
      height: 17,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-118, -46, 28, 30),
    },
    {
      id: 'uol-20-law',
      name: '20 · Law Department',
      signText: '20 · LAW DEPARTMENT',
      category: 'academic',
      height: 15,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-148, -68, 24, 36),
    },
    {
      id: 'uol-21-soca',
      name: '21 · SOCA Building',
      signText: '21 · SOCA BUILDING',
      category: 'academic',
      height: 14,
      roofStyle: 'skylight',
      style: 'granite',
      polygon: rectPoly(-136, -118, 34, 24),
    },

    // === EAST SIDE: HOSTELS, TECH DEPT & TEACHING HOSPITAL ===
    {
      id: 'uol-13-tech',
      name: '13 · Technology / Dept.',
      signText: '13 · TECHNOLOGY DEPT.',
      category: 'academic',
      height: 16,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(118, -32, 26, 38),
    },
    {
      id: 'uol-12-razia-hostel',
      name: '12 · Razia Hostel',
      signText: '12 · RAZIA HOSTEL',
      category: 'academic',
      height: 18,
      roofStyle: 'parapet',
      style: 'sandstone',
      polygon: rectPoly(118, 26, 26, 42),
    },
    {
      id: 'uol-11-fatima-hostel',
      name: '11 · Fatima Hostel',
      signText: '11 · FATIMA HOSTEL',
      category: 'academic',
      height: 18,
      roofStyle: 'parapet',
      style: 'sandstone',
      polygon: rectPoly(124, 92, 32, 42),
    },
    {
      id: 'uol-26-hospital',
      name: '26 · Teaching Hospital',
      signText: '26 · UOL TEACHING HOSPITAL',
      category: 'hospital',
      height: 22,
      roofStyle: 'parapet',
      style: 'concrete',
      polygon: rectPoly(164, 138, 46, 52),
    },
  ];

  const roads = [
    // Defence Road along the entire front (South)
    {
      id: 'defence-road',
      name: 'Defence Road',
      width: 16,
      isMain: true,
      points: [{ x: -220, z: 206 }, { x: 220, z: 206 }],
    },
    // Palm-lined Main Boulevard from Gate-2 (x=85) straight North
    {
      id: 'main-boulevard',
      name: 'Main Boulevard (Gate-2)',
      width: 14,
      isMain: true,
      points: [{ x: 85, z: 206 }, { x: 85, z: -102 }],
    },
    // Front Campus Connector behind Defence Road (Gate-1 <-> Cafeteria <-> Gate-2)
    {
      id: 'front-campus-road',
      name: 'Front Campus Drive',
      width: 10,
      isMain: true,
      points: [
        { x: -125, z: 206 },
        { x: -125, z: 168 },
        { x: 85, z: 168 },
      ],
    },
    // West Perimeter Road (Park <-> Mosque <-> CS/SOCA)
    {
      id: 'west-campus-road',
      name: 'West Campus Road',
      width: 9,
      isMain: false,
      points: [
        { x: -94, z: 168 },
        { x: -94, z: -135 },
        { x: 85, z: -135 },
        { x: 85, z: -102 },
      ],
    },
    // Central Cross Lane between Mosque/Eng-1 and Sports Ground
    {
      id: 'sports-cross-lane',
      name: 'Sports Ground Lane',
      width: 8,
      isMain: false,
      points: [
        { x: -94, z: -32 },
        { x: 85, z: -32 },
      ],
    },
  ];

  const greens = [
    // Front-Left Huge Landscaped Park & Pond
    {
      id: 'central-lawn',
      name: 'Main Campus Park & Pond',
      kind: 'park',
      polygon: rectPoly(-126, 98, 92, 118),
    },
    // 23 - Massive Sports Ground & Turf behind Engineering Block-1
    {
      id: 'sports-turf',
      name: '23 · Sports Ground',
      kind: 'pitch',
      polygon: rectPoly(-44, -76, 84, 64),
    },
  ];

  const parkings = [
    {
      id: 'student-parking',
      name: 'Visitor & Student Parking',
      polygon: rectPoly(114, 146, 36, 26),
    },
  ];

  return {
    source: 'Official UOL Orientation Campus Map (31 Landmarks)',
    buildings,
    roads,
    greens,
    parkings,
  };
}
