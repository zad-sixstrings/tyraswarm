<script lang="ts">
  // The world being devoured. A procedural planet whose surface rots into biomass
  // as `progress` rises; rippers crawl the infested ground, capillary towers drink
  // from orbit, hive ships circle, and synapse nodes wrap it in the Shadow in the Warp.
  import { onMount } from 'svelte';
  import seedrandom from 'seedrandom';

  interface Props {
    seed: number;
    progress: number; // 0..1, how much of the world is consumed
    swarm: number; // log10 of organisms on the surface
    towers: number; // capillary towers to draw
    ships: number; // hive ships to draw
    synapse: boolean;
    beacon?: boolean; // a prey event is waiting on the surface
    reducedMotion?: boolean;
    view?: 'map' | 'globe'; // flat 2D map (redrawn only on change) or the rotating 3D globe
  }
  let { seed, progress, swarm, towers, ships, synapse, beacon = false, reducedMotion = false, view = 'map' }: Props = $props();

  const TEX_W = 512;
  const TEX_H = 256;
  const RES = 200; // internal sphere resolution; CSS scales it up smoothly

  let canvas: HTMLCanvasElement;
  let size = $state(280);

  // --- world generation -----------------------------------------------------

  interface World {
    land: Float32Array; // elevation 0..1
    infest: Float32Array; // threshold 0..1: infested when progress > threshold
    ocean: [number, number, number];
    shore: [number, number, number];
    lowland: [number, number, number];
    highland: [number, number, number];
    sea: number; // sea level
    tilt: number;
    swarmSpots: [number, number][]; // texture coords for crawling swarms
    sites: [number, number][]; // landing sites as map fractions (x, y from the top)
  }

  const BIOMES: Omit<World, 'land' | 'infest' | 'tilt' | 'swarmSpots' | 'sites'>[] = [
    // verdant agri-world
    { ocean: [28, 64, 104], shore: [196, 184, 132], lowland: [62, 112, 58], highland: [118, 124, 92], sea: 0.52 },
    // arid hive-world
    { ocean: [44, 70, 92], shore: [190, 150, 98], lowland: [168, 118, 72], highland: [122, 86, 60], sea: 0.38 },
    // ice world
    { ocean: [40, 82, 118], shore: [170, 196, 206], lowland: [208, 222, 228], highland: [150, 168, 184], sea: 0.5 },
    // ocean world
    { ocean: [22, 72, 112], shore: [200, 190, 150], lowland: [72, 128, 96], highland: [96, 120, 104], sea: 0.66 },
    // jungle death world
    { ocean: [26, 58, 70], shore: [96, 120, 64], lowland: [40, 96, 44], highland: [66, 92, 52], sea: 0.45 },
  ];

  function makeNoise(rng: () => number) {
    // 3D value noise sampled on the sphere surface, so the texture wraps seamlessly
    const P = 64;
    const grid = new Float32Array(P * P * P).map(() => rng());
    const at = (x: number, y: number, z: number) =>
      grid[(((x % P) + P) % P) + ((((y % P) + P) % P) * P) + ((((z % P) + P) % P) * P * P)];
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const noise = (x: number, y: number, z: number) => {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
      const c = (dx: number, dy: number, dz: number) => at(xi + dx, yi + dy, zi + dz);
      return lerp(
        lerp(lerp(c(0, 0, 0), c(1, 0, 0), xf), lerp(c(0, 1, 0), c(1, 1, 0), xf), yf),
        lerp(lerp(c(0, 0, 1), c(1, 0, 1), xf), lerp(c(0, 1, 1), c(1, 1, 1), xf), yf),
        zf,
      );
    };
    return (x: number, y: number, z: number, octaves: number, scale: number) => {
      let sum = 0, amp = 1, norm = 0, f = scale;
      for (let i = 0; i < octaves; i++) {
        sum += amp * noise(x * f + 17, y * f + 31, z * f + 7);
        norm += amp;
        amp *= 0.5;
        f *= 2;
      }
      return sum / norm;
    };
  }

  function generate(seed: number): World {
    const rng = seedrandom(`world:${seed}`);
    const biome = BIOMES[Math.floor(rng() * BIOMES.length)];
    const fbm = makeNoise(rng);
    const land = new Float32Array(TEX_W * TEX_H);
    const infest = new Float32Array(TEX_W * TEX_H);
    // infestation radiates out of a few landing sites
    const siteAngles = Array.from({ length: 3 + Math.floor(rng() * 3) }, () => [rng() * Math.PI * 2, (rng() - 0.5) * 2.2]);
    const sites = siteAngles.map(([lon, lat]) => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
    // texture row j has latitude rising with j; the map draws north at the top
    const mapSites = siteAngles.map(([lon, lat]) => [lon / (Math.PI * 2), 0.5 - lat / Math.PI] as [number, number]);
    for (let j = 0; j < TEX_H; j++) {
      const lat = (j / (TEX_H - 1) - 0.5) * Math.PI;
      for (let i = 0; i < TEX_W; i++) {
        const lon = (i / TEX_W) * Math.PI * 2;
        const x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
        const k = j * TEX_W + i;
        land[k] = fbm(x, y, z, 5, 2.2);
        let nearest = 9;
        for (const s of sites) nearest = Math.min(nearest, Math.acos(Math.max(-1, Math.min(1, x * s[0] + y * s[1] + z * s[2]))));
        // distance from a landing site, roughened so the front creeps in tendrils
        infest[k] = Math.min(1, (nearest / Math.PI) * 1.15 + (fbm(x, y, z, 4, 5) - 0.5) * 0.55);
      }
    }
    // normalise thresholds so progress maps evenly onto surface area
    const sorted = Float32Array.from(infest).sort();
    const rank = (v: number) => {
      let lo = 0, hi = sorted.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (sorted[mid] < v) lo = mid + 1;
        else hi = mid;
      }
      return lo / sorted.length;
    };
    for (let k = 0; k < infest.length; k++) infest[k] = rank(infest[k]);
    const swarmSpots = Array.from({ length: 400 }, () => [rng(), rng()] as [number, number]);
    return { ...biome, land, infest, tilt: (rng() - 0.5) * 0.5, swarmSpots, sites: mapSites };
  }

  // A plain memo, not $derived: the frame loop reads this outside Svelte's reactive
  // tracking, where a $derived is recomputed on every read, and generating a
  // world costs ~100ms.
  let worldCache: { seed: number; world: World } | undefined;
  function currentWorld(): World {
    if (worldCache?.seed !== seed) worldCache = { seed, world: generate(seed) };
    return worldCache.world;
  }

  // --- sphere projection, computed once ---------------------------------------

  const proj = (() => {
    const n = RES * RES;
    const lon = new Float32Array(n), lat = new Float32Array(n), light = new Float32Array(n), inside = new Uint8Array(n), rim = new Float32Array(n);
    const L = [-0.55, -0.45, 0.7];
    const ll = Math.hypot(L[0], L[1], L[2]);
    for (let y = 0; y < RES; y++) {
      for (let x = 0; x < RES; x++) {
        const k = y * RES + x;
        const nx = (x + 0.5) / RES * 2 - 1, ny = (y + 0.5) / RES * 2 - 1;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);
        inside[k] = 1;
        lat[k] = Math.asin(-ny);
        lon[k] = Math.atan2(nx, nz);
        const d = (nx * L[0] + ny * L[1] + nz * L[2]) / ll;
        light[k] = Math.max(0.06, d) ** 0.8;
        rim[k] = 1 - nz;
      }
    }
    return { lon, lat, light, inside, rim };
  })();

  // --- the surface: world colours with the infestation baked in ------------------
  // Rebuilt only when the infestation advances a visible step, never per frame.

  const SURFACE_STEPS = 600;
  const surface = new Uint8ClampedArray(TEX_W * TEX_H * 4); // rgb + wet (0/255)
  let surfaceKey = '';

  function mix(a: number, b: number, t: number) {
    return a + (b - a) * t;
  }

  function buildSurface(w: World, p: number) {
    const drained = Math.max(0, (p - 0.45) / 0.55); // capillary towers drink the oceans
    const or = mix(w.ocean[0], 46, drained * 0.85), og = mix(w.ocean[1], 30, drained * 0.85), ob = mix(w.ocean[2], 44, drained * 0.85);
    const { shore, lowland: lo, highland: hi, sea, land, infest } = w;
    for (let t = 0; t < TEX_W * TEX_H; t++) {
      const h = land[t];
      let r: number, g: number, b: number;
      if (h < sea) {
        const k = 0.7 + 0.3 * (h / sea);
        r = or * k; g = og * k; b = ob * k;
      } else if (h < sea + 0.025) {
        r = shore[0]; g = shore[1]; b = shore[2];
      } else {
        const k = Math.min(1, (h - sea) / 0.25);
        r = mix(lo[0], hi[0], k); g = mix(lo[1], hi[1], k); b = mix(lo[2], hi[2], k);
      }
      const th = infest[t];
      let wet = 0;
      if (p > th) {
        // consumed ground: wet, veined biomass, deeper toward the landing sites
        const depth = Math.min(1, (p - th) * 5) * 0.8;
        r = mix(150, 96, depth); g = mix(52, 26, depth); b = mix(112, 84, depth);
        const vein = (h * 46) % 1;
        if (vein < 0.07) {
          const k = 0.7 * (1 - vein / 0.07);
          r = mix(r, 214, k); g = mix(g, 120, k); b = mix(b, 170, k);
        }
        wet = 255;
      } else if (p > 0 && th - p < 0.022) {
        r = mix(r, 246, 0.85); g = mix(g, 196, 0.85); b = mix(b, 214, 0.85); // the creeping front
      }
      const o = t * 4;
      surface[o] = r; surface[o + 1] = g; surface[o + 2] = b; surface[o + 3] = wet;
    }
  }

  /** Brings the baked surface up to date; returns its key. */
  function ensureSurface(w: World, p: number): string {
    const step = Math.round(p * SURFACE_STEPS);
    const sk = `${seed}:${step}`;
    if (sk !== surfaceKey) {
      surfaceKey = sk;
      buildSurface(w, step / SURFACE_STEPS);
    }
    return sk;
  }

  // --- per-pixel lookups for the sphere, rebuilt when the world (tilt) changes ---

  let lookupFor: World | undefined;
  const rowOf = new Int32Array(RES * RES); // texture row offset, or -1 outside the disc
  const uOf = new Float32Array(RES * RES); // longitude as a fraction of a turn

  function buildLookup(w: World) {
    lookupFor = w;
    for (let k = 0; k < RES * RES; k++) {
      if (!proj.inside[k]) {
        rowOf[k] = -1;
        continue;
      }
      const v = Math.min(0.999, Math.max(0, (proj.lat[k] + w.tilt) / Math.PI + 0.5));
      rowOf[k] = Math.floor(v * TEX_H) * TEX_W;
      uOf[k] = proj.lon[k] / (Math.PI * 2);
    }
  }

  // lighting terms that never change: diffuse, rim atmosphere, specular sheen
  const atmoOf = new Float32Array(RES * RES);
  const sheenOf = new Float32Array(RES * RES);
  for (let k = 0; k < RES * RES; k++) {
    atmoOf[k] = proj.rim[k] ** 3 * 0.55;
    sheenOf[k] = Math.pow(proj.light[k], 14) * 120;
  }

  // --- drawing -----------------------------------------------------------------

  let sphereCanvas: HTMLCanvasElement | undefined;
  let sphereCtx: CanvasRenderingContext2D | undefined;
  let sphereImg: ImageData | undefined;
  let rotation = 0;
  let sphereKey = '';

  /** Repaints the sphere only when the surface or the visible rotation changed. */
  function renderSphere(p: number) {
    if (!sphereCanvas) {
      sphereCanvas = document.createElement('canvas');
      sphereCanvas.width = sphereCanvas.height = RES;
      sphereCtx = sphereCanvas.getContext('2d')!;
      sphereImg = sphereCtx.createImageData(RES, RES);
    }
    const w = currentWorld();
    if (lookupFor !== w) buildLookup(w);
    const sk = ensureSurface(w, p);
    let turn = (rotation / (Math.PI * 2)) % 1;
    // quarter-texel steps: finer than that is invisible at this size
    const rotStep = Math.floor(turn * TEX_W * 4);
    const key = `${sk}:${rotStep}`;
    if (key === sphereKey) return;
    sphereKey = key;
    turn = rotStep / (TEX_W * 4);

    const d = sphereImg!.data;
    const ar = 120 + p * 90, ag = 150 - p * 110;
    for (let k = 0; k < RES * RES; k++) {
      const row = rowOf[k];
      if (row < 0) continue;
      let u = uOf[k] + turn;
      u -= Math.floor(u);
      const t = (row + ((u * TEX_W) | 0)) * 4;
      const l = proj.light[k], atmo = atmoOf[k];
      const sheen = surface[t + 3] ? sheenOf[k] : 0;
      const o = k * 4;
      d[o] = surface[t] * l + atmo * ar + sheen;
      d[o + 1] = surface[t + 1] * l + atmo * ag + sheen * 0.8;
      d[o + 2] = surface[t + 2] * l + atmo * 230 + sheen * 0.9;
      d[o + 3] = 255;
    }
    sphereCtx!.putImageData(sphereImg!, 0, 0);
  }

  // hive ships: long, ribbed, organic silhouettes
  function drawShip(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, angle: number, alpha: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#e9dec6';
    ctx.beginPath();
    ctx.moveTo(-s * 1.6, 0);
    ctx.bezierCurveTo(-s, -s * 0.55, s * 0.9, -s * 0.5, s * 1.5, -s * 0.08);
    ctx.lineTo(s * 1.9, 0);
    ctx.lineTo(s * 1.5, s * 0.08);
    ctx.bezierCurveTo(s * 0.9, s * 0.5, -s, s * 0.55, -s * 1.6, 0);
    ctx.fill();
    ctx.strokeStyle = '#3a1d3e';
    ctx.lineWidth = Math.max(0.6, s * 0.12);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.45, -s * 0.38);
      ctx.lineTo(i * s * 0.45 + s * 0.1, s * 0.38);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(time: number) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.round(size * dpr);
    if (canvas.width !== px || canvas.height !== px) canvas.width = canvas.height = px;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2, cy = size / 2;
    const R = size * 0.34;
    const p = Math.max(0, Math.min(1, progress));

    // the Shadow in the Warp
    if (synapse) {
      const pulse = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(time / 1400);
      const g = ctx.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.55);
      g.addColorStop(0, `rgba(185,156,255,${0.22 + pulse * 0.12})`);
      g.addColorStop(1, 'rgba(185,156,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.55, 0, Math.PI * 2);
      ctx.fill();
    }

    const orbit = (i: number, n: number) => {
      const a = (i / n) * Math.PI * 2 + (reducedMotion ? 0 : time / 26000);
      return { x: cx + Math.cos(a) * R * 1.42, y: cy + Math.sin(a) * R * 0.42 - R * 0.05, behind: Math.sin(a) < 0, a };
    };

    // ships behind the planet
    for (let i = 0; i < ships; i++) {
      const o = orbit(i, ships);
      if (o.behind) drawShip(ctx, o.x, o.y, R * 0.075, Math.cos(o.a) * 0.15, 0.45);
    }

    // atmosphere glow, turning sickly as the world dies
    const halo = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.14);
    halo.addColorStop(0, `rgba(${110 + p * 80},${150 - p * 110},${220 - p * 40},0.38)`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.14, 0, Math.PI * 2);
    ctx.fill();

    renderSphere(p);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sphereCanvas!, cx - R, cy - R, R * 2, R * 2);

    // swarms crawling the infested surface
    const w = currentWorld();
    const nSwarm = Math.min(w.swarmSpots.length, Math.floor(swarm * 34));
    ctx.fillStyle = 'rgba(233,222,198,0.75)';
    for (let i = 0; i < nSwarm; i++) {
      const [su, sv] = w.swarmSpots[i];
      const jitter = reducedMotion ? 0 : Math.sin(time / 700 + i * 1.7) * 0.004;
      const t = Math.floor(sv * TEX_H) * TEX_W + Math.floor(su * TEX_W);
      if (w.infest[t] > p) continue;
      const lon = su * Math.PI * 2 - rotation + jitter;
      const lat = (sv - 0.5) * Math.PI - w.tilt;
      const z = Math.cos(lat) * Math.cos(lon);
      if (z < 0.12) continue;
      const x = Math.cos(lat) * Math.sin(lon), y = -Math.sin(lat);
      ctx.globalAlpha = Math.min(1, z * 1.4) * 0.8;
      ctx.fillRect(cx + x * R, cy + y * R, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;

    // capillary towers: tapered feeding stalks reaching from the surface toward orbit
    if (towers > 0) {
      for (let i = 0; i < towers; i++) {
        const a = -Math.PI / 2 + (i - (towers - 1) / 2) * 0.24;
        const len = 1.22 + ((i * 7919) % 13) / 13 * 0.14;
        const sway = reducedMotion ? 0 : Math.sin(time / 1100 + i * 1.3) * R * 0.025;
        const bx = cx + Math.cos(a) * R * 0.97, by = cy + Math.sin(a) * R * 0.97;
        const tx = cx + Math.cos(a) * R * len + sway, ty = cy + Math.sin(a) * R * len;
        const nx = -Math.sin(a), ny = Math.cos(a);
        const base = R * 0.045, tip = R * 0.006;
        const mx = (bx + tx) / 2 + sway * 0.6, my = (by + ty) / 2;
        const g = ctx.createLinearGradient(bx, by, tx, ty);
        g.addColorStop(0, '#5a1a3a');
        g.addColorStop(1, '#c2486e');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx + nx * base, by + ny * base);
        ctx.quadraticCurveTo(mx + nx * base * 0.4, my + ny * base * 0.4, tx + nx * tip, ty + ny * tip);
        ctx.lineTo(tx - nx * tip, ty - ny * tip);
        ctx.quadraticCurveTo(mx - nx * base * 0.4, my - ny * base * 0.4, bx - nx * base, by - ny * base);
        ctx.fill();
        // the feeding maw at the top
        ctx.fillStyle = '#e9dec6';
        ctx.beginPath();
        ctx.ellipse(tx, ty, R * 0.022, R * 0.012, a + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // a prey event: a pulsing mark on the lit face of the world
    if (beacon) {
      const bx = cx - R * 0.32, by = cy - R * 0.18;
      const t = reducedMotion ? 0.5 : (time / 1300) % 1;
      ctx.strokeStyle = `rgba(246,196,214,${1 - t})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, by, R * (0.04 + t * 0.2), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fff6e2';
      ctx.beginPath();
      ctx.arc(bx, by, R * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }

    // ships in front
    for (let i = 0; i < ships; i++) {
      const o = orbit(i, ships);
      if (!o.behind) drawShip(ctx, o.x, o.y, R * 0.09, Math.cos(o.a) * 0.15, 1);
    }
  }

  // --- the flat map: the whole world unrolled, redrawn only when something changes ---

  let mapCanvas: HTMLCanvasElement | undefined;
  let mapCtx: CanvasRenderingContext2D | undefined;
  let mapImg: ImageData | undefined;
  let mapSurfaceKey = '';
  let mapKey = '';

  function renderMap(w: World, p: number) {
    if (!mapCanvas) {
      mapCanvas = document.createElement('canvas');
      mapCanvas.width = TEX_W;
      mapCanvas.height = TEX_H;
      mapCtx = mapCanvas.getContext('2d')!;
      mapImg = mapCtx.createImageData(TEX_W, TEX_H);
    }
    const sk = ensureSurface(w, p);
    if (sk === mapSurfaceKey) return;
    mapSurfaceKey = sk;
    const d = mapImg!.data;
    for (let j = 0; j < TEX_H; j++) {
      // gentle shading toward the poles keeps it reading as a world, not a texture
      const lat = (j / (TEX_H - 1) - 0.5) * Math.PI;
      const shade = 0.62 + 0.38 * Math.cos(lat);
      const dest = (TEX_H - 1 - j) * TEX_W * 4;
      const src = j * TEX_W * 4;
      for (let i = 0; i < TEX_W * 4; i += 4) {
        const t = src + i, o = dest + i;
        const sheen = surface[t + 3] ? 14 : 0; // infested ground glistens a little
        d[o] = surface[t] * shade + sheen;
        d[o + 1] = surface[t + 1] * shade + sheen * 0.7;
        d[o + 2] = surface[t + 2] * shade + sheen * 0.9;
        d[o + 3] = 255;
      }
    }
    mapCtx!.putImageData(mapImg!, 0, 0);
  }

  function drawMap() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = currentWorld();
    const p = Math.max(0, Math.min(1, progress));
    const W = size, H = Math.round(size / 2);
    const nSwarm = Math.min(w.swarmSpots.length, Math.floor(swarm * 34));
    const key = `${seed}:${Math.round(p * SURFACE_STEPS)}:${nSwarm}:${towers}:${ships}:${synapse}:${beacon}:${W}`;
    if (key === mapKey) return;
    mapKey = key;

    renderMap(w, p);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(mapCanvas!, 0, 0, W, H);

    // the Shadow in the Warp darkens the edges of the world
    if (synapse) {
      const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
      g.addColorStop(0, 'rgba(185,156,255,0)');
      g.addColorStop(1, 'rgba(185,156,255,0.32)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    // swarms on the infested ground
    ctx.fillStyle = 'rgba(233,222,198,0.8)';
    for (let i = 0; i < nSwarm; i++) {
      const [su, sv] = w.swarmSpots[i];
      const t = Math.floor(sv * TEX_H) * TEX_W + Math.floor(su * TEX_W);
      if (w.infest[t] > p) continue;
      ctx.fillRect(su * W, (1 - sv) * H, 1.4, 1.4);
    }

    // capillary towers cluster around the landing sites
    const s = Math.max(5, W * 0.022);
    for (let i = 0; i < towers; i++) {
      const [sx, sy] = w.sites[i % w.sites.length];
      const ring = Math.floor(i / w.sites.length);
      const a = i * 2.4;
      const x = Math.min(W - s, Math.max(s, sx * W + Math.cos(a) * ring * s * 1.4));
      const y = Math.min(H - s * 0.3, Math.max(s * 2.2, sy * H + Math.sin(a) * ring * s * 0.9));
      const g = ctx.createLinearGradient(x, y, x, y - s * 1.8);
      g.addColorStop(0, '#5a1a3a');
      g.addColorStop(1, '#c2486e');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.32, y);
      ctx.quadraticCurveTo(x - s * 0.08, y - s, x, y - s * 1.8);
      ctx.quadraticCurveTo(x + s * 0.08, y - s, x + s * 0.32, y);
      ctx.fill();
      ctx.fillStyle = '#e9dec6';
      ctx.beginPath();
      ctx.arc(x, y - s * 1.8, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    // the prey event, marked where the swarm first landed
    if (beacon) {
      const [bx0, by0] = w.sites[0];
      const bx = Math.min(W - s * 1.3, Math.max(s * 1.3, bx0 * W));
      const by = Math.min(H - s * 1.3, Math.max(s * 1.3, by0 * H));
      ctx.strokeStyle = 'rgba(246,196,214,0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bx, by, s * 1.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fff6e2';
      ctx.beginPath();
      ctx.arc(bx, by, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // hive ships hang in orbit above the map
    for (let i = 0; i < ships; i++) {
      drawShip(ctx, W * ((i + 0.5) / ships), H * 0.09, Math.max(3, W * 0.016), 0, 0.95);
    }
  }

  onMount(() => {
    let raf = 0;
    let last = 0;
    let visible = true;
    const stats = { frames: 0, ms: 0 };
    if (import.meta.env.DEV) (globalThis as any).__planet = stats;
    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (view === 'map') {
        // nothing moves on the map: look for changes 4 times a second, redraw only if any
        if (time - last < 250) return;
        last = time;
        const t0 = performance.now();
        drawMap();
        stats.ms += performance.now() - t0;
        stats.frames++;
        return;
      }
      // 30fps is plenty for a slow-turning world; with reduced motion, redraw once a second
      if (time - last < (reducedMotion ? 1000 : 33)) return;
      mapKey = ''; // switching back to the map must redraw it
      if (!reducedMotion) rotation += Math.min(100, time - last) * 0.000035;
      last = time;
      const t0 = performance.now();
      draw(time);
      stats.frames++;
      stats.ms += performance.now() - t0;
    };
    raf = requestAnimationFrame(loop);
    const ro = new ResizeObserver(([e]) => (size = Math.max(100, Math.round(e.contentRect.width))));
    ro.observe(canvas.parentElement!);
    // stop drawing while the planet is scrolled out of view
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  });
</script>

<div class="planet" class:map={view === 'map'}>
  <canvas
    bind:this={canvas}
    style:width="{size}px"
    style:height="{view === 'map' ? Math.round(size / 2) : size}px"
    aria-hidden="true"
  ></canvas>
</div>

<style>
  .planet {
    width: 100%;
    aspect-ratio: 1;
    position: relative;
  }
  .planet.map {
    aspect-ratio: 2;
  }
  .planet.map canvas {
    border-radius: var(--plate);
    box-shadow: 0 0 0 1px var(--chitin);
  }
  /* out of flow, so the canvas's own size never props its container open */
  canvas {
    display: block;
    position: absolute;
    top: 0;
    left: 0;
  }
</style>
