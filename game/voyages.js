// 36 handcrafted voyages across 4 architecturally distinct 1929 vessel classes
// (unique cabin spans, bridge & exit placements, zero door/ladder/cover overlaps).

export const DECK_METRICS = [
  { deck: 0, slabTop: 228, ceilY: 244, floorY: 376 },
  { deck: 1, slabTop: 376, ceilY: 392, floorY: 524 },
  { deck: 2, slabTop: 524, ceilY: 540, floorY: 672 },
];

export const VESSEL_CLASSES = [
  {
    id: 'marigold', name: 'SS Marigold', year: '1929', subtitle: 'Atlantic Mail Liner',
    sky: ['#D97B59', '#F2B47E', '#FDE0B2'], sea: ['#22737D', '#185763', '#103A47'],
    hull: '#1E2836', hullStripe: '#E5AC3E', boot: '#8F352B', funnel: '#C84032', funnelBand: '#1E2836',
    silhouette: 'liner', bridgeX: 168, bridgeW: 210, exitX: 1084,
    // Asymmetrical 4-cabin mail liner with spacious center Saloon
    deckSpans: [
      [[118, 344], [344, 618], [618, 886], [886, 1126]],
      [[118, 344], [344, 636], [636, 902], [902, 1126]],
      [[118, 358], [358, 636], [636, 892], [892, 1126]],
    ],
    links: [
      { id: 'l_21_l', x: 286, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_21_r', x: 964, fromDeck: 2, toDeck: 1, kind: 'hatch' },
      { id: 'l_10_l', x: 278, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_10_m', x: 688, fromDeck: 1, toDeck: 0, kind: 'hatch' },
      { id: 'l_10_r', x: 1024, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_exit', x: 1044, fromDeck: 0, toDeck: -1, kind: 'stairs' },
    ],
  },
  {
    id: 'magnolia', name: 'PS Magnolia', year: '1928', subtitle: 'Bayou Paddle-Steamer',
    sky: ['#584B6E', '#B8786C', '#E8B884'], sea: ['#1A5B53', '#134743', '#0E3736'],
    hull: '#E4D6BC', hullStripe: '#265344', boot: '#96352E', funnel: '#26323C', funnelBand: '#D99E38',
    silhouette: 'paddle', bridgeX: 224, bridgeW: 190, exitX: 1070,
    // Sweeping 3-bay Grand Ballroom on Deck 1 & wide Texas Parlors on Deck 0!
    deckSpans: [
      [[118, 434], [434, 792], [792, 1126]],
      [[118, 326], [326, 818], [818, 1126]],
      [[118, 384], [384, 756], [756, 1126]],
    ],
    links: [
      { id: 'l_21_l', x: 266, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_21_r', x: 912, fromDeck: 2, toDeck: 1, kind: 'hatch' },
      { id: 'l_10_l', x: 254, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_10_m', x: 604, fromDeck: 1, toDeck: 0, kind: 'hatch' },
      { id: 'l_10_r', x: 988, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_exit', x: 1028, fromDeck: 0, toDeck: -1, kind: 'stairs' },
    ],
  },
  {
    id: 'framling', name: 'IB Framling', year: '1931', subtitle: 'Polar Dawn Icebreaker',
    sky: ['#4C6B8A', '#9DB7C9', '#F2D4BA'], sea: ['#2B697C', '#1D4F63', '#163B4D'],
    hull: '#9C3C2E', hullStripe: '#E5ECF0', boot: '#3B4854', funnel: '#D49234', funnelBand: '#232F3B',
    silhouette: 'icebreaker', bridgeX: 742, bridgeW: 214, exitX: 236,
    // Armored wide Diesel Hold on Deck 2 + Forward-Right Bridge + Portside Aft Rescue Davit Exit (TOP-LEFT!)
    deckSpans: [
      [[118, 408], [408, 766], [766, 1126]],
      [[118, 376], [376, 774], [774, 1126]],
      [[118, 336], [336, 836], [836, 1126]],
    ],
    links: [
      { id: 'l_21_l', x: 274, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_21_r', x: 942, fromDeck: 2, toDeck: 1, kind: 'hatch' },
      { id: 'l_10_l', x: 318, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_10_m', x: 656, fromDeck: 1, toDeck: 0, kind: 'hatch' },
      { id: 'l_10_r', x: 976, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_exit', x: 224, fromDeck: 0, toDeck: -1, kind: 'stairs' },
    ],
  },
  {
    id: 'eddystone', name: 'MV Eddystone', year: '1930', subtitle: 'Lighthouse Supply Tender',
    sky: ['#364659', '#7C7378', '#E5A967'], sea: ['#1B515E', '#133C49', '#0F2D3A'],
    hull: '#1F354D', hullStripe: '#D99930', boot: '#7D3128', funnel: '#D99930', funnelBand: '#1F354D',
    silhouette: 'tender', bridgeX: 266, bridgeW: 196, exitX: 1076,
    // Wide Center Lens Workshop & Crane Well architecture
    deckSpans: [
      [[118, 412], [412, 824], [824, 1126]],
      [[118, 368], [368, 744], [744, 1126]],
      [[118, 356], [356, 728], [728, 1126]],
    ],
    links: [
      { id: 'l_21_l', x: 282, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_21_r', x: 920, fromDeck: 2, toDeck: 1, kind: 'hatch' },
      { id: 'l_10_l', x: 294, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_10_m', x: 672, fromDeck: 1, toDeck: 0, kind: 'hatch' },
      { id: 'l_10_r', x: 988, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_exit', x: 1034, fromDeck: 0, toDeck: -1, kind: 'stairs' },
    ],
  },
];

const VOYAGE_TITLES = [
  ['The Midnight Mail Bag', 'First-Class Switchboard', 'Saloon Overvoltage', 'Quartermaster Shift', 'Promenade Crossing', 'Twin-Circuit Waltz', 'The Purser Ledger', 'Bosun Heavy Watch', 'Atlantic Ghost Crossing'],
  ['Cypress Bend Boarding', 'Parlor Fuse Trick', 'Sternwheel Shadow', 'Riverboat Roulette', 'Dual-Breaker Bayou', 'Lanterns on the Levee', 'The Captain Cabin', 'Delta Searchlight', 'Magnolia Phantom Run'],
  ['Pack-Ice Stowaway', 'Frostbite Fuse Box', 'Hatch Drop Escape', 'Diesel Hold Detour', 'Boreal Watch Sweep', 'Cross-Deck Surge', 'Radio Room Cipher', 'Double Bosun Deck', 'Framling Polar Ghost'],
  ['Storm-Break Boarding', 'Fresnel Lens Vault', 'Crane Deck Shunt', 'Cable Hold Ambush', 'Twin-Circuit Beacon', 'Fogbell Switchover', 'Tender Master Key', 'Tri-Circuit Blackout', 'Eddystone Dawn Escape'],
];

const STYLES = [['stateroom', 'promenade', 'parlor', 'bridge'], ['mailroom', 'saloon', 'dining', 'chart'], ['cargo', 'boiler', 'engine', 'bilge']];
const COVER_KINDS = [['trunk', 'wardrobe', 'trunk', 'canvas'], ['trunk', 'trunk', 'wardrobe', 'divan'], ['crate', 'boiler', 'crate', 'boiler']];

export const VOYAGE_CATALOG = [];
for (let vIdx = 0; vIdx < VESSEL_CLASSES.length; vIdx++) {
  for (let n = 0; n < 9; n++) {
    VOYAGE_CATALOG.push({
      index: vIdx * 9 + n, number: vIdx * 9 + n + 1, vesselIndex: vIdx,
      vesselId: VESSEL_CLASSES[vIdx].id, vesselName: VESSEL_CLASSES[vIdx].name,
      localIndex: n, title: VOYAGE_TITLES[vIdx][n],
      shuntPins: n >= 5 ? 3 : 2, coins: 3, difficulty: Math.min(3, Math.floor((vIdx + n) / 3) + 1),
    });
  }
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildVoyageLevel(voyageIndex, customSeed = null) {
  const meta = VOYAGE_CATALOG[Math.max(0, Math.min(VOYAGE_CATALOG.length - 1, voyageIndex))];
  const vessel = VESSEL_CLASSES[meta.vesselIndex];
  const n = meta.localIndex;
  const rng = seededRand(customSeed ?? (192900 + meta.number * 7919));

  const cabins = [];
  const doors = [];
  const covers = [];
  const links = vessel.links.map((l) => ({ ...l }));

  for (let d = 0; d < 3; d++) {
    const dm = DECK_METRICS[d];
    const spans = vessel.deckSpans[d];
    for (let c = 0; c < spans.length; c++) {
      const [x0, x1] = spans[c];
      cabins.push({
        id: `d${d}c${c}`, deck: d, col: c, x0, x1,
        slabTop: dm.slabTop, ceilY: dm.ceilY, floorY: dm.floorY,
        style: STYLES[d][c % 4], baseLit: !(d === 2 && c === 0),
        state: 'LIT', activeCircuitId: null, portholes: d === 0 ? 2 : d === 1 ? 1 : 0,
      });

      if (c < spans.length - 1) {
        doors.push({
          id: `door_d${d}c${c}`, deck: d, x: x1,
          open: !(d === 1 && c === 0 && n >= 5), locked: false,
          kind: d === 2 ? 'bulkhead' : 'arch',
        });
      }

      // Place cover cleanly centered away from any vertical link on this deck (>= 44px clearance)
      const mid = Math.round((x0 + x1) * 0.5);
      const deckLinks = links.filter((l) => l.fromDeck === d || l.toDeck === d);
      let cx = mid;
      for (const offset of [0, -56, 56, -88, 88, -32, 32]) {
        const cand = mid + offset;
        if (cand < x0 + 46 || cand > x1 - 46) continue;
        if (deckLinks.every((l) => Math.abs(l.x - cand) >= 48)) {
          cx = cand;
          break;
        }
      }
      const kind = COVER_KINDS[d][c % 4];
      covers.push({
        id: `cv_${d}${c}`, deck: d, x: cx,
        w: kind === 'boiler' || kind === 'wardrobe' ? 52 : 48,
        h: kind === 'boiler' || kind === 'wardrobe' ? 42 : 38,
        kind, blocksCone: true,
      });
    }
  }

  // Conserved-power circuits positioned cleanly inside each ship's unique cabin widths
  const d1c1 = cabins.find((c) => c.id === 'd1c1');
  const d0c1 = cabins.find((c) => c.id === 'd0c1');
  const d2c1 = cabins.find((c) => c.id === 'd2c1');
  const circuits = [
    { id: 'I', breakerId: 'd1c1', breakerX: d1c1.x0 + 52, darkId: 'd1c1', surgeId: 'd1c2', railOffset: 0 },
    { id: 'II', breakerId: 'd0c1', breakerX: d0c1.x0 + 54, darkId: 'd0c1', surgeId: 'd0c2', railOffset: 1 },
  ];
  if (n >= 2 || meta.vesselIndex >= 1) {
    circuits.push({
      id: 'III', breakerId: 'd2c1', breakerX: d2c1.x0 + 58, darkId: 'd2c1', surgeId: 'd2c2', railOffset: 0,
    });
  }

  const guards = [
    { role: meta.vesselIndex === 2 ? 'bosun' : 'quartermaster', deck: 1, x: 700, dir: -1, patrol: [480, 940], pause: 1.5 },
    { role: n % 2 === 0 ? 'bosun' : 'steward', deck: 0, x: 500, dir: 1, patrol: [290, 920], pause: 1.3 },
    { role: 'steward', deck: 2, x: 690, dir: -1, patrol: [350, 910], pause: 1.4 },
  ];
  if (n >= 3 || meta.vesselIndex >= 1) {
    guards.push({ role: 'purser', deck: 0, x: 860, dir: -1, patrol: [620, 1010], pause: 1.2 });
  }
  if (n >= 6 || meta.vesselIndex >= 2) {
    guards.push({ role: 'bosun', deck: 2, x: 890, dir: -1, patrol: [560, 1030], pause: 1.1 });
  }
  for (const g of guards) {
    const shift = Math.round((rng() - 0.5) * 32);
    g.x = Math.max(g.patrol[0] + 12, Math.min(g.patrol[1] - 12, g.x + shift));
  }

  return {
    meta, vessel, cabins, doors, links, covers, circuits, guards,
    shuntPins: meta.shuntPins, coins: meta.coins,
    start: { deck: 2, x: 176, dir: 1 },
    exit: { x: vessel.exitX, y: 186, label: 'LIFEBOAT EXIT' },
  };
}

export function getDailyVoyageSeed() {
  const d = new Date();
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}
