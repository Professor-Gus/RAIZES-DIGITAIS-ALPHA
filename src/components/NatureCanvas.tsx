import React, { useEffect, useRef, useState } from 'react';
import {
  EnvironmentState,
  PlantInstance,
  SPECIES_CATALOG,
  SpeciesId,
  TimeOfDay,
} from '../types/nature';

interface NatureCanvasProps {
  plants: PlantInstance[];
  environment: EnvironmentState;
  selectedSpecies: SpeciesId;
  isPaused: boolean;
  onPlantAt: (xRatio: number, depth: number) => void;
  canvasRefExternal: React.RefObject<HTMLCanvasElement | null>;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  kind: 'firefly' | 'petal' | 'butterfly' | 'pollen';
  color: string;
}

interface SkyPalette {
  top: [number, number, number];
  mid: [number, number, number];
  horizon: [number, number, number];
  hillFar: [number, number, number];
  hillMid: [number, number, number];
  hillNear: [number, number, number];
  water: [number, number, number];
  starAlpha: number;
  fireflyAlpha: number;
  celestialY: number;
  isNight: boolean;
}

const PALETTES: Record<TimeOfDay, SkyPalette> = {
  amanhecer: {
    top: [92, 128, 148],
    mid: [188, 198, 190],
    horizon: [242, 212, 178],
    hillFar: [118, 145, 134],
    hillMid: [82, 121, 98],
    hillNear: [62, 102, 74],
    water: [130, 165, 166],
    starAlpha: 0.12,
    fireflyAlpha: 0.15,
    celestialY: 0.34,
    isNight: false,
  },
  dia: {
    top: [98, 164, 206],
    mid: [168, 210, 224],
    horizon: [224, 236, 226],
    hillFar: [112, 152, 136],
    hillMid: [76, 128, 92],
    hillNear: [54, 108, 68],
    water: [94, 158, 174],
    starAlpha: 0,
    fireflyAlpha: 0,
    celestialY: 0.18,
    isNight: false,
  },
  entardecer: {
    top: [58, 68, 104],
    mid: [166, 114, 112],
    horizon: [238, 164, 108],
    hillFar: [78, 86, 98],
    hillMid: [54, 80, 72],
    hillNear: [38, 68, 52],
    water: [118, 106, 122],
    starAlpha: 0.35,
    fireflyAlpha: 0.65,
    celestialY: 0.41,
    isNight: false,
  },
  noite: {
    top: [13, 24, 34],
    mid: [23, 42, 54],
    horizon: [39, 66, 74],
    hillFar: [24, 46, 48],
    hillMid: [19, 42, 37],
    hillNear: [14, 34, 28],
    water: [20, 44, 56],
    starAlpha: 0.92,
    fireflyAlpha: 1,
    celestialY: 0.22,
    isNight: true,
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}

function rgbStr(c: [number, number, number], alpha = 1): string {
  return `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${alpha})`;
}

/** Deterministic pseudo-random helper */
function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const NatureCanvas: React.FC<NatureCanvasProps> = ({
  plants,
  environment,
  selectedSpecies,
  isPaused,
  onPlantAt,
  canvasRefExternal,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [hoverHint, setHoverHint] = useState<{ x: number; y: number; valid: boolean } | null>(null);

  // Mutable animation state inside ref so requestAnimationFrame never restarts unnecessarily
  const stateRef = useRef({
    plants,
    environment,
    isPaused,
    growthMap: new Map<string, number>(),
    rain: [] as RainDrop[],
    ripples: [] as Ripple[],
    particles: [] as Particle[],
    stars: Array.from({ length: 68 }, (_, i) => ({
      x: seeded(i * 3.1),
      y: seeded(i * 7.7) * 0.48,
      size: 0.8 + seeded(i * 11.3) * 1.6,
      phase: seeded(i * 19.1) * Math.PI * 2,
    })),
    currentPalette: { ...PALETTES[environment.timeOfDay] },
    time: 0,
  });

  useEffect(() => {
    stateRef.current.plants = plants;
    // Ensure new plants start sprouting smoothly unless already grown
    for (const p of plants) {
      if (!stateRef.current.growthMap.has(p.id)) {
        stateRef.current.growthMap.set(p.id, p.growth);
      }
    }
  }, [plants]);

  useEffect(() => {
    stateRef.current.environment = environment;
  }, [environment]);

  useEffect(() => {
    stateRef.current.isPaused = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const canvas = canvasRefExternal.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(320, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Initialize ambient particles
    if (stateRef.current.particles.length === 0) {
      const initParticles: Particle[] = [];
      for (let i = 0; i < 24; i++) {
        initParticles.push({
          x: Math.random(),
          y: 0.45 + Math.random() * 0.48,
          vx: (Math.random() - 0.5) * 0.0004,
          vy: (Math.random() - 0.5) * 0.0003,
          size: 2 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2,
          kind: i < 14 ? 'firefly' : i < 19 ? 'butterfly' : 'pollen',
          color: i < 14 ? '#F6E27A' : i < 19 ? '#F7C948' : '#E9F2E4',
        });
      }
      stateRef.current.particles = initParticles;
    }

    let animId = 0;
    let lastTs = performance.now();

    const getHorizonY = (x: number, w: number, h: number) => {
      const normX = x / w;
      return h * 0.56 + Math.sin(normX * Math.PI * 1.6 + 0.6) * (h * 0.032);
    };

    const getWaterBounds = (w: number, h: number) => {
      const top = h * 0.72;
      const bottom = h * 0.80;
      return { top, bottom, mid: (top + bottom) * 0.5, width: w };
    };

    const drawPlant = (
      p: PlantInstance,
      growth: number,
      t: number,
      windFactor: number,
      nightFactor: number
    ) => {
      const baseX = p.xRatio * width;
      const groundTop = height * 0.58;
      const groundBottom = height * 0.94;
      const baseY = lerp(groundTop, groundBottom, p.depth);

      // Perspective scale based on depth
      const depthScale = lerp(0.62, 1.18, p.depth) * p.scale;
      const g = Math.max(0.08, Math.min(1, growth));
      const sway =
        Math.sin(t * (1.1 + windFactor * 1.4) + p.seed) *
        (0.02 + windFactor * 0.085) *
        g;

      ctx.save();
      ctx.translate(baseX, baseY);

      // Subtle ground shadow
      ctx.fillStyle = nightFactor > 0.5 ? 'rgba(6, 14, 11, 0.35)' : 'rgba(20, 38, 26, 0.16)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 24 * depthScale * g, 6 * depthScale * g, 0, 0, Math.PI * 2);
      ctx.fill();

      const shadeDarken = nightFactor * 0.38;

      if (p.species === 'ipe') {
        const treeH = 128 * depthScale * g;
        ctx.rotate(sway * 0.55);

        // Trunk
        ctx.strokeStyle = shadeDarken > 0.2 ? '#2B241E' : '#4C3D31';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(2, 7.5 * depthScale * g);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        const midX = (seeded(p.seed) - 0.5) * 14 * depthScale;
        ctx.quadraticCurveTo(midX, -treeH * 0.48, midX * 0.4, -treeH * 0.78);
        ctx.stroke();

        // Branches
        const branches = [
          { angle: -0.62, len: treeH * 0.42 },
          { angle: 0.54, len: treeH * 0.44 },
          { angle: -0.14, len: treeH * 0.48 },
        ];

        const topX = midX * 0.4;
        const topY = -treeH * 0.76;

        branches.forEach((b, idx) => {
          const bSway = sway * (0.4 + idx * 0.15);
          const endX = topX + Math.sin(b.angle + bSway) * b.len;
          const endY = topY - Math.cos(b.angle + bSway) * b.len * 0.82;

          ctx.strokeStyle = shadeDarken > 0.2 ? '#2B241E' : '#4C3D31';
          ctx.lineWidth = Math.max(1.5, 3.6 * depthScale * g);
          ctx.beginPath();
          ctx.moveTo(topX, topY);
          ctx.quadraticCurveTo(
            lerp(topX, endX, 0.5),
            lerp(topY, endY, 0.35),
            endX,
            endY
          );
          ctx.stroke();

          // Golden blossom clusters
          if (g > 0.35) {
            const clusterG = Math.min(1, (g - 0.35) / 0.65);
            const clusterCount = 7;
            for (let c = 0; c < clusterCount; c++) {
              const ca = (c / clusterCount) * Math.PI * 2 + p.seed;
              const cr = (8 + seeded(p.seed + c * 3) * 16) * depthScale * clusterG;
              const cx = endX + Math.cos(ca) * cr;
              const cy = endY + Math.sin(ca) * cr * 0.72;
              const r = (9 + seeded(p.seed + c * 7) * 8) * depthScale * clusterG;

              ctx.fillStyle =
                c % 3 === 0
                  ? nightFactor > 0.5
                    ? '#8F7122'
                    : '#E8A812'
                  : c % 2 === 0
                  ? nightFactor > 0.5
                    ? '#A8862B'
                    : '#F6CA3D'
                  : nightFactor > 0.5
                  ? '#6E561B'
                  : '#D48C0E';
              ctx.beginPath();
              ctx.arc(cx, cy, r, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        });
      } else if (p.species === 'araucaria') {
        const treeH = 162 * depthScale * g;
        ctx.rotate(sway * 0.38);

        // Straight pine trunk
        ctx.strokeStyle = nightFactor > 0.5 ? '#26201C' : '#46372C';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(2.5, 8.2 * depthScale * g);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -treeH * 0.92);
        ctx.stroke();

        // Candelabra upper whorls
        const whorls = [
          { y: -treeH * 0.64, span: 38 * depthScale * g, rise: 14 * depthScale * g },
          { y: -treeH * 0.78, span: 54 * depthScale * g, rise: 22 * depthScale * g },
          { y: -treeH * 0.9, span: 64 * depthScale * g, rise: 24 * depthScale * g },
        ];

        whorls.forEach((wItem, wi) => {
          [-1, 1].forEach((dir) => {
            const tipX = dir * wItem.span + sway * 16 * depthScale;
            const tipY = wItem.y - wItem.rise;

            ctx.strokeStyle = nightFactor > 0.5 ? '#26201C' : '#46372C';
            ctx.lineWidth = Math.max(1.4, (3 - wi * 0.4) * depthScale * g);
            ctx.beginPath();
            ctx.moveTo(0, wItem.y);
            ctx.quadraticCurveTo(dir * wItem.span * 0.55, wItem.y + 4, tipX, tipY);
            ctx.stroke();

            // Needle pad crown
            if (g > 0.25) {
              const padR = (15 + wi * 3) * depthScale * g;
              ctx.fillStyle =
                nightFactor > 0.5
                  ? '#1A3E2D'
                  : wi % 2 === 0
                  ? '#255B3F'
                  : '#2E6E4D';
              ctx.beginPath();
              ctx.ellipse(tipX, tipY - 3, padR * 1.35, padR * 0.58, dir * -0.1, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        });

        // Crown apex
        if (g > 0.4) {
          ctx.fillStyle = nightFactor > 0.5 ? '#1B4130' : '#2A6748';
          ctx.beginPath();
          ctx.ellipse(0, -treeH * 0.96, 26 * depthScale * g, 10 * depthScale * g, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.species === 'bromelia') {
        const size = 34 * depthScale * g;
        const leafAngles = [-1.05, -0.68, -0.32, 0.32, 0.68, 1.05];

        leafAngles.forEach((ang, idx) => {
          const lSway = sway * (0.6 + (idx % 2) * 0.25);
          const tipX = Math.sin(ang + lSway) * size * 1.15;
          const tipY = -Math.cos(ang * 0.65) * size * 0.72;

          ctx.fillStyle =
            nightFactor > 0.5
              ? idx % 2 === 0
                ? '#1E4632'
                : '#285A41'
              : idx % 2 === 0
              ? '#2B6E4A'
              : '#3A855C';
          ctx.beginPath();
          ctx.moveTo(-3 * depthScale, 0);
          ctx.quadraticCurveTo(tipX * 0.48, tipY * 1.25, tipX, tipY);
          ctx.quadraticCurveTo(tipX * 0.42, tipY * 0.6, 3 * depthScale, 0);
          ctx.closePath();
          ctx.fill();
        });

        // Coral flower spike
        if (g > 0.42) {
          const spikeH = size * 1.05 * ((g - 0.42) / 0.58);
          ctx.strokeStyle = nightFactor > 0.5 ? '#7E352B' : '#B84537';
          ctx.lineWidth = Math.max(1.8, 3 * depthScale);
          ctx.beginPath();
          ctx.moveTo(0, -2);
          ctx.lineTo(sway * 10, -spikeH);
          ctx.stroke();

          ctx.fillStyle = nightFactor > 0.5 ? '#9E3E32' : '#E05745';
          ctx.beginPath();
          ctx.ellipse(
            sway * 10,
            -spikeH,
            5.5 * depthScale * g,
            10 * depthScale * g,
            sway * 0.5,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      } else {
        // Samambaia-nativa (Arching fern fronds)
        const frondCount = 5;
        for (let f = 0; f < frondCount; f++) {
          const spread = (f - 2) * 0.36;
          const frondLen = (44 - Math.abs(f - 2) * 6) * depthScale * g;
          const fSway = sway * (0.8 + (f % 2) * 0.25);

          ctx.save();
          ctx.rotate(spread + fSway);

          ctx.strokeStyle = nightFactor > 0.5 ? '#1B422E' : '#2C6B47';
          ctx.lineWidth = Math.max(1.2, 2 * depthScale);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(spread * 18, -frondLen * 0.72, spread * 34, -frondLen);
          ctx.stroke();

          // Leaflets along frond
          const pairs = 7;
          for (let j = 1; j <= pairs; j++) {
            const frac = j / (pairs + 1);
            const lx = lerp(0, spread * 34, frac);
            const ly = lerp(0, -frondLen, Math.pow(frac, 0.88));
            const pinnaLen = (1 - frac * 0.55) * 11 * depthScale * g;

            ctx.fillStyle = nightFactor > 0.5 ? '#235339' : '#3C875A';
            ctx.beginPath();
            ctx.ellipse(lx - pinnaLen * 0.45, ly, pinnaLen * 0.65, 2.3 * depthScale, -0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(lx + pinnaLen * 0.45, ly, pinnaLen * 0.65, 2.3 * depthScale, 0.35, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const s = stateRef.current;
      const env = s.environment;

      if (!s.isPaused && !prefersReducedMotion) {
        s.time += dt;
      }

      // Smooth palette transition
      const targetPal = PALETTES[env.timeOfDay];
      const pal = s.currentPalette;
      const blend = 1 - Math.exp(-dt * 2.8);
      pal.top = lerpRgb(pal.top, targetPal.top, blend);
      pal.mid = lerpRgb(pal.mid, targetPal.mid, blend);
      pal.horizon = lerpRgb(pal.horizon, targetPal.horizon, blend);
      pal.hillFar = lerpRgb(pal.hillFar, targetPal.hillFar, blend);
      pal.hillMid = lerpRgb(pal.hillMid, targetPal.hillMid, blend);
      pal.hillNear = lerpRgb(pal.hillNear, targetPal.hillNear, blend);
      pal.water = lerpRgb(pal.water, targetPal.water, blend);
      pal.starAlpha = lerp(pal.starAlpha, targetPal.starAlpha, blend);
      pal.fireflyAlpha = lerp(pal.fireflyAlpha, targetPal.fireflyAlpha, blend);
      pal.celestialY = lerp(pal.celestialY, targetPal.celestialY, blend);

      const sunDim = 0.55 + (env.sunlight / 100) * 0.45;
      const nightFactor = pal.fireflyAlpha;
      const windFactor = env.windSpeed / 40;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.68);
      skyGrad.addColorStop(0, rgbStr(pal.top.map((v) => v * sunDim) as [number, number, number]));
      skyGrad.addColorStop(0.55, rgbStr(pal.mid.map((v) => v * sunDim) as [number, number, number]));
      skyGrad.addColorStop(1, rgbStr(pal.horizon));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Stars
      if (pal.starAlpha > 0.03) {
        for (const st of s.stars) {
          const twinkle = 0.6 + 0.4 * Math.sin(s.time * 1.8 + st.phase);
          ctx.fillStyle = `rgba(246, 250, 244, ${pal.starAlpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(st.x * width, st.y * height, st.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Sun or Moon
      const celestialX = env.timeOfDay === 'amanhecer' ? width * 0.72 : env.timeOfDay === 'entardecer' ? width * 0.28 : width * 0.56;
      const celestialY = height * pal.celestialY;
      const sunRadius = env.timeOfDay === 'noite' ? 22 : 30;

      const glowGrad = ctx.createRadialGradient(
        celestialX,
        celestialY,
        sunRadius * 0.4,
        celestialX,
        celestialY,
        sunRadius * 4.5
      );
      if (env.timeOfDay === 'noite') {
        glowGrad.addColorStop(0, 'rgba(228, 240, 242, 0.42)');
        glowGrad.addColorStop(1, 'rgba(228, 240, 242, 0)');
      } else {
        glowGrad.addColorStop(0, `rgba(255, 242, 200, ${0.52 * (env.sunlight / 100)})`);
        glowGrad.addColorStop(1, 'rgba(255, 232, 180, 0)');
      }
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(celestialX, celestialY, sunRadius * 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = env.timeOfDay === 'noite' ? '#EEF4F2' : '#FFF4D2';
      ctx.beginPath();
      ctx.arc(celestialX, celestialY, sunRadius, 0, Math.PI * 2);
      ctx.fill();

      // 4. Distant mountain ridge
      ctx.fillStyle = rgbStr(pal.hillFar);
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 24) {
        const y =
          height * 0.49 +
          Math.sin((x / width) * Math.PI * 2.2 + 0.4) * (height * 0.042) +
          Math.cos((x / width) * Math.PI * 5.1) * (height * 0.012);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Drifting valley mist
      const mistOffset = (s.time * (6 + env.windSpeed * 0.8)) % width;
      const mistAlpha = env.timeOfDay === 'amanhecer' ? 0.22 : env.rainIntensity > 30 ? 0.24 : 0.1;
      const mistGrad = ctx.createLinearGradient(0, height * 0.46, 0, height * 0.62);
      mistGrad.addColorStop(0, `rgba(242, 246, 244, 0)`);
      mistGrad.addColorStop(0.5, `rgba(242, 246, 244, ${mistAlpha})`);
      mistGrad.addColorStop(1, `rgba(242, 246, 244, 0)`);
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, height * 0.46, width, height * 0.16);
      // Soft mist cloud bands
      ctx.fillStyle = `rgba(244, 248, 246, ${mistAlpha * 0.55})`;
      for (let m = -1; m <= 2; m++) {
        const mx = ((mistOffset + m * (width * 0.48)) % (width * 1.4)) - width * 0.2;
        ctx.beginPath();
        ctx.ellipse(mx, height * 0.54, width * 0.22, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Midground rolling hill
      ctx.fillStyle = rgbStr(pal.hillMid);
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 20) {
        ctx.lineTo(x, getHorizonY(x, width, height));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // 6. Foreground meadow
      ctx.fillStyle = rgbStr(pal.hillNear);
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 20) {
        const y =
          height * 0.65 +
          Math.sin((x / width) * Math.PI * 1.3 + 2.1) * (height * 0.024);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // 7. Tranquil water stream
      const water = getWaterBounds(width, height);
      const waterGrad = ctx.createLinearGradient(0, water.top, 0, water.bottom);
      waterGrad.addColorStop(0, rgbStr(pal.water, 0.85));
      waterGrad.addColorStop(1, rgbStr(pal.water.map((v) => v * 0.84) as [number, number, number], 0.95));
      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.moveTo(0, water.top + Math.sin(0) * 5);
      for (let x = 0; x <= width; x += 24) {
        ctx.lineTo(x, water.top + Math.sin((x / width) * 6 + 0.5) * 5);
      }
      for (let x = width; x >= 0; x -= 24) {
        ctx.lineTo(x, water.bottom + Math.cos((x / width) * 5) * 6);
      }
      ctx.closePath();
      ctx.fill();

      // Shimmering reflection lines on water
      ctx.strokeStyle =
        env.timeOfDay === 'noite'
          ? 'rgba(220, 238, 240, 0.25)'
          : 'rgba(255, 250, 230, 0.34)';
      ctx.lineWidth = 1.2;
      for (let r = 0; r < 6; r++) {
        const rx = ((celestialX + Math.sin(s.time * 1.4 + r) * 26) % width);
        const ry = lerp(water.top + 6, water.bottom - 5, r / 6);
        const rw = 16 + Math.sin(s.time * 2 + r) * 10;
        ctx.beginPath();
        ctx.moveTo(rx - rw, ry);
        ctx.lineTo(rx + rw, ry);
        ctx.stroke();
      }

      // 8. Rain ripples on water
      if (!s.isPaused && env.rainIntensity > 8 && Math.random() < env.rainIntensity / 130) {
        s.ripples.push({
          x: Math.random() * width,
          y: lerp(water.top + 4, water.bottom - 4, Math.random()),
          radius: 1,
          maxRadius: 10 + Math.random() * 14,
          alpha: 0.55,
        });
      }

      for (let i = s.ripples.length - 1; i >= 0; i--) {
        const rp = s.ripples[i];
        if (!s.isPaused) {
          rp.radius += dt * 18;
          rp.alpha -= dt * 0.65;
        }
        if (rp.alpha <= 0 || rp.radius >= rp.maxRadius) {
          s.ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(235, 245, 245, ${rp.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.radius, rp.radius * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 9. Sort plants back-to-front by depth and draw
      const sortedPlants = [...s.plants].sort((a, b) => a.depth - b.depth);
      for (const p of sortedPlants) {
        let g = s.growthMap.get(p.id) ?? p.growth;
        if (!s.isPaused && g < 1) {
          g = Math.min(1, g + dt * 0.48);
          s.growthMap.set(p.id, g);
        }
        drawPlant(p, g, s.time, windFactor, nightFactor);
      }

      // 10. Ambient particles (fireflies at night/dusk, butterflies & pollen by day)
      for (const pt of s.particles) {
        if (!s.isPaused && !prefersReducedMotion) {
          pt.x += (pt.vx + windFactor * 0.0008) * (dt * 60);
          pt.y += pt.vy * (dt * 60) + Math.sin(s.time * 2 + pt.phase) * 0.0004;

          // Subtle firefly attraction toward cursor
          if (pt.kind === 'firefly' && pointerRef.current.active && pal.fireflyAlpha > 0.2) {
            const px = pointerRef.current.x / width;
            const py = pointerRef.current.y / height;
            const dx = px - pt.x;
            const dy = py - pt.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 0.25 && dist > 0.02) {
              pt.x += dx * 0.012;
              pt.y += dy * 0.012;
            }
          }

          if (pt.x > 1.05) pt.x = -0.04;
          if (pt.x < -0.05) pt.x = 1.04;
          if (pt.y > 0.94) pt.y = 0.52;
          if (pt.y < 0.42) pt.y = 0.88;
        }

        const sx = pt.x * width;
        const sy = pt.y * height;

        if (pt.kind === 'firefly' && pal.fireflyAlpha > 0.08) {
          const pulse = 0.45 + 0.55 * Math.sin(s.time * 3.1 + pt.phase);
          const alpha = pal.fireflyAlpha * pulse;
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, pt.size * 5);
          glow.addColorStop(0, `rgba(246, 232, 128, ${alpha})`);
          glow.addColorStop(1, 'rgba(246, 232, 128, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx, sy, pt.size * 5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 250, 205, ${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, pt.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.kind === 'butterfly' && pal.fireflyAlpha < 0.45 && env.rainIntensity < 40) {
          const wing = Math.abs(Math.sin(s.time * 9 + pt.phase));
          ctx.save();
          ctx.translate(sx, sy);
          ctx.fillStyle = 'rgba(245, 202, 74, 0.88)';
          ctx.beginPath();
          ctx.ellipse(-2.5 * wing, 0, 3.2 * wing + 0.8, 2.2, -0.3, 0, Math.PI * 2);
          ctx.ellipse(2.5 * wing, 0, 3.2 * wing + 0.8, 2.2, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (pt.kind === 'pollen') {
          ctx.fillStyle = `rgba(240, 246, 232, ${0.35 - pal.fireflyAlpha * 0.2})`;
          ctx.beginPath();
          ctx.arc(sx, sy, pt.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 11. Rain streaks
      const targetRainCount = Math.floor((env.rainIntensity / 100) * 160);
      while (s.rain.length < targetRainCount) {
        s.rain.push({
          x: Math.random() * width * 1.2 - width * 0.1,
          y: Math.random() * height,
          len: 10 + Math.random() * 14,
          speed: 380 + Math.random() * 240,
          alpha: 0.22 + Math.random() * 0.28,
        });
      }
      if (s.rain.length > targetRainCount) {
        s.rain.length = targetRainCount;
      }

      if (s.rain.length > 0) {
        const windDx = windFactor * 95;
        ctx.lineWidth = 1;
        for (const drop of s.rain) {
          if (!s.isPaused && !prefersReducedMotion) {
            drop.y += drop.speed * dt;
            drop.x += windDx * dt;
            if (drop.y > height) {
              drop.y = -20;
              drop.x = Math.random() * width * 1.2 - width * 0.1;
            }
          }
          ctx.strokeStyle = `rgba(218, 234, 240, ${drop.alpha})`;
          ctx.beginPath();
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x + windDx * 0.03, drop.y + drop.len);
          ctx.stroke();
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [canvasRefExternal]);

  const computePlantCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRefExternal.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const xRatio = Math.max(0.05, Math.min(0.95, x / rect.width));
    const yRatio = y / rect.height;

    // Ground band is 0.58 to 0.94 (avoid planting directly inside the water stream 0.72..0.80? Allow banks!)
    const valid = yRatio >= 0.56 && yRatio <= 0.95;
    const depth = Math.max(0.05, Math.min(0.98, (yRatio - 0.58) / 0.36));
    return { x, y, xRatio, depth, valid };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const coords = computePlantCoords(e.clientX, e.clientY);
    if (!coords) return;
    pointerRef.current = { x: coords.x, y: coords.y, active: true };
    setHoverHint({ x: coords.x, y: coords.y, valid: coords.valid });
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    setHoverHint(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = computePlantCoords(e.clientX, e.clientY);
    if (!coords) return;
    // If user clicks slightly above horizon, snap gently to top hillside so every click feels rewarding
    const depth = coords.valid ? coords.depth : 0.14;
    onPlantAt(coords.xRatio, depth);
  };

  const activeSpecies = SPECIES_CATALOG.find((sp) => sp.id === selectedSpecies);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] overflow-hidden rounded-xl border border-[#DCE2DC] bg-[#1D352B] select-none"
    >
      <canvas
        ref={canvasRefExternal}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        className="block w-full h-full cursor-crosshair"
        aria-label="Paisagem digital interativa. Clique no terreno para plantar espécies nativas."
      />

      {/* Subtle planting reticle on hover */}
      {hoverHint && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150"
          style={{ left: hoverHint.x, top: hoverHint.y }}
        >
          <div className="flex flex-col items-center gap-1.5">
            <span className="h-4 w-4 rounded-full border-2 border-white/90 bg-white/15 shadow-sm" />
            <span className="rounded bg-[#14241B]/80 px-2 py-0.5 text-[11px] font-medium text-white whitespace-nowrap backdrop-blur-xs">
              Plantar {activeSpecies?.name}
            </span>
          </div>
        </div>
      )}

      {/* Quiet bottom-left canvas interaction caption */}
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-[#14241B]/72 px-3 py-1.5 text-xs text-white/95 backdrop-blur-xs">
        Clique no solo ou nas colinas para plantar · {plants.length}{' '}
        {plants.length === 1 ? 'planta no santuário' : 'plantas no santuário'}
      </div>
    </div>
  );
};
