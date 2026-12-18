// 4 distinct 1929 vessel classes with full 2.5D top-down multi-room deckplans,
// 3 parallel flanking lanes, sculpted cover islands, circuits, and 36 voyages + Daily Seed.

export const VESSEL_CLASSES = [
  {
    id: 'marigold', name: 'SS Marigold', year: '1929', subtitle: 'Atlantic Mail Liner',
    sea: ['#1A6876', '#124957', '#0B2D38'], caustic: 'rgba(255, 224, 152, 0.22)',
    hull: '#1B2534', stripe: '#E8B244', boot: '#8B3128', deckWood: '#C99558',
    silhouette: 'liner', exitSide: 'starboard', exit: { x: 1054, y: 716, dockX: 1030, dockY: 610 },
    spawn: { x: 226, y: 412 },
    rooms: [
      { id: 'R0', name: 'Mail Hold', x: 164, y: 204, w: 166, h: 416, floor: 'teak', baseLit: false },
      { id: 'R1', name: 'Port Berths', x: 330, y: 132, w: 256, h: 152, floor: 'carpet', baseLit: true },
      { id: 'R2', name: 'Grand Saloon', x: 330, y: 284, w: 360, h: 256, floor: 'parquet', baseLit: true },
      { id: 'R3', name: 'Tea Veranda', x: 330, y: 540, w: 298, h: 152, floor: 'teak', baseLit: true },
      { id: 'R4', name: 'Port Promenade', x: 586, y: 132, w: 308, h: 152, floor: 'teak', baseLit: true },
      { id: 'R5', name: 'Purser Vault', x: 690, y: 284, w: 204, h: 256, floor: 'parquet', baseLit: true },
      { id: 'R6', name: 'Cigar Lounge', x: 628, y: 540, w: 266, h: 152, floor: 'carpet', baseLit: true },
      { id: 'R7', name: 'Fore Boat Deck', x: 894, y: 204, w: 170, h: 416, floor: 'teak', baseLit: true },
    ],
    doors: [
      { x: 330, y: 244, o: 'v' }, { x: 330, y: 412, o: 'v' }, { x: 330, y: 576, o: 'v' },
      { x: 586, y: 208, o: 'v' }, { x: 690, y: 344, o: 'v' }, { x: 690, y: 486, o: 'v' },
      { x: 628, y: 616, o: 'v' }, { x: 894, y: 244, o: 'v' }, { x: 894, y: 412, o: 'v' }, { x: 894, y: 584, o: 'v' },
      { x: 422, y: 284, o: 'h' }, { x: 632, y: 284, o: 'h' }, { x: 792, y: 284, o: 'h' },
      { x: 434, y: 540, o: 'h' }, { x: 662, y: 540, o: 'h' }, { x: 786, y: 540, o: 'h' },
    ],
    covers: [
      { id: 'c0', x: 244, y: 318, w: 46, h: 36, kind: 'trunk' },
      { id: 'c1', x: 244, y: 508, w: 46, h: 36, kind: 'trunk' },
      { id: 'c2', x: 454, y: 198, w: 54, h: 34, kind: 'banquette' },
      { id: 'c3', x: 498, y: 392, w: 68, h: 54, kind: 'piano' },
      { id: 'c4', x: 404, y: 346, w: 28, h: 28, kind: 'pillar' },
      { id: 'c5', x: 620, y: 346, w: 28, h: 28, kind: 'pillar' },
      { id: 'c6', x: 620, y: 484, w: 28, h: 28, kind: 'pillar' },
      { id: 'c7', x: 484, y: 612, w: 56, h: 34, kind: 'banquette' },
      { id: 'c8', x: 742, y: 196, w: 52, h: 36, kind: 'trunk' },
      { id: 'c9', x: 788, y: 412, w: 58, h: 40, kind: 'counter' },
      { id: 'c10', x: 758, y: 614, w: 56, h: 36, kind: 'table' },
      { id: 'c11', x: 964, y: 338, w: 46, h: 36, kind: 'trunk' },
      { id: 'c12', x: 964, y: 492, w: 46, h: 36, kind: 'trunk' },
    ],
    circuits: [
      { id: 'I', darkId: 'R2', surgeId: 'R3', bx: 356, by: 412, sx: 552, sy: 614 },
      { id: 'II', darkId: 'R4', surgeId: 'R6', bx: 694, by: 162, sx: 694, sy: 614 },
    ],
    patrols: [
      { role: 'quartermaster', pts: [[568, 326], [568, 496], [374, 496], [374, 326]] },
      { role: 'steward', pts: [[566, 616], [662, 616], [662, 566], [848, 566], [848, 486], [730, 486], [730, 566], [662, 566], [662, 616]] },
      { role: 'bosun', pts: [[374, 248], [548, 248], [548, 208], [664, 208], [664, 248], [846, 248], [846, 208], [664, 208], [548, 208]] },
      { role: 'purser', pts: [[922, 244], [1028, 244], [1028, 578], [922, 578]] },
    ],
  },
  {
    id: 'framling', name: 'IB Framling', year: '1931', subtitle: 'Polar Aurora Icebreaker',
    sea: ['#144156', '#0D2C3D', '#071B26'], caustic: 'rgba(116, 240, 214, 0.24)',
    hull: '#9A382A', stripe: '#E6EDF0', boot: '#34414E', deckWood: '#6A7B88',
    silhouette: 'icebreaker', exitSide: 'port', exit: { x: 988, y: 108, dockX: 982, dockY: 214 },
    spawn: { x: 226, y: 412 },
    rooms: [
      { id: 'R0', name: 'Stern Hold', x: 164, y: 204, w: 166, h: 416, floor: 'steel', baseLit: false },
      { id: 'R1', name: 'Cold Storage', x: 330, y: 134, w: 280, h: 160, floor: 'steel', baseLit: false },
      { id: 'R2', name: 'Boiler Hall', x: 330, y: 294, w: 388, h: 236, floor: 'steel', baseLit: true },
      { id: 'R3', name: 'Dynamo Bay', x: 330, y: 530, w: 312, h: 160, floor: 'steel', baseLit: true },
      { id: 'R4', name: 'Chartroom', x: 610, y: 134, w: 304, h: 160, floor: 'teak', baseLit: true },
      { id: 'R5', name: 'Conning Core', x: 718, y: 294, w: 196, h: 236, floor: 'steel', baseLit: true },
      { id: 'R6', name: 'Radio Bay', x: 642, y: 530, w: 272, h: 160, floor: 'steel', baseLit: true },
      { id: 'R7', name: 'Ice-Bow Deck', x: 914, y: 204, w: 162, h: 416, floor: 'steel', baseLit: true },
    ],
    doors: [
      { x: 330, y: 244, o: 'v' }, { x: 330, y: 412, o: 'v' }, { x: 330, y: 580, o: 'v' },
      { x: 610, y: 214, o: 'v' }, { x: 718, y: 356, o: 'v' }, { x: 718, y: 472, o: 'v' },
      { x: 642, y: 610, o: 'v' }, { x: 914, y: 244, o: 'v' }, { x: 914, y: 412, o: 'v' }, { x: 914, y: 580, o: 'v' },
      { x: 422, y: 294, o: 'h' }, { x: 582, y: 294, o: 'h' }, { x: 806, y: 294, o: 'h' },
      { x: 430, y: 530, o: 'h' }, { x: 676, y: 530, o: 'h' }, { x: 816, y: 530, o: 'h' },
    ],
    covers: [
      { id: 'c0', x: 244, y: 320, w: 48, h: 38, kind: 'crate' },
      { id: 'c1', x: 244, y: 504, w: 48, h: 38, kind: 'crate' },
      { id: 'c2', x: 472, y: 214, w: 54, h: 38, kind: 'crate' },
      { id: 'c3', x: 454, y: 412, w: 72, h: 60, kind: 'boiler' },
      { id: 'c4', x: 598, y: 412, w: 72, h: 60, kind: 'boiler' },
      { id: 'c5', x: 474, y: 610, w: 56, h: 36, kind: 'crate' },
      { id: 'c6', x: 748, y: 212, w: 58, h: 38, kind: 'table' },
      { id: 'c7', x: 814, y: 412, w: 52, h: 42, kind: 'counter' },
      { id: 'c8', x: 774, y: 610, w: 56, h: 36, kind: 'crate' },
      { id: 'c9', x: 984, y: 412, w: 52, h: 40, kind: 'boiler' },
    ],
    circuits: [
      { id: 'I', darkId: 'R1', surgeId: 'R3', bx: 362, by: 214, sx: 552, sy: 610 },
      { id: 'II', darkId: 'R4', surgeId: 'R6', bx: 646, by: 162, sx: 702, sy: 610 },
    ],
    patrols: [
      { role: 'bosun', pts: [[380, 336], [678, 336], [678, 488], [380, 488]] },
      { role: 'steward', pts: [[380, 566], [566, 566], [566, 610], [696, 610], [696, 566], [862, 566], [862, 650], [696, 650], [696, 610], [566, 610], [566, 566]] },
      { role: 'quartermaster', pts: [[664, 256], [806, 256], [806, 354], [872, 354], [872, 470], [756, 470], [756, 354], [806, 354], [806, 256]] },
      { role: 'purser', pts: [[940, 248], [1042, 248], [1042, 574], [940, 574]] },
    ],
  },
  {
    id: 'magnolia', name: 'PS Magnolia', year: '1928', subtitle: 'Bayou Dusk Paddle-Steamer',
    sea: ['#154F4B', '#0E3838', '#082325'], caustic: 'rgba(244, 178, 132, 0.24)',
    hull: '#E4D6BC', stripe: '#225444', boot: '#96352E', deckWood: '#CFA064',
    silhouette: 'paddle', exitSide: 'starboard', exit: { x: 1054, y: 716, dockX: 1028, dockY: 642 },
    spawn: { x: 224, y: 412 },
    rooms: [
      { id: 'R0', name: 'Wheel Apron', x: 164, y: 186, w: 154, h: 452, floor: 'teak', baseLit: false },
      { id: 'R1', name: 'Port Gallery', x: 318, y: 128, w: 576, h: 112, floor: 'teak', baseLit: true },
      { id: 'R2', name: 'Cypress Ballroom', x: 318, y: 240, w: 352, h: 344, floor: 'parquet', baseLit: true },
      { id: 'R3', name: 'Stbd Gallery', x: 318, y: 584, w: 576, h: 112, floor: 'teak', baseLit: true },
      { id: 'R4', name: 'Purser Salon', x: 670, y: 240, w: 224, h: 172, floor: 'carpet', baseLit: true },
      { id: 'R5', name: 'Roulette Parlor', x: 670, y: 412, w: 224, h: 172, floor: 'carpet', baseLit: true },
      { id: 'R6', name: 'Fore Gangplank', x: 894, y: 176, w: 170, h: 472, floor: 'teak', baseLit: true },
    ],
    doors: [
      { x: 318, y: 214, o: 'v' }, { x: 318, y: 412, o: 'v' }, { x: 318, y: 616, o: 'v' },
      { x: 670, y: 326, o: 'v' }, { x: 670, y: 498, o: 'v' },
      { x: 894, y: 212, o: 'v' }, { x: 894, y: 326, o: 'v' }, { x: 894, y: 498, o: 'v' }, { x: 894, y: 616, o: 'v' },
      { x: 432, y: 240, o: 'h' }, { x: 598, y: 240, o: 'h' }, { x: 782, y: 240, o: 'h' },
      { x: 432, y: 584, o: 'h' }, { x: 598, y: 584, o: 'h' }, { x: 782, y: 584, o: 'h' },
      { x: 782, y: 412, o: 'h' },
    ],
    covers: [
      { id: 'c0', x: 238, y: 300, w: 46, h: 36, kind: 'crate' },
      { id: 'c1', x: 238, y: 526, w: 46, h: 36, kind: 'crate' },
      { id: 'c2', x: 504, y: 184, w: 54, h: 30, kind: 'banquette' },
      { id: 'c3', x: 734, y: 184, w: 54, h: 30, kind: 'banquette' },
      { id: 'c4', x: 494, y: 412, w: 80, h: 60, kind: 'piano' },
      { id: 'c5', x: 396, y: 312, w: 28, h: 28, kind: 'pillar' },
      { id: 'c6', x: 596, y: 312, w: 28, h: 28, kind: 'pillar' },
      { id: 'c7', x: 396, y: 512, w: 28, h: 28, kind: 'pillar' },
      { id: 'c8', x: 596, y: 512, w: 28, h: 28, kind: 'pillar' },
      { id: 'c9', x: 504, y: 640, w: 54, h: 30, kind: 'banquette' },
      { id: 'c10', x: 782, y: 326, w: 58, h: 38, kind: 'trunk' },
      { id: 'c11', x: 782, y: 498, w: 62, h: 42, kind: 'roulette' },
      { id: 'c12', x: 966, y: 412, w: 52, h: 42, kind: 'boiler' },
    ],
    circuits: [
      { id: 'I', darkId: 'R2', surgeId: 'R4', bx: 350, by: 412, sx: 716, sy: 326 },
      { id: 'II', darkId: 'R3', surgeId: 'R5', bx: 590, by: 640, sx: 716, sy: 498 },
    ],
    patrols: [
      { role: 'bosun', pts: [[354, 276], [636, 276], [636, 548], [354, 548]] },
      { role: 'quartermaster', pts: [[364, 214], [782, 214], [782, 274], [856, 274], [856, 376], [712, 376], [712, 274], [782, 274], [782, 214]] },
      { role: 'purser', pts: [[368, 616], [782, 616], [782, 550], [856, 550], [856, 448], [712, 448], [712, 550], [782, 550], [782, 616]] },
      { role: 'steward', pts: [[926, 224], [1034, 224], [1034, 588], [926, 588]] },
    ],
  },
  {
    id: 'eddystone', name: 'MV Eddystone', year: '1930', subtitle: 'Lighthouse Supply Tender',
    sea: ['#154153', '#0D2E3D', '#071B26'], caustic: 'rgba(255, 212, 134, 0.22)',
    hull: '#1D3248', stripe: '#DCA036', boot: '#7B2F26', deckWood: '#967652',
    silhouette: 'tender', exitSide: 'starboard', exit: { x: 1054, y: 716, dockX: 1030, dockY: 608 },
    spawn: { x: 226, y: 412 },
    rooms: [
      { id: 'R0', name: 'Buoy Deck', x: 164, y: 204, w: 174, h: 416, floor: 'steel', baseLit: false },
      { id: 'R1', name: 'Oil Store', x: 338, y: 134, w: 278, h: 158, floor: 'steel', baseLit: true },
      { id: 'R2', name: 'Lens Vault', x: 338, y: 292, w: 370, h: 240, floor: 'parquet', baseLit: true },
      { id: 'R3', name: 'Signal Locker', x: 338, y: 532, w: 300, h: 158, floor: 'teak', baseLit: true },
      { id: 'R4', name: 'Crane Bay', x: 616, y: 134, w: 288, h: 158, floor: 'steel', baseLit: true },
      { id: 'R5', name: 'Switchgear', x: 708, y: 292, w: 196, h: 240, floor: 'steel', baseLit: true },
      { id: 'R6', name: 'Storm Mess', x: 638, y: 532, w: 266, h: 158, floor: 'teak', baseLit: true },
      { id: 'R7', name: 'Bow Derrick', x: 904, y: 204, w: 164, h: 416, floor: 'steel', baseLit: true },
    ],
    doors: [
      { x: 338, y: 244, o: 'v' }, { x: 338, y: 412, o: 'v' }, { x: 338, y: 580, o: 'v' },
      { x: 616, y: 214, o: 'v' }, { x: 708, y: 356, o: 'v' }, { x: 708, y: 470, o: 'v' },
      { x: 638, y: 612, o: 'v' }, { x: 904, y: 244, o: 'v' }, { x: 904, y: 412, o: 'v' }, { x: 904, y: 580, o: 'v' },
      { x: 432, y: 292, o: 'h' }, { x: 646, y: 292, o: 'h' }, { x: 798, y: 292, o: 'h' },
      { x: 432, y: 532, o: 'h' }, { x: 668, y: 532, o: 'h' }, { x: 798, y: 532, o: 'h' },
    ],
    covers: [
      { id: 'c0', x: 248, y: 320, w: 48, h: 40, kind: 'crate' },
      { id: 'c1', x: 248, y: 504, w: 48, h: 40, kind: 'crate' },
      { id: 'c2', x: 472, y: 214, w: 54, h: 36, kind: 'crate' },
      { id: 'c3', x: 524, y: 412, w: 62, h: 56, kind: 'fresnel' },
      { id: 'c4', x: 408, y: 352, w: 28, h: 28, kind: 'pillar' },
      { id: 'c5', x: 640, y: 472, w: 28, h: 28, kind: 'pillar' },
      { id: 'c6', x: 482, y: 612, w: 56, h: 36, kind: 'trunk' },
      { id: 'c7', x: 754, y: 214, w: 56, h: 38, kind: 'boiler' },
      { id: 'c8', x: 804, y: 412, w: 56, h: 40, kind: 'counter' },
      { id: 'c9', x: 768, y: 612, w: 56, h: 36, kind: 'table' },
      { id: 'c10', x: 976, y: 384, w: 52, h: 44, kind: 'crate' },
    ],
    circuits: [
      { id: 'I', darkId: 'R2', surgeId: 'R3', bx: 366, by: 412, sx: 552, sy: 612 },
      { id: 'II', darkId: 'R4', surgeId: 'R6', bx: 650, by: 162, sx: 698, sy: 612 },
    ],
    patrols: [
      { role: 'quartermaster', pts: [[456, 336], [672, 336], [672, 412], [588, 492], [374, 492], [374, 412], [456, 336]] },
      { role: 'bosun', pts: [[380, 256], [566, 256], [566, 214], [666, 214], [666, 258], [798, 258], [798, 352], [866, 352], [866, 258], [798, 258], [666, 258], [666, 214], [566, 214], [566, 256]] },
      { role: 'steward', pts: [[380, 568], [566, 568], [566, 612], [696, 612], [696, 568], [798, 568], [798, 470], [866, 470], [866, 568], [696, 568], [696, 612], [566, 612], [566, 568]] },
      { role: 'purser', pts: [[934, 248], [1034, 248], [1034, 574], [934, 574]] },
    ],
  },
];

const TITLES = [
  ['The Midnight Mail Bag', 'First-Class Switchboard', 'Saloon Overvoltage', 'Quartermaster Shift', 'Promenade Crossing', 'Twin-Circuit Waltz', 'The Purser Ledger', 'Bosun Heavy Watch', 'Atlantic Ghost Crossing'],
  ['Pack-Ice Stowaway', 'Frostbite Fuse Box', 'Boiler Room Flanking', 'Diesel Hold Detour', 'Boreal Watch Sweep', 'Cross-Deck Surge', 'Radio Room Cipher', 'Double Bosun Deck', 'Framling Polar Ghost'],
  ['Cypress Bend Boarding', 'Parlor Fuse Trick', 'Sternwheel Shadow', 'Riverboat Roulette', 'Dual-Breaker Bayou', 'Lanterns on the Levee', 'The Captain Cabin', 'Delta Searchlight', 'Magnolia Phantom Run'],
  ['Storm-Break Boarding', 'Fresnel Lens Vault', 'Crane Deck Shunt', 'Cable Hold Ambush', 'Twin-Circuit Beacon', 'Fogbell Switchover', 'Tender Master Key', 'Tri-Circuit Blackout', 'Eddystone Dawn Escape'],
];

export const VOYAGE_CATALOG = [];
for (let vIdx = 0; vIdx < VESSEL_CLASSES.length; vIdx++) {
  for (let n = 0; n < 9; n++) {
    VOYAGE_CATALOG.push({
      index: vIdx * 9 + n, number: vIdx * 9 + n + 1, vesselIndex: vIdx,
      vesselId: VESSEL_CLASSES[vIdx].id, vesselName: VESSEL_CLASSES[vIdx].name,
      localIndex: n, title: TITLES[vIdx][n],
      shuntPins: n >= 4 ? 3 : 2, coins: 3, difficulty: Math.min(3, Math.floor((vIdx + n) / 3) + 1),
    });
  }
}

export function getDailyVoyageSeed() {
  const d = new Date();
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}
