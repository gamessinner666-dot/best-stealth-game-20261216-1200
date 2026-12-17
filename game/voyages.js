// 36 handcrafted voyages across 4 architecturally distinct 1929 vessel classes.
// Enlarged 172px deck pitch (156px headroom, 1064px interior width) & tall sculpted cover props.

export const DECK_METRICS = [
  { deck: 0, slabTop: 196, ceilY: 212, floorY: 368 },
  { deck: 1, slabTop: 368, ceilY: 384, floorY: 540 },
  { deck: 2, slabTop: 540, ceilY: 556, floorY: 712 },
];

export const VESSEL_CLASSES = [
  {
    id: 'marigold', name: 'SS Marigold', year: '1929', subtitle: 'Atlantic Mail Liner',
    sky: ['#B85D48', '#E99B68', '#FCE0B2'], sea: ['#1E6B78', '#144B58', '#0C2E3A'],
    hull: '#1B2534', hullStripe: '#E8B244', boot: '#8B3128', funnel: '#C43B2B', funnelBand: '#1A222E',
    silhouette: 'liner', bridgeX: 152, bridgeW: 204, exitX: 1094,
    deckSpans: [
      [[92, 336], [336, 624], [624, 902], [902, 1156]],
      [[92, 336], [336, 646], [646, 922], [922, 1156]],
      [[92, 348], [348, 646], [646, 912], [912, 1156]],
    ],
    links: [
      { id: 'l_21_l', x: 266, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_21_r', x: 988, fromDeck: 2, toDeck: 1, kind: 'hatch' },
      { id: 'l_10_l', x: 258, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_10_m', x: 702, fromDeck: 1, toDeck: 0, kind: 'hatch' },
      { id: 'l_10_r', x: 1044, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_exit', x: 1062, fromDeck: 0, toDeck: -1, kind: 'stairs' },
    ],
  },
  {
    id: 'magnolia', name: 'PS Magnolia', year: '1928', subtitle: 'Bayou Paddle-Steamer',
    sky: ['#2D2044', '#A65458', '#F0B676'], sea: ['#16544E', '#0F3D3C', '#0A2829'],
    hull: '#E4D6BC', hullStripe: '#265344', boot: '#96352E', funnel: '#232E38', funnelBand: '#E2A438',
    silhouette: 'paddle', bridgeX: 214, bridgeW: 186, exitX: 1084,
    deckSpans: [
      [[92, 424], [424, 804], [804, 1156]],
      [[92, 314], [314, 836], [836, 1156]],
      [[92, 376], [376, 768], [768, 1156]],
    ],
    links: [
      { id: 'l_21_l', x: 244, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_21_r', x: 928, fromDeck: 2, toDeck: 1, kind: 'hatch' },
      { id: 'l_10_l', x: 234, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_10_m', x: 610, fromDeck: 1, toDeck: 0, kind: 'hatch' },
      { id: 'l_10_r', x: 1006, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_exit', x: 1042, fromDeck: 0, toDeck: -1, kind: 'stairs' },
    ],
  },
  {
    id: 'framling', name: 'IB Framling', year: '1931', subtitle: 'Polar Aurora Icebreaker',
    sky: ['#162940', '#2E566E', '#8CB6BE'], sea: ['#1D556A', '#133C4E', '#0B2433'],
    hull: '#9A382A', hullStripe: '#E5ECF0', boot: '#34414E', funnel: '#D89634', funnelBand: '#1E2A36',
    silhouette: 'icebreaker', bridgeX: 758, bridgeW: 214, exitX: 216,
    deckSpans: [
      [[92, 404], [404, 782], [782, 1156]],
      [[92, 368], [368, 788], [788, 1156]],
      [[92, 326], [326, 856], [856, 1156]],
    ],
    links: [
      { id: 'l_21_l', x: 256, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_21_m', x: 668, fromDeck: 2, toDeck: 1, kind: 'hatch' },
      { id: 'l_21_r', x: 964, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_10_l', x: 304, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_10_r', x: 998, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_exit', x: 204, fromDeck: 0, toDeck: -1, kind: 'stairs' },
    ],
  },
  {
    id: 'eddystone', name: 'MV Eddystone', year: '1930', subtitle: 'Lighthouse Supply Tender',
    sky: ['#1B2639', '#455166', '#D88D50'], sea: ['#174857', '#103442', '#09202B'],
    hull: '#1D3248', hullStripe: '#DCA036', boot: '#7B2F26', funnel: '#DCA036', funnelBand: '#1D3248',
    silhouette: 'tender', bridgeX: 254, bridgeW: 192, exitX: 1088,
    deckSpans: [
      [[92, 404], [404, 838], [838, 1156]],
      [[92, 356], [356, 756], [756, 1156]],
      [[92, 344], [344, 740], [740, 1156]],
    ],
    links: [
      { id: 'l_21_l', x: 264, fromDeck: 2, toDeck: 1, kind: 'ladder' },
      { id: 'l_21_r', x: 942, fromDeck: 2, toDeck: 1, kind: 'hatch' },
      { id: 'l_10_l', x: 280, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_10_m', x: 682, fromDeck: 1, toDeck: 0, kind: 'hatch' },
      { id: 'l_10_r', x: 1006, fromDeck: 1, toDeck: 0, kind: 'stairs' },
      { id: 'l_exit', x: 1048, fromDeck: 0, toDeck: -1, kind: 'stairs' },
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
const COVER_KINDS = [['trunk', 'wardrobe', 'trunk', 'canvas'], ['trunk', 'wardrobe', 'trunk', 'divan'], ['crate', 'boiler', 'crate', 'boiler']];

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
      // Rich chiaroscuro balance: Bilge + selective wing cabins start moody Prussian-indigo
      const startsDark = (d === 2 && c === 0) || (d === 0 && c === 0 && meta.vesselIndex % 2 === 0)
        || (d === 2 && c === spans.length - 1 && meta.vesselIndex >= 1);
      cabins.push({
        id: `d${d}c${c}`, deck: d, col: c, x0, x1,
        slabTop: dm.slabTop, ceilY: dm.ceilY, floorY: dm.floorY,
        style: STYLES[d][c % 4], baseLit: !startsDark,
        state: 'LIT', activeCircuitId: null, portholes: d === 0 ? 2 : d === 1 ? 1 : 0,
      });

      if (c < spans.length - 1) {
        doors.push({
          id: `door_d${d}c${c}`, deck: d, x: x1,
          open: !(d === 1 && c === 0 && n >= 5), locked: false,
          kind: d === 2 ? 'bulkhead' : 'arch',
        });
      }

      const mid = Math.round((x0 + x1) * 0.5);
      const deckLinks = links.filter((l) => l.fromDeck === d || l.toDeck === d);
      let cx = mid;
      for (const offset of [0, -64, 64, -96, 96, -38, 38]) {
        const cand = mid + offset;
        if (cand < x0 + 50 || cand > x1 - 50) continue;
        if (deckLinks.every((l) => Math.abs(l.x - cand) >= 54)) {
          cx = cand;
          break;
        }
      }
      const kind = COVER_KINDS[d][c % 4];
      // Tall 58-64px sculpted cover props taller than guard lantern (floorY - 46) for clean hard cone stops!
      const tall = kind === 'wardrobe' || kind === 'boiler';
      covers.push({
        id: `cv_${d}${c}`, deck: d, x: cx,
        w: tall ? 56 : 52, h: tall ? 64 : 58,
        kind, blocksCone: true,
      });
    }
  }

  const d1c1 = cabins.find((c) => c.id === 'd1c1');
  const d0c1 = cabins.find((c) => c.id === 'd0c1');
  const d2c1 = cabins.find((c) => c.id === 'd2c1');
  const circuits = [
    { id: 'I', breakerId: 'd1c1', breakerX: d1c1.x0 + 50, darkId: 'd1c1', surgeId: 'd1c2', railOffset: 0 },
    { id: 'II', breakerId: 'd0c1', breakerX: d0c1.x0 + 52, darkId: 'd0c1', surgeId: 'd0c2', railOffset: 1 },
  ];
  if (n >= 2 || meta.vesselIndex >= 1) {
    circuits.push({
      id: 'III', breakerId: 'd2c1', breakerX: d2c1.x0 + 54, darkId: 'd2c1', surgeId: 'd2c2', railOffset: 0,
    });
  }

  const guards = [
    { role: meta.vesselIndex === 2 ? 'bosun' : 'quartermaster', deck: 1, x: 710, dir: -1, patrol: [480, 960], pause: 1.5 },
    { role: n % 2 === 0 ? 'bosun' : 'steward', deck: 0, x: 510, dir: 1, patrol: [280, 950], pause: 1.3 },
    { role: 'steward', deck: 2, x: 700, dir: -1, patrol: [340, 940], pause: 1.4 },
  ];
  if (n >= 3 || meta.vesselIndex >= 1) {
    guards.push({ role: 'purser', deck: 0, x: 880, dir: -1, patrol: [620, 1030], pause: 1.2 });
  }
  if (n >= 6 || meta.vesselIndex >= 2) {
    guards.push({ role: 'bosun', deck: 2, x: 910, dir: -1, patrol: [560, 1060], pause: 1.1 });
  }
  for (const g of guards) {
    const shift = Math.round((rng() - 0.5) * 32);
    g.x = Math.max(g.patrol[0] + 12, Math.min(g.patrol[1] - 12, g.x + shift));
  }

  return {
    meta, vessel, cabins, doors, links, covers, circuits, guards,
    shuntPins: meta.shuntPins, coins: meta.coins,
    start: { deck: 2, x: 158, dir: 1 },
    exit: { x: vessel.exitX, y: 154, label: 'LIFEBOAT EXIT' },
  };
}

export function getDailyVoyageSeed() {
  const d = new Date();
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}
