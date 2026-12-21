interface Point {
  x: number;
  y: number;
  z: number;
}

interface Frame {
  transform: string;
  depth: number;
  opacity: number;
  center: { x: number; y: number };
}

const cameraRadius = 14.4;
const wallHeight = 4.5;
const eyeY = 2.1;
const posterCenterY = 2.08;
const planeWidth = 160;
const planeHeight = 240;

function wrap(value: number, period: number) {
  return ((value % period) + period) % period;
}

function walls(
  width: number,
  height: number,
  focal: number,
  horizon: number,
  yaw: number,
  innerRadius: number,
  outerRadius: number,
) {
  const floor: string[] = [];
  const ceiling: string[] = [];
  const inner: string[] = [];
  const innerTop: string[] = [];
  const sampleCount = 96;
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);

  // Trace the same horizontal camera rays used by the hanging frames.
  for (let sample = 0; sample <= sampleCount; sample++) {
    const x = (width * sample) / sampleCount;
    const slope = (x - width / 2) / focal;
    const rayX = sinYaw + slope * cosYaw;
    const rayZ = cosYaw - slope * sinYaw;
    const a = rayX * rayX + rayZ * rayZ;
    const b = cameraRadius * rayX;
    const outerHit =
      (-b + Math.sqrt(b * b - a * (cameraRadius ** 2 - outerRadius ** 2))) / a;
    const innerDiscriminant =
      b * b - a * (cameraRadius ** 2 - innerRadius ** 2);
    const hitsInner = b < 0 && innerDiscriminant >= 0;
    const depth = hitsInner
      ? (-b - Math.sqrt(innerDiscriminant)) / a
      : outerHit;
    const bottom = Math.min(height, horizon + (focal * eyeY) / depth);
    const top = Math.max(0, horizon - (focal * (wallHeight - eyeY)) / depth);
    const floorPoint = `${x.toFixed(1)} ${bottom.toFixed(1)}`;
    const ceilingPoint = `${x.toFixed(1)} ${top.toFixed(1)}`;
    floor.push(floorPoint);
    ceiling.push(ceilingPoint);
    if (hitsInner) {
      inner.push(floorPoint);
      innerTop.push(ceilingPoint);
    }
  }

  return {
    floor: `M${floor.join(" L")} V${height} H0 Z`,
    ceiling: `M${ceiling.join(" L")} V0 H0 Z`,
    innerWall: inner.length
      ? `M${inner.join(" L")} L${innerTop.reverse().join(" L")} Z`
      : "",
  };
}

/**
 * Lay out 160 × 240 DOM mounts with their transform origin at the top left.
 * This projects physical rectangles directly so perspective also applies to
 * borders, artwork and any labels attached beneath a frame.
 */
export function layoutCorridor(
  width: number,
  height: number,
  progress: number,
  total: number,
) {
  const compact = width < 680;
  const yaw = compact ? -0.16 : -0.15;
  const horizon = height * 0.45;
  const focal = compact
    ? Math.min(width * 0.97, height * 1.13)
    : Math.min(width * 0.72, height * 1.22);
  const innerRadius = compact ? 12.94 : 12.28;
  const outerRadius = compact ? 15.95 : 16.9;
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const halfWidth = width / 2;

  function cameraPoint(x: number, z: number, y = 0): Point {
    return {
      x: x * cosYaw - z * sinYaw,
      y,
      z: x * sinYaw + z * cosYaw,
    };
  }

  const tangentRay = cameraPoint(
    -Math.sqrt(cameraRadius ** 2 - innerRadius ** 2) / cameraRadius,
    innerRadius / cameraRadius,
  );
  const innerHorizon = halfWidth + (focal * tangentRay.x) / tangentRay.z;

  const frames = Array.from({ length: total }, (_, index): Frame | null => {
    const isInner = index % 2 === 0;
    const angle =
      (isInner ? (compact ? 0.248 : 0.284) : compact ? 0.246 : 0.217) +
      (wrap(index - progress + 2, total) - 2) * 0.109;
    const sine = Math.sin(angle);
    const cosine = Math.cos(angle);
    const wallRadius = isInner ? innerRadius : outerRadius;
    const mountRadius = wallRadius + (isInner ? 0.035 : -0.035);
    const center = cameraPoint(
      mountRadius * cosine - cameraRadius,
      mountRadius * sine,
      eyeY - posterCenterY,
    );
    const viewerSide = isInner
      ? cameraRadius * cosine - wallRadius
      : wallRadius - cameraRadius * cosine;
    const nearFade = Math.min(1, (center.z - 2.6) / 0.63);
    if (nearFade <= 0 || viewerSide <= 0) return null;

    const direction = isInner ? 1 : -1;
    const pictureAngle = angle + (isInner ? (compact ? -0.24 : -0.13) : 0.15);
    const tangent = cameraPoint(
      -Math.sin(pictureAngle) * direction,
      Math.cos(pictureAngle) * direction,
    );
    const posterHeight = isInner ? 1.71 : 2.18;
    const posterWidth = posterHeight * (planeWidth / planeHeight);
    const horizontalX = tangent.x * (posterWidth / planeWidth);
    const horizontalZ = tangent.z * (posterWidth / planeWidth);
    const verticalY = posterHeight / planeHeight;
    const start = {
      x: center.x - (horizontalX * planeWidth) / 2,
      y: center.y - (verticalY * planeHeight) / 2,
      z: center.z - (horizontalZ * planeWidth) / 2,
    };
    const projectedX = (pointX: number, pointZ: number) =>
      halfWidth + (focal * pointX) / pointZ;
    const left = projectedX(start.x, start.z);
    const right = projectedX(
      start.x + horizontalX * planeWidth,
      start.z + horizontalZ * planeWidth,
    );
    const occlusion = isInner
      ? 1
      : Math.min(1, (left - innerHorizon) / (width * 0.018));
    if (right < 0 || left > width || occlusion <= 0) return null;

    // CSS's homogeneous divide gives the same result as the ray projection.
    const matrix = [
      (focal * horizontalX + halfWidth * horizontalZ) / start.z,
      (horizon * horizontalZ) / start.z,
      0,
      horizontalZ / start.z,
      0,
      (focal * verticalY) / start.z,
      0,
      0,
      0,
      0,
      1,
      0,
      left,
      horizon + (focal * start.y) / start.z,
      0,
      1,
    ];
    return {
      transform: `matrix3d(${matrix.map((part) => part.toFixed(7)).join(",")})`,
      depth: center.z,
      opacity:
        nearFade *
        occlusion *
        Math.min(1, viewerSide * 5) *
        Math.max(0.42, 1 - Math.max(0, center.z - 5) * 0.033),
      center: {
        x: projectedX(center.x, center.z),
        y: horizon + (focal * center.y) / center.z,
      },
    };
  });

  return {
    frames,
    ...walls(width, height, focal, horizon, yaw, innerRadius, outerRadius),
  };
}
