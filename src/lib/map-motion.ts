import { clampToIsland, type MapWorld, type Vec2 } from "@/lib/map-world";

export type MoveInput = { forward: number; strafe: number; run: boolean };
export type CameraBasis = { forward: Vec2; right: Vec2 };

const MIN_PITCH = 0.15;
const MAX_PITCH = 1.15;
const MIN_DISTANCE = 8;
const MAX_DISTANCE = 40;
const DRAG_THRESHOLD = 6;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function cameraBasis(yaw: number): CameraBasis {
  return {
    forward: { x: -Math.sin(yaw) || 0, z: -Math.cos(yaw) || 0 },
    right: { x: Math.cos(yaw) || 0, z: -Math.sin(yaw) || 0 },
  };
}

export function moveOnIsland(
  position: Vec2,
  input: MoveInput,
  yaw: number,
  dt: number,
  radius: number,
  walkSpeed = 6,
  runSpeed = 10,
): Vec2 {
  const basis = cameraBasis(yaw);
  let x = basis.forward.x * input.forward + basis.right.x * input.strafe;
  let z = basis.forward.z * input.forward + basis.right.z * input.strafe;
  const length = Math.hypot(x, z);
  if (length > 1) {
    x /= length;
    z /= length;
  }
  const speed = input.run ? runSpeed : walkSpeed;
  return clampToIsland(position.x + x * speed * dt, position.z + z * speed * dt, radius);
}

export function cameraPosition(
  target: { x: number; y: number; z: number },
  yaw: number,
  pitch: number,
  distance: number,
): { x: number; y: number; z: number } {
  const safePitch = clamp(pitch, MIN_PITCH, MAX_PITCH);
  const safeDistance = clamp(distance, MIN_DISTANCE, MAX_DISTANCE);
  const horizontal = Math.cos(safePitch) * safeDistance;
  return {
    x: target.x + Math.sin(yaw) * horizontal,
    y: target.y + Math.sin(safePitch) * safeDistance,
    z: target.z + Math.cos(yaw) * horizontal,
  };
}

export function stepToward(
  position: Vec2,
  target: Vec2,
  speed: number,
  dt: number,
): { position: Vec2; arrived: boolean } {
  const dx = target.x - position.x;
  const dz = target.z - position.z;
  const distance = Math.hypot(dx, dz);
  const step = speed * dt;
  if (distance <= step || distance < 1e-6) {
    return { position: { x: target.x, z: target.z }, arrived: true };
  }
  return {
    position: { x: position.x + (dx / distance) * step, z: position.z + (dz / distance) * step },
    arrived: false,
  };
}

export function spawnForIndex(world: MapWorld, index: number): { x: number; z: number; heading: number } {
  const pad = world.pads[index];
  if (!pad) return { ...world.spawn };
  const heading = world.pathHeadingAt(pad.t);
  return {
    x: pad.x - Math.sin(heading) * 2.2,
    z: pad.z - Math.cos(heading) * 2.2,
    heading,
  };
}

export function headingTo(from: Vec2, to: Vec2): number {
  return Math.atan2(to.x - from.x, to.z - from.z);
}

export function isDragGesture(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) > DRAG_THRESHOLD;
}
