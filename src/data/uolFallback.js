// Exact UOL Main Campus (Defence Road, Lahore) Masterplan Layout
// Replicated directly from UOL Official 3D Masterplan Renders (refs 22-27)

export const UOL_TELEPORT_SPOTS = [
  { id: 'main-gate', name: 'Gate No. 2 (Main Entrance)', x: 0, z: 186, yaw: Math.PI },
  { id: 'mosque', name: 'UOL Mosque', x: 18, z: 18, yaw: -Math.PI * 0.5 },
  { id: 'main-complex', name: 'Main Academic & Admin Complex', x: 12, z: -48, yaw: -Math.PI * 0.5 },
  { id: 'cs-dept', name: 'CS & Engineering Wing', x: 64, z: -85, yaw: Math.PI },
  { id: 'library', name: 'Central Library & Courtyard', x: 94, z: -45, yaw: 0 },
  { id: 'sports-turf', name: 'Football & Cricket Turf', x: -54, z: 22, yaw: Math.PI * 0.5 },
  { id: 'pavilion', name: 'Sports Pavilion & Cafeteria', x: -12, z: -64, yaw: Math.PI * 0.5 },
  { id: 'allied-health', name: 'Allied Health Block', x: -46, z: 148, yaw: Math.PI },
  { id: 'soca', name: 'SOCA (Creative Arts)', x: -146, z: 148, yaw: 0 },
  { id: 'hospital', name: 'Medical / Teaching Hospital', x: -144, z: 16, yaw: Math.PI * 0.5 },
  { id: 'park', name: 'Central Lawn & Pond Park', x: 82, z: 112, yaw: Math.PI },
  { id: 'parking', name: 'Student Parking', x: -96, z: 148, yaw: Math.PI },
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
    // === EAST / RIGHT SIDE OF MAIN AVENUE ===
    {
      id: 'uol-mosque',
      name: 'UOL Mosque',
      signText: 'THE UNIVERSITY OF LAHORE MOSQUE',
      category: 'mosque',
      height: 13,
      roofStyle: 'mosque',
      style: 'sandstone',
      polygon: rectPoly(42, 16, 30, 26),
    },
    {
      id: 'uol-main-complex',
      name: 'Main Academic & Admin Complex',
      signText: 'ADMIN & MAIN ACADEMIC BLOCK',
      category: 'admin',
      height: 22,
      roofStyle: 'mainComplex',
      style: 'uolBrick',
      polygon: rectPoly(52, -48, 56, 46),
    },
    {
      id: 'uol-cs-wing',
      name: 'CS & Engineering Wing',
      signText: 'DEPARTMENT OF CS & ENGINEERING',
      category: 'academic',
      height: 20,
      roofStyle: 'whiteFins',
      style: 'uolBrick',
      polygon: rectPoly(54, -108, 58, 44),
    },
    {
      id: 'uol-courtyard-east',
      name: 'Central Library & LBS Courtyard',
      signText: 'CENTRAL LIBRARY · LAHORE BUSINESS SCHOOL',
      category: 'library',
      height: 17,
      roofStyle: 'skylight',
      style: 'uolBrick',
      polygon: rectPoly(112, -52, 42, 54),
    },
    {
      id: 'uol-yellow-wing',
      name: 'Student Center & Cafe Wing',
      signText: 'STUDENT CENTER · FOOD COURT',
      category: 'cafe',
      height: 14,
      roofStyle: 'parapet',
      style: 'yellowWing',
      polygon: rectPoly(126, -104, 46, 28),
    },
    {
      id: 'uol-east-annex',
      name: 'Faculty of Pharmacy',
      signText: 'FACULTY OF PHARMACY',
      category: 'academic',
      height: 16,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(122, 6, 32, 34),
    },

    // === WEST / LEFT SIDE OF MAIN AVENUE ===
    {
      id: 'uol-allied-health',
      name: 'Allied Health Block',
      signText: 'FACULTY OF ALLIED HEALTH SCIENCES',
      category: 'academic',
      height: 16,
      roofStyle: 'curvedUol',
      style: 'uolBrick',
      polygon: rectPoly(-46, 148, 44, 34),
    },
    {
      id: 'uol-soca',
      name: 'SOCA (Creative Arts)',
      signText: 'SCHOOL OF CREATIVE ARTS (SOCA)',
      category: 'academic',
      height: 14,
      roofStyle: 'skylight',
      style: 'granite',
      polygon: rectPoly(-146, 148, 44, 36),
    },
    {
      id: 'uol-hospital-south',
      name: 'UOL Teaching Hospital Wing A',
      signText: 'UOL TEACHING HOSPITAL',
      category: 'hospital',
      height: 22,
      roofStyle: 'parapet',
      style: 'concrete',
      polygon: rectPoly(-144, 48, 42, 48),
    },
    {
      id: 'uol-hospital-north',
      name: 'UOL Teaching Hospital Wing B',
      signText: 'FACULTY OF MEDICINE & DENTISTRY',
      category: 'hospital',
      height: 22,
      roofStyle: 'parapet',
      style: 'concrete',
      polygon: rectPoly(-144, -22, 42, 48),
    },
    {
      id: 'uol-pavilion',
      name: 'Sports Pavilion & Cafeteria',
      signText: 'SPORTS PAVILION & CAFE',
      category: 'cafe',
      height: 9,
      roofStyle: 'barrel',
      style: 'uolBrick',
      polygon: rectPoly(-16, -66, 14, 28),
    },
    {
      id: 'uol-north-hostel',
      name: 'North Academic / Hostel Block',
      signText: 'POSTGRADUATE RESEARCH BLOCK',
      category: 'academic',
      height: 18,
      roofStyle: 'parapet',
      style: 'uolBrick',
      polygon: rectPoly(-62, -138, 44, 24),
    },
  ];

  const roads = [
    // Defence Road along the front (South)
    {
      id: 'defence-road',
      name: 'Defence Road',
      width: 15,
      isMain: true,
      points: [{ x: -220, z: 208 }, { x: 220, z: 208 }],
    },
    // Straight Main Central Avenue from Gate No. 2 North to Roundabout
    {
      id: 'main-avenue',
      name: 'UOL Main Avenue',
      width: 14,
      isMain: true,
      points: [{ x: 0, z: 208 }, { x: 0, z: -168 }],
    },
    // North Roundabout & West Loop
    {
      id: 'north-loop',
      name: 'North Campus Loop',
      width: 10,
      isMain: true,
      points: [
        { x: 0, z: -168 },
        { x: -110, z: -168 },
        { x: -110, z: 182 },
        { x: 0, z: 182 },
      ],
    },
    // East Academic Road behind Mosque & Park
    {
      id: 'east-road',
      name: 'East Academic Lane',
      width: 8.5,
      isMain: false,
      points: [
        { x: 0, z: -148 },
        { x: 162, z: -148 },
        { x: 162, z: 42 },
        { x: 18, z: 42 },
      ],
    },
    // Parking & Sports Link Road
    {
      id: 'west-parking-lane',
      name: 'Sports & Parking Lane',
      width: 8,
      isMain: false,
      points: [
        { x: -110, z: 108 },
        { x: 0, z: 108 },
      ],
    },
  ];

  const greens = [
    // Front-Right Lush Main Park & Lawn (refs 22, 24, 26)
    {
      id: 'central-lawn',
      name: 'Main Campus Park & Pond',
      kind: 'park',
      polygon: rectPoly(86, 118, 146, 132),
    },
    // Massive Striped Sports Turf on Left (refs 22, 23, 24)
    {
      id: 'sports-turf',
      name: 'UOL Football & Cricket Turf',
      kind: 'pitch',
      polygon: rectPoly(-54, 22, 68, 132),
    },
  ];

  const parkings = [
    {
      id: 'student-parking',
      name: 'Student Parking',
      polygon: rectPoly(-94, 148, 38, 42),
    },
  ];

  return {
    source: 'Official UOL Main Campus Masterplan (31.3915, 74.2414)',
    buildings,
    roads,
    greens,
    parkings,
  };
}
