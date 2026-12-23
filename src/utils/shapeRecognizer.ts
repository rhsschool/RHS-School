import { Point, ShapeKind } from '../types/whiteboard';

export interface RecognizedShape {
  shape: ShapeKind;
  x: number;
  y: number;
  width: number;
  height: number;
}

function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function getBounds(points: Point[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

function perpendicularDistance(pt: Point, lineStart: Point, lineEnd: Point): number {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  if (dx === 0 && dy === 0) return distance(pt, lineStart);
  const t = ((pt.x - lineStart.x) * dx + (pt.y - lineStart.y) * dy) / (dx * dx + dy * dy);
  const projX = lineStart.x + t * dx;
  const projY = lineStart.y + t * dy;
  return Math.hypot(pt.x - projX, pt.y - projY);
}

function rdpSimplify(points: Point[], epsilon: number): Point[] {
  if (points.length < 3) return points;
  let maxDist = 0;
  let index = 0;
  const end = points.length - 1;
  for (let i = 1; i < end; i++) {
    const d = perpendicularDistance(points[i], points[0], points[end]);
    if (d > maxDist) {
      index = i;
      maxDist = d;
    }
  }
  if (maxDist > epsilon) {
    const left = rdpSimplify(points.slice(0, index + 1), epsilon);
    const right = rdpSimplify(points.slice(index), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [points[0], points[end]];
}

export function recognizeAutoShape(points: Point[]): RecognizedShape | null {
  if (points.length < 6) return null;
  const bounds = getBounds(points);
  const diag = Math.hypot(bounds.width, bounds.height);
  if (diag < 28) return null;

  let pathLength = 0;
  for (let i = 1; i < points.length; i++) {
    pathLength += distance(points[i - 1], points[i]);
  }

  const start = points[0];
  const end = points[points.length - 1];
  const endGap = distance(start, end);

  // 1. Straight line check
  const directDist = distance(start, end);
  if (directDist > diag * 0.72 && pathLength / Math.max(1, directDist) < 1.12) {
    return {
      shape: 'line',
      x: start.x,
      y: start.y,
      width: end.x - start.x,
      height: end.y - start.y,
    };
  }

  // Must be reasonably closed for 2D shapes
  if (endGap > Math.max(48, diag * 0.34)) {
    return null;
  }

  // 2. Circle / Ellipse check: compare radial distance consistency from bounding center
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cy = (bounds.minY + bounds.maxY) / 2;
  const rx = Math.max(8, bounds.width / 2);
  const ry = Math.max(8, bounds.height / 2);

  let normErr = 0;
  for (const p of points) {
    const nx = (p.x - cx) / rx;
    const ny = (p.y - cy) / ry;
    const r = Math.hypot(nx, ny);
    normErr += Math.abs(r - 1);
  }
  const avgRadialError = normErr / points.length;

  // Simplify to count corners
  const simplified = rdpSimplify(points, Math.max(10, diag * 0.065));
  // Remove closing duplicate vertex
  const vertices = simplified.length > 2 && distance(simplified[0], simplified[simplified.length - 1]) < diag * 0.2
    ? simplified.slice(0, -1)
    : simplified;

  if (avgRadialError < 0.16 && vertices.length >= 5) {
    const aspect = bounds.width / Math.max(1, bounds.height);
    if (aspect > 0.78 && aspect < 1.28) {
      const size = (bounds.width + bounds.height) / 2;
      return {
        shape: 'circle',
        x: cx - size / 2,
        y: cy - size / 2,
        width: size,
        height: size,
      };
    }
    return {
      shape: 'ellipse',
      x: bounds.minX,
      y: bounds.minY,
      width: bounds.width,
      height: bounds.height,
    };
  }

  // 3. Triangle check (3 vertices)
  if (vertices.length === 3) {
    return {
      shape: 'triangle',
      x: bounds.minX,
      y: bounds.minY,
      width: bounds.width,
      height: bounds.height,
    };
  }

  // 4. Square / Rectangle check (4 vertices)
  if (vertices.length === 4 || vertices.length === 5) {
    const aspect = bounds.width / Math.max(1, bounds.height);
    if (aspect > 0.84 && aspect < 1.18) {
      const size = (bounds.width + bounds.height) / 2;
      return {
        shape: 'square',
        x: cx - size / 2,
        y: cy - size / 2,
        width: size,
        height: size,
      };
    }
    return {
      shape: 'rectangle',
      x: bounds.minX,
      y: bounds.minY,
      width: bounds.width,
      height: bounds.height,
    };
  }

  // 5. Pentagon / Hexagon fallback
  if (vertices.length === 5) {
    return {
      shape: 'pentagon',
      x: bounds.minX,
      y: bounds.minY,
      width: bounds.width,
      height: bounds.height,
    };
  }

  if (vertices.length === 6) {
    return {
      shape: 'hexagon',
      x: bounds.minX,
      y: bounds.minY,
      width: bounds.width,
      height: bounds.height,
    };
  }

  return null;
}
