export type Vec2 = { x: number; z: number };

export type MapPad = { index: number; t: number; x: number; z: number; y: number };

export type MapPalette = {
  accent: string;
  accentSoft: string;
  water: string;
  leaf: string;
  leafLight: string;
  rock: string;
  ground: string;
  groundDark: string;
  sand: string;
};

export type MapLandmark = "castle" | "tower" | "citadel" | "observatory";

export type MapDecor = {
  trees: Array<{ x: number; z: number; scale: number; tone: number }>;
  rocks: Array<{ x: number; z: number; scale: number }>;
  grass: Array<{ x: number; z: number; scale: number }>;
};

export type MapWorld = {
  slug: string;
  seed: number;
  lessonCount: number;
  islandRadius: number;
  waterLevel: number;
  palette: MapPalette;
  landmark: MapLandmark;
  pads: MapPad[];
  landmarkPosition: { x: number; z: number; y: number };
  spawn: { x: number; z: number; heading: number };
  decor: MapDecor;
  heightAt: (x: number, z: number) => number;
  pathPointAt: (t: number) => Vec2;
  pathHeadingAt: (t: number) => number;
};

const ISLAND_RADIUS = 46;
const PLAY_RADIUS = 42;
const WATER_LEVEL = -0.45;

/** Points de contrôle du chemin, du sud au nord, dans un rayon de 34. */
const CONTROL: Vec2[] = [
  { x: 0, z: 30 },
  { x: 6, z: 23 },
  { x: -4, z: 16 },
  { x: -11, z: 8 },
  { x: -5, z: 0 },
  { x: 4, z: -7 },
  { x: 11, z: -14 },
  { x: 7, z: -20 },
  { x: -2, z: -25 },
  { x: -8, z: -29 },
  { x: -3, z: -32 },
  { x: 4, z: -33 },
];

// Palettes claires et saturées : prairie fraîche, eau turquoise, pierre chaude.
// Palettes douces : verts de prairie atténués, eaux sourdes, aucun ton fluo.
const PALETTES: MapPalette[] = [
  {
    accent: "#DCB061", accentSoft: "#EFD6A6", water: "#6DA6AB", leaf: "#4B7459",
    leafLight: "#789B75", rock: "#B5A993", ground: "#8AA478", groundDark: "#6C8663", sand: "#DED3B8",
  },
  {
    accent: "#CE8C68", accentSoft: "#E8C6AE", water: "#6FA5AC", leaf: "#56735A",
    leafLight: "#7D9A75", rock: "#B6A894", ground: "#8FA27B", groundDark: "#74886A", sand: "#DED4BA",
  },
  {
    accent: "#93A97F", accentSoft: "#C6D2B3", water: "#6FA79F", leaf: "#517763",
    leafLight: "#7BA187", rock: "#AEAB98", ground: "#8BAA88", groundDark: "#749574", sand: "#DDD5C0",
  },
  {
    accent: "#B996AA", accentSoft: "#DCC6D4", water: "#7B9DB0", leaf: "#5B7868",
    leafLight: "#81A18C", rock: "#ADA294", ground: "#93A88A", groundDark: "#7B9078", sand: "#DED5C4",
  },
  {
    accent: "#CD936E", accentSoft: "#E6C4A8", water: "#70A3A8", leaf: "#54745A",
    leafLight: "#7E9F7A", rock: "#B5A58B", ground: "#92A87E", groundDark: "#799168", sand: "#DED5B8",
  },
  {
    accent: "#84AFA7", accentSoft: "#BFD6D0", water: "#6BA3B0", leaf: "#4E7564",
    leafLight: "#74A08A", rock: "#A8AB97", ground: "#89A68B", groundDark: "#75937E", sand: "#DDD6C2",
  },
  {
    accent: "#D0AA6A", accentSoft: "#E6D0A4", water: "#70A5AA", leaf: "#547456",
    leafLight: "#7EA07C", rock: "#B2A68E", ground: "#8FA77C", groundDark: "#788E6A", sand: "#DDD5BA",
  },
];

const LANDMARKS: MapLandmark[] = ["castle", "tower", "citadel", "observatory"];

const WORLD_CACHE = new Map<string, MapWorld>();

export function hashSeed(input: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function hash2(ix: number, iz: number): number {
  let hash = Math.imul(ix, 374761393) + Math.imul(iz, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash ^= hash >>> 16;
  return (hash >>> 0) / 4294967295;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  return smooth(Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0))));
}

function valueNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smooth(x - ix);
  const fz = smooth(z - iz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  const top = a + (b - a) * fx;
  const bottom = c + (d - c) * fx;
  return (top + (bottom - top) * fz) * 2 - 1;
}

export function terrainHeight(x: number, z: number): number {
  const radius = Math.hypot(x, z);
  const edge = smoothstep(39, 51, radius);
  const broad = 0.8 * valueNoise(x * 0.018 + 11.3, z * 0.018 - 7.1);
  const fine = 0.3 * valueNoise(x * 0.055 - 3.7, z * 0.055 + 9.2);
  const base = 2.2 + broad + fine;
  return base * (1 - edge) - 3.2 * edge;
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    2 * p1 +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

const CURVE_POINTS: Vec2[] = [CONTROL[0], ...CONTROL, CONTROL[CONTROL.length - 1]];

export function pathPointAt(t: number): Vec2 {
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (CONTROL.length - 1);
  const segment = Math.min(CONTROL.length - 2, Math.floor(scaled));
  const local = scaled - segment;
  const p0 = CURVE_POINTS[segment];
  const p1 = CURVE_POINTS[segment + 1];
  const p2 = CURVE_POINTS[segment + 2];
  const p3 = CURVE_POINTS[segment + 3];
  return {
    x: catmullRom(p0.x, p1.x, p2.x, p3.x, local),
    z: catmullRom(p0.z, p1.z, p2.z, p3.z, local),
  };
}

export function pathHeadingAt(t: number): number {
  const before = pathPointAt(Math.max(0, t - 0.001));
  const after = pathPointAt(Math.min(1, t + 0.001));
  const dx = after.x - before.x;
  const dz = after.z - before.z;
  if (Math.abs(dx) < 1e-9 && Math.abs(dz) < 1e-9) return 0;
  return Math.atan2(dx, dz);
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distanceToPath(x: number, z: number, samples: Vec2[]): number {
  let best = Number.POSITIVE_INFINITY;
  for (const point of samples) {
    const distance = Math.hypot(x - point.x, z - point.z);
    if (distance < best) best = distance;
  }
  return best;
}

export function clampToIsland(x: number, z: number, radius: number): Vec2 {
  const distance = Math.hypot(x, z);
  if (distance <= radius) return { x, z };
  if (distance === 0) return { x: radius, z: 0 };
  const scale = radius / distance;
  return { x: x * scale, z: z * scale };
}

export function nearestPad(world: MapWorld, x: number, z: number): { index: number; distance: number } {
  let index = -1;
  let distance = Number.POSITIVE_INFINITY;
  world.pads.forEach((pad, padIndex) => {
    const candidate = Math.hypot(x - pad.x, z - pad.z);
    if (candidate < distance) {
      distance = candidate;
      index = padIndex;
    }
  });
  return { index, distance };
}

export function createWorld(slug: string, lessonCount: number): MapWorld {
  const key = `${slug}:${lessonCount}`;
  const cached = WORLD_CACHE.get(key);
  if (cached) return cached;

  const seed = hashSeed(slug);
  const count = Math.max(1, Math.floor(lessonCount));
  const palette = PALETTES[seed % PALETTES.length];
  const landmark = LANDMARKS[seed % LANDMARKS.length];
  const pathSamples = Array.from({ length: 80 }, (_, index) => pathPointAt(index / 79));

  const pads: MapPad[] = Array.from({ length: count }, (_, index) => {
    const t = count === 1 ? 0.5 : 0.03 + (0.9 * index) / (count - 1);
    const point = pathPointAt(t);
    return { index, t, x: point.x, z: point.z, y: terrainHeight(point.x, point.z) };
  });

  const end = pathPointAt(1);
  const endHeading = pathHeadingAt(1);
  const landmarkX = end.x + Math.sin(endHeading) * 4;
  const landmarkZ = end.z + Math.cos(endHeading) * 4;

  const first = pads[0];
  const firstHeading = pathHeadingAt(first.t);
  const spawn = {
    x: first.x - Math.sin(firstHeading) * 2.2,
    z: first.z - Math.cos(firstHeading) * 2.2,
    heading: firstHeading,
  };

  const random = mulberry32(seed);
  const landmarkDistance = 6;
  const place = (
    amount: number,
    minPath: number,
    minPad: number,
    maxRadius: number,
    create: (x: number, z: number) => void,
  ) => {
    let placed = 0;
    let attempts = 0;
    while (placed < amount && attempts < amount * 120) {
      attempts += 1;
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * maxRadius;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (terrainHeight(x, z) < 0.2) continue;
      if (distanceToPath(x, z, pathSamples) < minPath) continue;
      if (pads.some((pad) => Math.hypot(x - pad.x, z - pad.z) < minPad)) continue;
      if (Math.hypot(x - landmarkX, z - landmarkZ) < landmarkDistance) continue;
      create(x, z);
      placed += 1;
    }
  };

  const trees: MapDecor["trees"] = [];
  place(70, 3.4, 3.2, 40, (x, z) => {
    trees.push({ x, z, scale: 0.8 + random() * 0.6, tone: Math.floor(random() * 3) });
  });

  const rocks: MapDecor["rocks"] = [];
  place(22, 3.4, 3.2, 40, (x, z) => {
    rocks.push({ x, z, scale: 0.5 + random() * 0.5 });
  });

  const grass: MapDecor["grass"] = [];
  place(140, 2.6, 2.8, 40, (x, z) => {
    grass.push({ x, z, scale: 0.4 + random() * 0.4 });
  });

  const world: MapWorld = {
    slug,
    seed,
    lessonCount: count,
    islandRadius: PLAY_RADIUS,
    waterLevel: WATER_LEVEL,
    palette,
    landmark,
    pads,
    landmarkPosition: { x: landmarkX, z: landmarkZ, y: terrainHeight(landmarkX, landmarkZ) },
    spawn,
    decor: { trees, rocks, grass },
    heightAt: terrainHeight,
    pathPointAt,
    pathHeadingAt,
  };

  WORLD_CACHE.set(key, world);
  return world;
}
