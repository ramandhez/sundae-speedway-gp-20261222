// Track geometry, waypoints, road boundaries, boost pads, and item boxes for Sundae Speedway GP

// Centerline control points for a dessert circuit (Chocolate Chip Circuit / Sundae Speedway)
const CONTROL_POINTS = [
  { x: 500, y: 1500 },
  { x: 300, y: 1100 },
  { x: 300, y: 600 },
  { x: 600, y: 300 },
  { x: 1100, y: 300 },
  { x: 1500, y: 500 },
  { x: 1700, y: 900 },
  { x: 1500, y: 1300 },
  { x: 1100, y: 1600 },
  { x: 750, y: 1650 }
];

export const ROAD_WIDTH = 150;

// Generate smooth waypoints by interpolation
function generateWaypoints() {
  const points = [];
  const stepsPerSegment = 20;
  const n = CONTROL_POINTS.length;
  for (let i = 0; i < n; i++) {
    const p0 = CONTROL_POINTS[(i - 1 + n) % n];
    const p1 = CONTROL_POINTS[i];
    const p2 = CONTROL_POINTS[(i + 1) % n];
    const p3 = CONTROL_POINTS[(i + 2) % n];

    for (let t = 0; t < stepsPerSegment; t++) {
      const u = t / stepsPerSegment;
      const tt = u * u;
      const ttt = tt * u;

      // Catmull-Rom spline
      const x = 0.5 * (
        (2 * p1.x) +
        (-p0.x + p2.x) * u +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * tt +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * ttt
      );
      const y = 0.5 * (
        (2 * p1.y) +
        (-p0.y + p2.y) * u +
        (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * tt +
        (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * ttt
      );
      points.push({ x, y });
    }
  }

  // Calculate cumulative distances
  let totalDist = 0;
  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const next = points[(i + 1) % points.length];
    const dx = next.x - curr.x;
    const dy = next.y - curr.y;
    curr.dist = Math.hypot(dx, dy);
    curr.accumDist = totalDist;
    totalDist += curr.dist;
  }
  return { points, totalDist };
}

const trackData = generateWaypoints();
export const WAYPOINTS = trackData.points;
export const TOTAL_TRACK_LENGTH = trackData.totalDist;

// Item boxes placed around the track
export const ITEM_BOX_POSITIONS = [
  { progress: 0.15 },
  { progress: 0.35 },
  { progress: 0.55 },
  { progress: 0.75 },
  { progress: 0.90 }
];

// Boost pads on track
export const BOOST_PAD_POSITIONS = [
  { progress: 0.25 },
  { progress: 0.65 }
];

export const DECORATIONS = [
  { type: 'lollipop', x: 250, y: 1400, color: '#ff1493', stem: '#fff' },
  { type: 'lollipop', x: 200, y: 800, color: '#00ffff', stem: '#fff' },
  { type: 'lollipop', x: 500, y: 200, color: '#ffd700', stem: '#fff' },
  { type: 'lollipop', x: 1300, y: 200, color: '#ff69b4', stem: '#fff' },
  { type: 'lollipop', x: 1800, y: 700, color: '#9400d3', stem: '#fff' },
  { type: 'lollipop', x: 1600, y: 1400, color: '#00ff7f', stem: '#fff' },
  { type: 'lollipop', x: 900, y: 1800, color: '#ff4500', stem: '#fff' },
  { type: 'rock', x: 400, y: 1300, radius: 25, color: '#8b4513' },
  { type: 'rock', x: 250, y: 500, radius: 30, color: '#d2691e' },
  { type: 'rock', x: 700, y: 200, radius: 20, color: '#ffb6c1' },
  { type: 'rock', x: 1400, y: 350, radius: 28, color: '#8b4513' },
  { type: 'rock', x: 1750, y: 1100, radius: 32, color: '#d2691e' },
  { type: 'rock', x: 1300, y: 1650, radius: 24, color: '#4a3525' },
  { type: 'rock', x: 600, y: 1550, radius: 26, color: '#8b4513' },
  { type: 'sprinkle', x: 450, y: 900, color: '#ff69b4', w: 16, h: 6 },
  { type: 'sprinkle', x: 650, y: 500, color: '#00ffff', w: 16, h: 6 },
  { type: 'sprinkle', x: 1000, y: 400, color: '#ffd700', w: 16, h: 6 },
  { type: 'sprinkle', x: 1500, y: 800, color: '#ff1493', w: 16, h: 6 },
  { type: 'sprinkle', x: 1400, y: 1200, color: '#00ff7f', w: 16, h: 6 },
  { type: 'sprinkle', x: 800, y: 1500, color: '#dda0dd', w: 16, h: 6 },
  { type: 'sprinkle', x: 350, y: 1200, color: '#00bfff', w: 16, h: 6 },
  { type: 'sprinkle', x: 1200, y: 1500, color: '#ff4500', w: 16, h: 6 }
];

export function getTrackPoint(progress) {
  const targetDist = ((progress % 1) + 1) % 1 * TOTAL_TRACK_LENGTH;
  let wp = WAYPOINTS[0];
  for (let i = 0; i < WAYPOINTS.length; i++) {
    if (WAYPOINTS[i].accumDist <= targetDist) {
      wp = WAYPOINTS[i];
    } else {
      break;
    }
  }
  return wp;
}

export function getTrackProgress(x, y) {
  let minDist = Infinity;
  let bestIndex = 0;
  let bestProgress = 0;

  for (let i = 0; i < WAYPOINTS.length; i++) {
    const wp = WAYPOINTS[i];
    const d = Math.hypot(wp.x - x, wp.y - y);
    if (d < minDist) {
      minDist = d;
      bestIndex = i;
      bestProgress = wp.accumDist / TOTAL_TRACK_LENGTH;
    }
  }
  return { progress: bestProgress, distanceToCenter: minDist, index: bestIndex };
}

export function isOnRoad(x, y) {
  const info = getTrackProgress(x, y);
  return info.distanceToCenter <= ROAD_WIDTH / 2;
}
