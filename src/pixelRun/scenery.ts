import { PIXEL_RUN_ENGINE_CONFIG } from "./constants";

/**
 * Helper to draw crisp pixel rectangles snapped to integer pixel coordinates.
 */
function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawDistantHorizonTile(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  groundY: number,
  elapsedTime: number
) {
  // Distant layered forest hills
  const hills = [
    { x: 0, w: 180, h: 132, c: "#043B27" },
    { x: 132, w: 156, h: 156, c: "#064E32" },
    { x: 276, w: 210, h: 126, c: "#043B27" },
    { x: 450, w: 198, h: 162, c: "#064E32" },
    { x: 636, w: 180, h: 138, c: "#043B27" },
    { x: 792, w: 168, h: 150, c: "#064E32" },
  ];

  for (const hill of hills) {
    pxRect(ctx, baseX + hill.x, groundY - hill.h, hill.w, hill.h, hill.c);
    // Crisp stepped ridge highlight
    pxRect(ctx, baseX + hill.x + 12, groundY - hill.h, hill.w - 24, 4, "#0B6640");
  }

  // Pixel Waterfall on Horizon (seamlessly repeats with tile)
  const wfX = baseX + 760;
  pxRect(ctx, wfX, groundY - 170, 46, 170, "#008BB5");
  pxRect(ctx, wfX + 10, groundY - 170, 18, 170, "#00D9FF");

  // Animated waterfall foam streaks
  const drop = Math.floor((elapsedTime * 55) % 48);
  pxRect(ctx, wfX + 14, groundY - 160 + drop, 6, 26, "#E0F2FE");
  pxRect(ctx, wfX + 24, groundY - 110 + ((drop + 22) % 48), 5, 22, "#E0F2FE");
  pxRect(ctx, wfX - 12, groundY - 10, 74, 10, "#00D9FF");
  pxRect(ctx, wfX - 4, groundY - 14, 52, 4, "#E0F2FE");
}

function drawMidgroundForestTile(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  groundY: number,
  elapsedTime: number
) {
  // Tree 1: Tall Brazilian Rainforest Canopy + Hanging Pixel Vine
  const t1 = baseX + 54;
  pxRect(ctx, t1 + 36, groundY - 138, 22, 138, "#78350F");
  pxRect(ctx, t1 + 42, groundY - 134, 10, 134, "#B45309");
  pxRect(ctx, t1, groundY - 196, 102, 42, "#168447");
  pxRect(ctx, t1 + 14, groundY - 220, 74, 30, "#39E75F");
  pxRect(ctx, t1 + 28, groundY - 234, 44, 18, "#A3FF12");
  // Hanging vine
  pxRect(ctx, t1 + 88, groundY - 154, 6, 44, "#39E75F");
  pxRect(ctx, t1 + 92, groundY - 120, 6, 12, "#A3FF12");

  // Solar Panel Station (Placas Solares)
  const sp = baseX + 265;
  pxRect(ctx, sp + 26, groundY - 40, 10, 40, "#475569");
  pxRect(ctx, sp, groundY - 64, 64, 28, "#022B1D");
  pxRect(ctx, sp + 4, groundY - 60, 56, 20, "#0369A1");
  pxRect(ctx, sp + 10, groundY - 56, 12, 12, "#00D9FF");
  pxRect(ctx, sp + 26, groundY - 56, 12, 12, "#00D9FF");
  pxRect(ctx, sp + 42, groundY - 56, 12, 12, "#00D9FF");

  // Tree 2: Mid Canopy
  const t2 = baseX + 410;
  pxRect(ctx, t2 + 26, groundY - 114, 18, 114, "#78350F");
  pxRect(ctx, t2, groundY - 164, 78, 36, "#168447");
  pxRect(ctx, t2 + 12, groundY - 186, 54, 26, "#39E75F");
  pxRect(ctx, t2 + 24, groundY - 196, 30, 12, "#A3FF12");

  // Palm / Fronds
  const palm = baseX + 580;
  pxRect(ctx, palm + 28, groundY - 126, 16, 126, "#92400E");
  pxRect(ctx, palm - 16, groundY - 142, 48, 12, "#39E75F");
  pxRect(ctx, palm + 40, groundY - 146, 48, 12, "#39E75F");
  pxRect(ctx, palm - 6, groundY - 156, 38, 10, "#A3FF12");
  pxRect(ctx, palm + 38, groundY - 156, 38, 10, "#A3FF12");

  // Environmental Sensor Tower (Torre Sensor)
  const st = baseX + 740;
  pxRect(ctx, st + 18, groundY - 96, 12, 96, "#64748B");
  pxRect(ctx, st + 8, groundY - 18, 32, 18, "#064E32");
  pxRect(ctx, st + 4, groundY - 72, 40, 22, "#022B1D");
  pxRect(ctx, st + 8, groundY - 68, 32, 14, "#00D9FF");
  pxRect(ctx, st + 22, groundY - 114, 4, 18, "#94A3B8");
  const blink = Math.floor(elapsedTime * 2) % 2 === 0;
  pxRect(ctx, st + 19, groundY - 120, 10, 6, blink ? "#A3FF12" : "#168447");

  // Tropical Bush Cluster
  const bush = baseX + 860;
  pxRect(ctx, bush, groundY - 38, 68, 38, "#064E32");
  pxRect(ctx, bush + 8, groundY - 50, 52, 22, "#168447");
  pxRect(ctx, bush + 18, groundY - 56, 28, 12, "#39E75F");
}

function drawGroundTile(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  groundY: number,
  groundHeight: number
) {
  const tileW = 192;

  // Bright Pixel Turf Strip
  pxRect(ctx, baseX, groundY, tileW, 10, "#39E75F");
  pxRect(ctx, baseX, groundY + 10, tileW, 10, "#168447");
  pxRect(ctx, baseX, groundY + 20, tileW, groundHeight - 20, "#022B1D");

  // Grass tufts along top edge
  pxRect(ctx, baseX + 16, groundY - 4, 10, 4, "#A3FF12");
  pxRect(ctx, baseX + 68, groundY - 4, 14, 4, "#39E75F");
  pxRect(ctx, baseX + 130, groundY - 4, 10, 4, "#A3FF12");

  // Stepped soil texture blocks
  pxRect(ctx, baseX + 24, groundY + 12, 16, 4, "#0A5C39");
  pxRect(ctx, baseX + 94, groundY + 14, 22, 4, "#0A5C39");
  pxRect(ctx, baseX + 152, groundY + 12, 14, 4, "#0A5C39");

  // Underground Glowing Digital Roots / Circuits
  pxRect(ctx, baseX + 12, groundY + 34, 72, 4, "rgba(0, 217, 255, 0.55)");
  pxRect(ctx, baseX + 84, groundY + 34, 6, 22, "rgba(0, 217, 255, 0.55)");
  pxRect(ctx, baseX + 79, groundY + 54, 16, 10, "rgba(163, 255, 18, 0.72)");

  pxRect(ctx, baseX + 114, groundY + 48, 64, 4, "rgba(57, 231, 95, 0.52)");
  pxRect(ctx, baseX + 140, groundY + 32, 6, 18, "rgba(57, 231, 95, 0.52)");
  pxRect(ctx, baseX + 135, groundY + 26, 16, 8, "rgba(0, 217, 255, 0.65)");
}

/**
 * Renders an endless, gap-free multi-layer parallax Pixel Art rainforest onto the Canvas.
 */
export function renderInfiniteScenery(
  ctx: CanvasRenderingContext2D,
  worldScrollPx: number,
  elapsedTime: number
) {
  const { stageWidth: width, stageHeight: height, groundY } =
    PIXEL_RUN_ENGINE_CONFIG;
  const groundHeight = height - groundY;

  // Layer 0: Twilight Rainforest Sky Bands
  pxRect(ctx, 0, 0, width, 128, "#032E24");
  pxRect(ctx, 0, 128, width, 110, "#064E32");
  pxRect(ctx, 0, 238, width, groundY - 238, "#0A5C39");

  // Slow-drifting pixel stars & energy nodes
  const starOffset = ((worldScrollPx * 0.05) % width + width) % width;
  const stars = [
    { x: 64, y: 24, c: "#00D9FF" },
    { x: 186, y: 46, c: "#A3FF12" },
    { x: 320, y: 20, c: "#00D9FF" },
    { x: 492, y: 42, c: "#A3FF12" },
    { x: 660, y: 26, c: "#00D9FF" },
    { x: 840, y: 50, c: "#39E75F" },
  ];
  for (const star of stars) {
    const sx = ((star.x - starOffset) % width + width) % width;
    pxRect(ctx, sx, star.y, 4, 4, star.c);
  }

  // Pixel Sun / Energy Core
  pxRect(ctx, 770, 34, 44, 44, "rgba(163, 255, 18, 0.16)");
  pxRect(ctx, 780, 44, 24, 24, "#A3FF12");

  // Layer 1: Distant Hills & Waterfall (0.18x speed, seamless 960px wrap)
  const tileW = 960;
  const farOffset = ((worldScrollPx * 0.18) % tileW + tileW) % tileW;
  const farX0 = -Math.round(farOffset);
  drawDistantHorizonTile(ctx, farX0, groundY, elapsedTime);
  drawDistantHorizonTile(ctx, farX0 + tileW, groundY, elapsedTime);

  // Layer 2: Midground Rainforest Trees, Vines, Solar Panels & Towers (0.48x speed)
  const midOffset = ((worldScrollPx * 0.48) % tileW + tileW) % tileW;
  const midX0 = -Math.round(midOffset);
  drawMidgroundForestTile(ctx, midX0, groundY, elapsedTime);
  drawMidgroundForestTile(ctx, midX0 + tileW, groundY, elapsedTime);

  // Layer 3: Foreground Seamless Endless Ground Track (1.0x speed, 192px tile)
  const groundTileW = 192;
  const groundOffset = ((worldScrollPx * 1.0) % groundTileW + groundTileW) % groundTileW;
  const startGroundX = -Math.round(groundOffset);
  for (let x = startGroundX; x < width + groundTileW; x += groundTileW) {
    drawGroundTile(ctx, x, groundY, groundHeight);
  }
}
