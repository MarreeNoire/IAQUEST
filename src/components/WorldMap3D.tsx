"use client";

import {
  Component,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { createWorld, nearestPad, type MapPad, type MapWorld } from "@/lib/map-world";
import {
  cameraPosition,
  headingTo,
  isDragGesture,
  moveOnIsland,
  spawnForIndex,
  stepToward,
  type MoveInput,
} from "@/lib/map-motion";
import { MapControls } from "@/components/MapControls";
import { MapMinimap } from "@/components/MapMinimap";

export type WorldNodeView = {
  id: string;
  title: string;
  order: number;
  unlocked: boolean;
  completed: boolean;
  isNext: boolean;
};

type WorldMap3DProps = {
  courseSlug: string;
  nodes: WorldNodeView[];
  selected: number;
  onSelect: (index: number) => void;
  onFallback: () => void;
};

// Ciel et brume d'horizon : palette claire de diorama, plus de fond vert sombre.
const SKY = "#D7E9E4";
const SUN_DIRECTION: [number, number, number] = [34, 44, 20];

let webglSupport: boolean | null = null;

function supportsWebGL(): boolean {
  if (webglSupport !== null) return webglSupport;
  try {
    const canvas = document.createElement("canvas");
    webglSupport = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
}

function subscribeCompact(callback: () => void) {
  const query = window.matchMedia("(max-width: 720px)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getCompact(): boolean {
  return window.matchMedia("(max-width: 720px)").matches;
}

function useCompactViewport(): boolean {
  return useSyncExternalStore(subscribeCompact, getCompact, () => false);
}

const subscribeNoop = () => () => {};
const getWebGLSupport = () => supportsWebGL();
const getServerWebGLSupport = () => null;

function useWebGLSupport(): boolean | null {
  return useSyncExternalStore(subscribeNoop, getWebGLSupport, getServerWebGLSupport);
}

class SceneErrorBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type PlayerState = { x: number; z: number; heading: number };
type InputState = MoveInput & { joyX: number; joyY: number };
type CameraState = { yaw: number; pitch: number; distance: number };
type TravelState = { index: number; x: number; z: number };
type FocusState = { x: number; z: number };
type CameraApi = { recenter: () => void; zoomIn: () => void; zoomOut: () => void };

const WALK_SPEED = 6;
const RUN_SPEED = 10;
const TRAVEL_SPEED = 7;
const MOVEMENT_KEYS = new Set([
  "KeyW",
  "KeyZ",
  "KeyA",
  "KeyQ",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ShiftLeft",
  "ShiftRight",
]);

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function Player({
  world,
  playerRef,
  inputRef,
  cameraRef,
  travelRef,
  focusRef,
  nearRef,
  onSelectRef,
  reducedMotion,
}: {
  world: MapWorld;
  playerRef: RefObject<PlayerState>;
  inputRef: RefObject<InputState>;
  cameraRef: RefObject<CameraState>;
  travelRef: RefObject<TravelState | null>;
  focusRef: RefObject<FocusState | null>;
  nearRef: RefObject<number>;
  onSelectRef: RefObject<(index: number) => void>;
  reducedMotion: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const phase = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    const input = inputRef.current;
    const player = playerRef.current;
    const manual =
      Math.abs(input.forward) + Math.abs(input.strafe) + Math.abs(input.joyX) + Math.abs(input.joyY) > 0.001;
    let moved = false;

    const travel = travelRef.current;
    if (travel && !manual) {
      player.heading = headingTo(player, travel);
      const result = stepToward(player, travel, TRAVEL_SPEED, dt);
      moved = Math.hypot(result.position.x - player.x, result.position.z - player.z) > 1e-5;
      player.x = result.position.x;
      player.z = result.position.z;
      if (result.arrived) {
        travelRef.current = null;
        focusRef.current = null;
        onSelectRef.current(travel.index);
      }
    } else {
      if (manual) {
        travelRef.current = null;
        focusRef.current = null;
      }
      const next = moveOnIsland(
        player,
        {
          forward: input.forward + input.joyY,
          strafe: input.strafe + input.joyX,
          run: input.run,
        },
        cameraRef.current.yaw,
        dt,
        world.islandRadius,
        WALK_SPEED,
        RUN_SPEED,
      );
      const dx = next.x - player.x;
      const dz = next.z - player.z;
      moved = Math.hypot(dx, dz) > 1e-5;
      player.x = next.x;
      player.z = next.z;
      if (moved) player.heading = Math.atan2(dx, dz);
    }

    const near = nearestPad(world, player.x, player.z);
    if (near.distance < 2.4) {
      if (near.index !== nearRef.current) {
        nearRef.current = near.index;
        onSelectRef.current(near.index);
      }
    } else if (near.distance > 3) {
      nearRef.current = -1;
    }

    if (group.current) {
      const ground = world.heightAt(player.x, player.z);
      group.current.position.set(player.x, ground + 0.05, player.z);
      group.current.rotation.y = player.heading;
    }

    if (moved) phase.current += dt * (input.run && !travel ? 14 : 9);
    const swing = moved && !reducedMotion ? Math.sin(phase.current) * 0.55 : 0;
    const damp = reducedMotion ? 1 : 10;
    for (const [ref, target] of [
      [leftLeg, swing],
      [rightLeg, -swing],
      [leftArm, -swing],
      [rightArm, swing],
    ] as const) {
      if (ref.current) ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, target, damp, dt);
    }
    if (body.current) {
      const bob = moved && !reducedMotion ? Math.abs(Math.sin(phase.current)) * 0.05 : 0;
      body.current.position.y = THREE.MathUtils.damp(body.current.position.y, bob, damp, dt);
    }
  });

  return (
    <group ref={group} scale={1.12}>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.52, 24]} />
        <meshBasicMaterial color="#101E1A" transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <group ref={body}>
        <group ref={leftLeg} position={[-0.17, 0.6, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <boxGeometry args={[0.2, 0.46, 0.22]} />
            <meshStandardMaterial color="#3B4C63" flatShading roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.52, 0.05]} castShadow>
            <boxGeometry args={[0.23, 0.16, 0.32]} />
            <meshStandardMaterial color="#4A3524" flatShading roughness={0.9} />
          </mesh>
        </group>
        <group ref={rightLeg} position={[0.17, 0.6, 0]}>
          <mesh position={[0, -0.23, 0]} castShadow>
            <boxGeometry args={[0.2, 0.46, 0.22]} />
            <meshStandardMaterial color="#3B4C63" flatShading roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.52, 0.05]} castShadow>
            <boxGeometry args={[0.23, 0.16, 0.32]} />
            <meshStandardMaterial color="#4A3524" flatShading roughness={0.9} />
          </mesh>
        </group>

        <mesh position={[0, 1.02, 0]} castShadow>
          <capsuleGeometry args={[0.27, 0.34, 6, 12]} />
          <meshStandardMaterial color={world.palette.accent} flatShading roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.73, 0]} castShadow>
          <cylinderGeometry args={[0.29, 0.33, 0.22, 12]} />
          <meshStandardMaterial color={world.palette.accentSoft} flatShading roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.84, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.09, 12]} />
          <meshStandardMaterial color="#4A3524" flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.84, 0.29]}>
          <boxGeometry args={[0.11, 0.11, 0.05]} />
          <meshStandardMaterial color={world.palette.accent} metalness={0.35} roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.02, -0.31]} castShadow>
          <boxGeometry args={[0.36, 0.42, 0.22]} />
          <meshStandardMaterial color={world.palette.groundDark} flatShading roughness={0.95} />
        </mesh>

        <group ref={leftArm} position={[-0.35, 1.24, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[0.14, 0.42, 0.17]} />
            <meshStandardMaterial color={world.palette.accentSoft} flatShading roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.45, 0]} castShadow>
            <sphereGeometry args={[0.085, 12, 10]} />
            <meshStandardMaterial color="#F0D7B4" flatShading roughness={0.85} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.35, 1.24, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[0.14, 0.42, 0.17]} />
            <meshStandardMaterial color={world.palette.accentSoft} flatShading roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.45, 0]} castShadow>
            <sphereGeometry args={[0.085, 12, 10]} />
            <meshStandardMaterial color="#F0D7B4" flatShading roughness={0.85} />
          </mesh>
        </group>

        <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.24, 0.07, 8, 18]} />
          <meshStandardMaterial color={world.palette.leaf} flatShading roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.6, 0]} castShadow>
          <sphereGeometry args={[0.25, 20, 16]} />
          <meshStandardMaterial color="#F0D7B4" flatShading roughness={0.85} />
        </mesh>
        <mesh position={[-0.09, 1.62, 0.215]}>
          <sphereGeometry args={[0.032, 10, 8]} />
          <meshStandardMaterial color="#33261B" roughness={0.4} />
        </mesh>
        <mesh position={[0.09, 1.62, 0.215]}>
          <sphereGeometry args={[0.032, 10, 8]} />
          <meshStandardMaterial color="#33261B" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.56, 0.25]}>
          <sphereGeometry args={[0.03, 8, 6]} />
          <meshStandardMaterial color="#E3B990" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.66, -0.01]} scale={[1.04, 0.78, 1.04]} castShadow>
          <sphereGeometry args={[0.25, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial color={world.palette.leaf} flatShading roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.68, 0.25]} castShadow>
          <boxGeometry args={[0.34, 0.06, 0.22]} />
          <meshStandardMaterial color={world.palette.leaf} flatShading roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

function CameraRig({
  world,
  playerRef,
  cameraRef,
  focusRef,
  reducedMotion,
}: {
  world: MapWorld;
  playerRef: RefObject<PlayerState>;
  cameraRef: RefObject<CameraState>;
  focusRef: RefObject<FocusState | null>;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const desired = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const initialized = useRef(false);

  const framing = () => {
    const player = playerRef.current;
    const focus = focusRef.current;
    // On regarde un peu devant le pion : le chemin à venir occupe la scène
    // au lieu de laisser une large bande d'herbe vide sous le personnage.
    const lead = focus ? 0 : 6;
    const tx = (focus ? focus.x : player.x) - Math.sin(cameraRef.current.yaw) * lead;
    const tz = (focus ? focus.z : player.z) - Math.cos(cameraRef.current.yaw) * lead;
    const ty = world.heightAt(tx, tz) + (focus ? 1.1 : 1.6);
    return { tx, ty, tz };
  };

  // Premier rendu cadré directement : pas de glissement de caméra au chargement.
  useLayoutEffect(() => {
    const { tx, ty, tz } = framing();
    const position = cameraPosition(
      { x: tx, y: ty, z: tz },
      cameraRef.current.yaw,
      cameraRef.current.pitch,
      cameraRef.current.distance,
    );
    camera.position.set(position.x, position.y, position.z);
    camera.lookAt(tx, ty, tz);
    initialized.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  useFrame((_, delta) => {
    const { tx, ty, tz } = framing();
    const position = cameraPosition(
      { x: tx, y: ty, z: tz },
      cameraRef.current.yaw,
      cameraRef.current.pitch,
      cameraRef.current.distance,
    );
    desired.set(position.x, position.y, position.z);
    target.set(tx, ty, tz);
    if (reducedMotion || !initialized.current) {
      camera.position.copy(desired);
      initialized.current = true;
    } else {
      camera.position.lerp(desired, 1 - Math.exp(-delta * 3.2));
    }
    camera.lookAt(target);
  });

  return null;
}

function Terrain({ world }: { world: MapWorld }) {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(120, 120, 128, 128);
    geo.rotateX(-Math.PI / 2);
    const position = geo.attributes.position as THREE.BufferAttribute;
    const colors: number[] = [];
    const low = new THREE.Color(world.palette.sand);
    const mid = new THREE.Color(world.palette.ground);
    const light = new THREE.Color(world.palette.ground).lerp(new THREE.Color(world.palette.leafLight), 0.55);
    const dark = new THREE.Color(world.palette.groundDark);
    const high = new THREE.Color(world.palette.rock);
    const color = new THREE.Color();
    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index);
      const z = position.getZ(index);
      const y = world.heightAt(x, z);
      position.setY(index, y);
      const height = THREE.MathUtils.clamp((y - world.waterLevel) / 4.4, 0, 1);
      if (height < 0.14) {
        color.copy(low).lerp(new THREE.Color("#C9B48A"), 0.35);
      } else if (height < 0.3) {
        color.copy(low).lerp(mid, (height - 0.14) / 0.16);
      } else if (height < 0.62) {
        color.copy(mid).lerp(light, (height - 0.3) / 0.32);
      } else if (height < 0.86) {
        color.copy(light).lerp(dark, (height - 0.62) / 0.24);
      } else {
        color.copy(dark).lerp(high, (height - 0.86) / 0.14);
      }
      // Pentes marquées : on laisse apparaître la roche comme sur un vrai diorama.
      const dx = world.heightAt(x + 0.8, z) - world.heightAt(x - 0.8, z);
      const dz = world.heightAt(x, z + 0.8) - world.heightAt(x, z - 0.8);
      const slope = Math.hypot(dx, dz) / 1.6;
      if (slope > 0.34) {
        color.lerp(high, THREE.MathUtils.clamp((slope - 0.34) * 1.6, 0, 0.72));
      }
      // Variation douce des prairies : évite l'aplat uniforme sur les grandes surfaces.
      const patch = 0.5 + 0.5 * Math.sin(x * 0.31 + z * 0.24) * Math.cos(z * 0.37 - x * 0.19);
      color.lerp(light, patch * 0.15);
      const speckle = 0.5 + 0.5 * Math.sin(x * 0.92 - z * 0.71);
      color.lerp(dark, speckle * 0.08);
      colors.push(color.r, color.g, color.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [world]);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors flatShading roughness={1} />
    </mesh>
  );
}

function buildRibbon(world: MapWorld, width: number, lift: number, segments: number) {
  const positions: number[] = [];
  const indices: number[] = [];
  const tangent = new THREE.Vector3();
  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments;
    const point = world.pathPointAt(t);
    const before = world.pathPointAt(Math.max(0, t - 0.001));
    const after = world.pathPointAt(Math.min(1, t + 0.001));
    tangent.set(after.x - before.x, 0, after.z - before.z);
    if (tangent.lengthSq() < 1e-9) tangent.set(0, 0, -1);
    tangent.normalize();
    const sideX = -tangent.z;
    const sideZ = tangent.x;
    const y = world.heightAt(point.x, point.z) + lift;
    positions.push(point.x + sideX * (width / 2), y, point.z + sideZ * (width / 2));
    positions.push(point.x - sideX * (width / 2), y, point.z - sideZ * (width / 2));
    if (index < segments) {
      const base = index * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function PathRibbon({ world }: { world: MapWorld }) {
  const edge = useMemo(() => buildRibbon(world, 4.7, 0.04, 220), [world]);
  const path = useMemo(() => buildRibbon(world, 3.7, 0.07, 220), [world]);
  const shine = useMemo(() => buildRibbon(world, 1.5, 0.095, 220), [world]);
  const edgeColor = useMemo(
    () => new THREE.Color(world.palette.sand).lerp(new THREE.Color(world.palette.groundDark), 0.32),
    [world.palette.sand, world.palette.groundDark],
  );
  const pathColor = useMemo(
    () => new THREE.Color(world.palette.sand).lerp(new THREE.Color("#F7F0DF"), 0.15),
    [world.palette.sand],
  );
  return (
    <>
      <mesh geometry={edge} receiveShadow>
        <meshStandardMaterial color={edgeColor} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={path} receiveShadow>
        <meshStandardMaterial color={pathColor} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={shine}>
        <meshBasicMaterial
          color="#FFFDF2"
          transparent
          opacity={0.06}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}

// Dégradé radial blanc partagé : sert de halo lumineux (additif) et d'ombre douce.
let radialTexture: THREE.CanvasTexture | null = null;

function getRadialTexture(): THREE.CanvasTexture | null {
  if (radialTexture) return radialTexture;
  if (typeof document === "undefined") return null;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.45, "rgba(255,255,255,0.5)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  radialTexture = new THREE.CanvasTexture(canvas);
  radialTexture.colorSpace = THREE.SRGBColorSpace;
  return radialTexture;
}

function useRadialTexture(): THREE.CanvasTexture | null {
  return useMemo(() => getRadialTexture(), []);
}

function Water({ world }: { world: MapWorld }) {
  const surface = useRef<THREE.Mesh>(null);
  const material = useMemo(() => {
    const shallow = new THREE.Color(world.palette.water).lerp(new THREE.Color("#B7D6D2"), 0.28);
    const deep = new THREE.Color(world.palette.water).lerp(new THREE.Color("#3E6E74"), 0.42);
    return new THREE.ShaderMaterial({
      uniforms: {
        shallow: { value: shallow },
        deep: { value: deep },
        time: { value: 0 },
      },
      vertexShader: `
        varying vec3 vWorld;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: `
        uniform vec3 shallow;
        uniform vec3 deep;
        uniform float time;
        varying vec3 vWorld;
        void main() {
          float radius = length(vWorld.xz);
          vec3 color = mix(shallow, deep, smoothstep(44.0, 78.0, radius));
          float wave = sin(radius * 0.42 - time * 0.9) * 0.5 + 0.5;
          float crest = smoothstep(0.82, 1.0, wave) * (1.0 - smoothstep(46.0, 72.0, radius));
          color += crest * 0.22;
          float flare = sin(vWorld.x * 0.6 + time * 0.3) * cos(vWorld.z * 0.55 - time * 0.24) * 0.02;
          color += flare;
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });
  }, [world.palette.water]);

  useFrame(({ clock }) => {
    const shader = surface.current?.material as THREE.ShaderMaterial | undefined;
    if (shader?.uniforms.time) shader.uniforms.time.value = clock.elapsedTime;
  });

  return (
    <group>
      <mesh
        ref={surface}
        position={[0, world.waterLevel, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={material}
        frustumCulled={false}
      >
        <circleGeometry args={[86, 72]} />
      </mesh>
      <mesh position={[0, world.waterLevel + 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[41.5, 45, 72]} />
        <meshStandardMaterial color={world.palette.sand} roughness={1} transparent opacity={0.42} />
      </mesh>
    </group>
  );
}

// Dôme de ciel : dégradé doux du zénith vers un horizon chaud, plus un halo de soleil.
function SkyDome() {
  const glow = useRadialTexture();
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 4;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, "#5FA9DA");
    gradient.addColorStop(0.42, "#A6D3E8");
    gradient.addColorStop(0.66, "#D6E9E8");
    gradient.addColorStop(0.84, "#F2EFDE");
    gradient.addColorStop(1, "#FBE8C9");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 4, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => () => texture?.dispose(), [texture]);

  const sun = useMemo(() => {
    const direction = new THREE.Vector3(...SUN_DIRECTION).normalize().multiplyScalar(150);
    return direction;
  }, []);

  if (!texture) return null;
  return (
    <group>
      <mesh scale={200} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} fog={false} toneMapped={false} depthWrite={false} />
      </mesh>
      <sprite position={sun} scale={[78, 78, 1]}>
        <spriteMaterial map={glow} color="#FFF1C4" transparent opacity={0.72} depthWrite={false} fog={false} />
      </sprite>
    </group>
  );
}

function InstancedTrees({ world, limit }: { world: MapWorld; limit: number }) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const lowerRef = useRef<THREE.InstancedMesh>(null);
  const upperRef = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => world.decor.trees.slice(0, limit), [world, limit]);

  const trunkGeometry = useMemo(() => new THREE.CylinderGeometry(0.12, 0.19, 0.95, 6), []);
  const lowerGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.92, 1), []);
  const upperGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.64, 1), []);
  const trunkMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#6B4A32", flatShading: true, roughness: 0.95 }),
    [],
  );
  const leafMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", flatShading: true, roughness: 0.85 }),
    [],
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const white = new THREE.Color("#FFFFFF");
    const tones = [world.palette.leaf, world.palette.leafLight, world.palette.groundDark];
    items.forEach((tree, index) => {
      const y = world.heightAt(tree.x, tree.z);
      dummy.rotation.set(0, (index * 1.7) % Math.PI, 0);
      dummy.scale.setScalar(tree.scale);
      dummy.position.set(tree.x, y + 0.42 * tree.scale, tree.z);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(index, dummy.matrix);
      dummy.position.set(tree.x, y + 1.32 * tree.scale, tree.z);
      dummy.scale.set(tree.scale * 1.02, tree.scale * 0.92, tree.scale * 1.02);
      dummy.updateMatrix();
      lowerRef.current?.setMatrixAt(index, dummy.matrix);
      dummy.position.set(tree.x + 0.1 * tree.scale, y + 1.98 * tree.scale, tree.z - 0.06 * tree.scale);
      dummy.scale.setScalar(tree.scale * 0.94);
      dummy.updateMatrix();
      upperRef.current?.setMatrixAt(index, dummy.matrix);
      color.set(tones[tree.tone % tones.length]);
      lowerRef.current?.setColorAt(index, color);
      upperRef.current?.setColorAt(index, color.clone().lerp(white, 0.08));
    });
    for (const ref of [trunkRef, lowerRef, upperRef]) {
      if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    }
    if (lowerRef.current?.instanceColor) lowerRef.current.instanceColor.needsUpdate = true;
    if (upperRef.current?.instanceColor) upperRef.current.instanceColor.needsUpdate = true;
  }, [world, items]);

  const count = items.length;
  return (
    <>
      <instancedMesh ref={trunkRef} args={[trunkGeometry, trunkMaterial, count]} castShadow frustumCulled={false} />
      <instancedMesh ref={lowerRef} args={[lowerGeometry, leafMaterial, count]} castShadow frustumCulled={false} />
      <instancedMesh ref={upperRef} args={[upperGeometry, leafMaterial, count]} castShadow frustumCulled={false} />
    </>
  );
}

function InstancedRocks({ world, limit }: { world: MapWorld; limit: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: world.palette.rock, flatShading: true, roughness: 1 }),
    [world.palette.rock],
  );
  const items = useMemo(() => world.decor.rocks.slice(0, limit), [world, limit]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    items.forEach((rock, index) => {
      const y = world.heightAt(rock.x, rock.z);
      dummy.position.set(rock.x, y + 0.18 * rock.scale, rock.z);
      dummy.rotation.set(index * 0.6, index * 1.1, index * 0.4);
      dummy.scale.setScalar(rock.scale);
      dummy.updateMatrix();
      ref.current?.setMatrixAt(index, dummy.matrix);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [world, items]);

  return (
    <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow frustumCulled={false} />
  );
}

function InstancedGrass({ world, limit }: { world: MapWorld; limit: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.ConeGeometry(0.08, 0.38, 3), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: world.palette.leafLight, flatShading: true, roughness: 1 }),
    [world.palette.leafLight],
  );
  const items = useMemo(() => world.decor.grass.slice(0, limit), [world, limit]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    items.forEach((grass, index) => {
      const y = world.heightAt(grass.x, grass.z);
      dummy.position.set(grass.x, y + 0.18 * grass.scale, grass.z);
      dummy.rotation.set(0, index * 0.9, 0);
      dummy.scale.setScalar(grass.scale);
      dummy.updateMatrix();
      ref.current?.setMatrixAt(index, dummy.matrix);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [world, items]);

  return (
    <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow frustumCulled={false} />
  );
}

function InstancedFlowers({ world, limit }: { world: MapWorld; limit: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(0.12, 0), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.75, flatShading: true }),
    [],
  );
  const items = useMemo(() => world.decor.grass.slice(0, limit), [world, limit]);
  const tones = useMemo(
    () => [new THREE.Color(world.palette.accentSoft), new THREE.Color("#FFFFFF"), new THREE.Color(world.palette.accent)],
    [world.palette.accentSoft, world.palette.accent],
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    items.forEach((spot, index) => {
      const x = spot.x + 0.55;
      const z = spot.z - 0.45;
      const y = world.heightAt(x, z);
      dummy.position.set(x, y + 0.16, z);
      dummy.rotation.set(index * 0.7, index * 1.3, 0);
      dummy.scale.setScalar(0.8 + (index % 5) * 0.12);
      dummy.updateMatrix();
      ref.current?.setMatrixAt(index, dummy.matrix);
      ref.current?.setColorAt(index, tones[index % tones.length]);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current?.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [world, items, tones]);

  return <instancedMesh ref={ref} args={[geometry, material, items.length]} frustumCulled={false} />;
}

function Castle({ palette }: { palette: MapWorld["palette"] }) {
  return (
    <group>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[6, 0.8, 5]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[4.4, 2.2, 3.6]} />
        <meshStandardMaterial color={palette.sand} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.6, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.4, 1.9, 4]} />
        <meshStandardMaterial color={palette.accent} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, 4.6, 0]}>
        <boxGeometry args={[1.5, 2.4, 1.5]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 6.4, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.4, 1.8, 4]} />
        <meshStandardMaterial color={palette.accent} flatShading roughness={0.8} />
      </mesh>
      {[-2.1, 2.1].map((x) => (
        <group key={x} position={[x, 0, 1.6]}>
          <mesh position={[0, 1.7, 0]}>
            <cylinderGeometry args={[0.62, 0.7, 3, 6]} />
            <meshStandardMaterial color={palette.sand} flatShading roughness={0.9} />
          </mesh>
          <mesh position={[0, 3.6, 0]}>
            <coneGeometry args={[0.86, 1.5, 6]} />
            <meshStandardMaterial color={palette.accent} flatShading roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.15, 1.85]}>
        <boxGeometry args={[1, 1.4, 0.16]} />
        <meshStandardMaterial color="#4A3524" flatShading />
      </mesh>
    </group>
  );
}

function Tower({ palette }: { palette: MapWorld["palette"] }) {
  return (
    <group>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[3, 3.4, 0.6, 8]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 3.4, 0]}>
        <cylinderGeometry args={[1.7, 2.1, 5.6, 8]} />
        <meshStandardMaterial color={palette.sand} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 6.9, 0]}>
        <coneGeometry args={[2.1, 2.6, 8]} />
        <meshStandardMaterial color={palette.accent} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, 8.5, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 1.8, 5]} />
        <meshStandardMaterial color={palette.accent} flatShading />
      </mesh>
    </group>
  );
}

function Citadel({ palette }: { palette: MapWorld["palette"] }) {
  const wood = "#5A3E2A";
  const glass = "#FFD58A";
  const towers: Array<[number, number]> = [
    [-2.75, 1.85],
    [2.75, 1.85],
    [-2.75, -1.85],
    [2.75, -1.85],
  ];
  const windows: Array<[number, number]> = [
    [-1.5, 2.45],
    [1.5, 2.45],
  ];
  return (
    <group>
      {/* socle de pierre */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[4.9, 5.5, 0.6, 8]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={0.98} />
      </mesh>
      {/* marches du portail */}
      <mesh position={[0, 0.68, 3.65]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.24, 1.7]} />
        <meshStandardMaterial color={palette.sand} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.84, 3.25]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.2, 0.9]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={0.95} />
      </mesh>
      {/* donjon */}
      <mesh position={[0, 2.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 2.9, 4.1]} />
        <meshStandardMaterial color={palette.sand} flatShading roughness={0.88} />
      </mesh>
      {/* bandeau de pierre sous le toit */}
      <mesh position={[0, 3.45, 0]} castShadow>
        <boxGeometry args={[5.55, 0.28, 4.45]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={0.95} />
      </mesh>
      {/* toit du donjon */}
      <mesh position={[0, 4.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[4.15, 1.85, 4]} />
        <meshStandardMaterial color={palette.accent} flatShading roughness={0.82} />
      </mesh>
      {/* tours d'angle */}
      {towers.map(([x, z]) => (
        <group key={`${x}:${z}`} position={[x, 0, z]}>
          <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.86, 1.02, 3.5, 8]} />
            <meshStandardMaterial color={palette.sand} flatShading roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.35, 0]} castShadow>
            <cylinderGeometry args={[1.08, 1.02, 0.36, 8]} />
            <meshStandardMaterial color={palette.rock} flatShading roughness={0.95} />
          </mesh>
          <mesh position={[0, 5.35, 0]} castShadow>
            <coneGeometry args={[1.18, 1.7, 8]} />
            <meshStandardMaterial color={palette.accent} flatShading roughness={0.82} />
          </mesh>
        </group>
      ))}
      {/* tourelle centrale, sans mât ni croix */}
      <mesh position={[0, 5.55, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.9, 1.7, 8]} />
        <meshStandardMaterial color={palette.sand} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 7.05, 0]} castShadow>
        <coneGeometry args={[1.05, 1.5, 8]} />
        <meshStandardMaterial color={palette.accentSoft} flatShading roughness={0.82} />
      </mesh>
      {/* porte cochère */}
      <mesh position={[0, 1.9, 2.1]} castShadow>
        <boxGeometry args={[1.5, 2.4, 0.32]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.6, 2.22]}>
        <boxGeometry args={[1.14, 1.72, 0.24]} />
        <meshStandardMaterial color={wood} flatShading roughness={0.92} />
      </mesh>
      <mesh position={[0, 2.46, 2.22]}>
        <circleGeometry args={[0.57, 18, 0, Math.PI]} />
        <meshStandardMaterial color={wood} flatShading roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.2, 2.36]}>
        <sphereGeometry args={[0.11, 12, 10]} />
        <meshStandardMaterial color={palette.accent} metalness={0.35} roughness={0.45} />
      </mesh>
      {/* fenêtres éclairées */}
      {windows.map(([x, y]) => (
        <group key={`${x}:${y}`} position={[x, y, 2.08]}>
          <mesh position={[0, 0, -0.04]}>
            <boxGeometry args={[0.62, 0.84, 0.1]} />
            <meshStandardMaterial color={palette.rock} flatShading roughness={0.95} />
          </mesh>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[0.46, 0.68, 0.14]} />
            <meshStandardMaterial color={glass} emissive="#FFB74D" emissiveIntensity={0.55} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* blason de la citadelle */}
      <mesh position={[0, 3.45, 2.25]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.28, 0.28, 0.12]} />
        <meshStandardMaterial color={palette.accent} metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Observatory({ palette }: { palette: MapWorld["palette"] }) {
  return (
    <group>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[3.2, 3.5, 0.8, 10]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[2.1, 2.4, 3.2, 10]} />
        <meshStandardMaterial color={palette.sand} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.4, 0]}>
        <sphereGeometry args={[2.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={palette.accent} flatShading roughness={0.7} />
      </mesh>
      <mesh position={[1.1, 4.7, 0.4]} rotation={[0, 0, Math.PI / 2.6]}>
        <cylinderGeometry args={[0.22, 0.32, 3.2, 6]} />
        <meshStandardMaterial color={palette.rock} flatShading roughness={0.8} />
      </mesh>
    </group>
  );
}

function Landmark({ world }: { world: MapWorld }) {
  const { x, y, z } = world.landmarkPosition;
  return (
    <group position={[x, y, z]}>
      {world.landmark === "castle" ? <Castle palette={world.palette} /> : null}
      {world.landmark === "tower" ? <Tower palette={world.palette} /> : null}
      {world.landmark === "citadel" ? <Citadel palette={world.palette} /> : null}
      {world.landmark === "observatory" ? <Observatory palette={world.palette} /> : null}
    </group>
  );
}

type GlyphKind = "number" | "check" | "lock";

// Glyphe de niveau peint sur la dalle : dessiné en texture, puis plaqué à plat
// dans la scène. Plus aucun libellé HTML au-dessus de la carte.
function createGlyphTexture(
  kind: GlyphKind,
  order: number,
  fill: string,
  stroke: string,
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.translate(size / 2, size / 2);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // Léger relief : le glyphe mord dans la matière au lieu de poser à plat.
  ctx.shadowColor = "rgba(10, 24, 16, 0.42)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 7;
  if (kind === "number") {
    ctx.font = "bold 172px 'Trebuchet MS', Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 26;
    ctx.strokeStyle = stroke;
    ctx.strokeText(String(order), 0, 4);
    ctx.fillStyle = fill;
    ctx.fillText(String(order), 0, 4);
  } else if (kind === "check") {
    ctx.beginPath();
    ctx.moveTo(-74, 2);
    ctx.lineTo(-22, 56);
    ctx.lineTo(76, -64);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 52;
    ctx.stroke();
    ctx.strokeStyle = fill;
    ctx.lineWidth = 30;
    ctx.stroke();
  } else {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 32;
    ctx.beginPath();
    ctx.arc(0, -32, 41, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-64, -16, 128, 100, 22);
    ctx.fillStyle = fill;
    ctx.lineWidth = 20;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 20, 13, 0, Math.PI * 2);
    ctx.fillStyle = stroke;
    ctx.fill();
    ctx.fillRect(-6, 22, 12, 28);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function PadGlyph({
  kind,
  order,
  fill,
  stroke,
  padX,
  padZ,
}: {
  kind: GlyphKind;
  order: number;
  fill: string;
  stroke: string;
  padX: number;
  padZ: number;
}) {
  const group = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const texture = useMemo(
    () => createGlyphTexture(kind, order, fill, stroke),
    [kind, order, fill, stroke],
  );

  useEffect(() => () => texture?.dispose(), [texture]);

  // Le glyphe reste couché sur la dalle, orienté vers la caméra : il est lu
  // comme une peinture au sol, jamais comme une étiquette suspendue.
  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y = Math.atan2(camera.position.x - padX, camera.position.z - padZ);
  });

  if (!texture) return null;
  return (
    <group ref={group} position={[0, 0.312, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <circleGeometry args={[0.96, 40]} />
        <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

const GLYPH_TONES: Record<"open" | "next" | "done" | "locked", { fill: string; stroke: string }> = {
  open: { fill: "#FBF3E2", stroke: "#7A5324" },
  next: { fill: "#FDF8EC", stroke: "#845A28" },
  done: { fill: "#F7F4E9", stroke: "#33563F" },
  locked: { fill: "#E0DCCC", stroke: "#3A403A" },
};

type GlyphState = "open" | "next" | "done" | "locked";

const FACE_TONES: Record<GlyphState, { inner: string; mid: string; outer: string; rim: string }> = {
  open: { inner: "#F8EDD2", mid: "#E8C780", outer: "#CBA265", rim: "#F3E9D6" },
  next: { inner: "#FCF3DC", mid: "#EDCE8B", outer: "#CFA868", rim: "#F6EDDA" },
  done: { inner: "#E0EFE3", mid: "#93B79D", outer: "#5D8A6D", rim: "#E8F1E8" },
  locked: { inner: "#C6CAC1", mid: "#9CA195", outer: "#767C71", rim: "#DAD6CB" },
};

// Face laquée du jeton : dégradé radial, reflet et liserés, au lieu d'un aplat.
function createFaceTexture(state: GlyphState): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const tone = FACE_TONES[state];
  const gradient = ctx.createRadialGradient(112, 82, 10, 128, 132, 134);
  gradient.addColorStop(0, tone.inner);
  gradient.addColorStop(0.62, tone.mid);
  gradient.addColorStop(1, tone.outer);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(128, 128, 128, 0, Math.PI * 2);
  ctx.fill();

  const shine = ctx.createRadialGradient(96, 72, 4, 106, 88, 104);
  shine.addColorStop(0, "rgba(255,255,255,0.62)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.ellipse(100, 78, 94, 58, -0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 9;
  ctx.strokeStyle = "rgba(255,255,255,0.42)";
  ctx.beginPath();
  ctx.arc(128, 128, 105, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 12;
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function PadCoin({
  world,
  node,
  pad,
  index,
  selected,
  onPick,
  reducedMotion,
}: {
  world: MapWorld;
  node: WorldNodeView;
  pad: MapWorld["pads"][number];
  index: number;
  selected: number;
  onPick: (index: number) => void;
  reducedMotion: boolean;
}) {
  const glow = useRadialTexture();
  const ring = useRef<THREE.Mesh>(null);
  const state: GlyphState = node.completed
    ? "done"
    : node.unlocked
      ? node.isNext
        ? "next"
        : "open"
      : "locked";
  const tone = FACE_TONES[state];
  const face = useMemo(() => createFaceTexture(state), [state]);
  const baseColor = useMemo(
    () => new THREE.Color(world.palette.sand).lerp(new THREE.Color(world.palette.groundDark), 0.26),
    [world.palette.sand, world.palette.groundDark],
  );

  useEffect(() => () => face?.dispose(), [face]);

  useFrame(({ clock }) => {
    if (!ring.current || reducedMotion) return;
    ring.current.rotation.z = clock.elapsedTime * 0.45;
    ring.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2.2) * 0.02);
  });

  return (
    <group
      position={[pad.x, pad.y, pad.z]}
      onClick={(event) => {
        event.stopPropagation();
        onPick(index);
      }}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
    >
      {glow ? (
        <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <circleGeometry args={[2.15, 36]} />
          <meshBasicMaterial map={glow} color="#243A2B" transparent opacity={0.22} depthWrite={false} />
        </mesh>
      ) : null}
      {glow && node.isNext ? (
        <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
          <circleGeometry args={[2.7, 36]} />
          <meshBasicMaterial
            map={glow}
            color={world.palette.accent}
            transparent
            opacity={0.24}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ) : null}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.62, 1.76, 0.1, 36]} />
        <meshStandardMaterial color={baseColor} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.19, 0]} castShadow>
        <cylinderGeometry args={[1.33, 1.4, 0.2, 40]} />
        <meshStandardMaterial color={tone.outer} roughness={0.5} metalness={0.18} />
      </mesh>
      {face ? (
        <mesh position={[0, 0.294, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[1.33, 44]} />
          <meshStandardMaterial map={face} roughness={0.44} metalness={0.14} />
        </mesh>
      ) : null}
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.3, 0.045, 8, 48]} />
        <meshStandardMaterial color={tone.rim} roughness={0.35} metalness={0.35} />
      </mesh>
      <PadGlyph
        kind={node.completed ? "check" : node.unlocked ? "number" : "lock"}
        order={node.order}
        fill={GLYPH_TONES[state].fill}
        stroke={GLYPH_TONES[state].stroke}
        padX={pad.x}
        padZ={pad.z}
      />
      {index === selected ? (
        <mesh ref={ring} position={[0, 0.315, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.5, 0.05, 8, 56]} />
          <meshStandardMaterial
            color={world.palette.accent}
            emissive={world.palette.accent}
            emissiveIntensity={0.7}
            roughness={0.3}
            metalness={0.3}
          />
        </mesh>
      ) : null}
    </group>
  );
}

function Pads({
  world,
  nodes,
  selected,
  onPick,
  reducedMotion,
}: {
  world: MapWorld;
  nodes: WorldNodeView[];
  selected: number;
  onPick: (index: number) => void;
  reducedMotion: boolean;
}) {
  return (
    <group>
      {world.pads.map((pad, index) => {
        const node = nodes[index];
        if (!node) return null;
        return (
          <PadCoin
            key={node.id}
            world={world}
            node={node}
            pad={pad}
            index={index}
            selected={selected}
            onPick={onPick}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </group>
  );
}

function Scene({
  world,
  nodes,
  selected,
  onPick,
  reducedMotion,
  compact,
  playerRef,
  inputRef,
  cameraRef,
  travelRef,
  focusRef,
  nearRef,
  onSelectRef,
}: {
  world: MapWorld;
  nodes: WorldNodeView[];
  selected: number;
  onPick: (index: number) => void;
  reducedMotion: boolean;
  compact: boolean;
  playerRef: RefObject<PlayerState>;
  inputRef: RefObject<InputState>;
  cameraRef: RefObject<CameraState>;
  travelRef: RefObject<TravelState | null>;
  focusRef: RefObject<FocusState | null>;
  nearRef: RefObject<number>;
  onSelectRef: RefObject<(index: number) => void>;
}) {
  return (
    <>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 78, 190]} />
      <SkyDome />
      <ambientLight intensity={0.5} color="#EDF3F4" />
      <hemisphereLight args={["#D6E7ED", "#5F7452", 0.72]} />
      <directionalLight
        position={SUN_DIRECTION}
        intensity={1.75}
        color="#FFF4D8"
        castShadow={!compact}
        shadow-mapSize={compact ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0006}
        shadow-radius={2.5}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-near={1}
        shadow-camera-far={130}
      />
      <directionalLight position={[-26, 20, -30]} intensity={0.35} color="#BDD8E8" />
      <CameraRig
        world={world}
        playerRef={playerRef}
        cameraRef={cameraRef}
        focusRef={focusRef}
        reducedMotion={reducedMotion}
      />
      <Terrain world={world} />
      <PathRibbon world={world} />
      <Water world={world} />
      <InstancedTrees world={world} limit={compact ? 40 : world.decor.trees.length} />
      <InstancedRocks world={world} limit={compact ? 12 : world.decor.rocks.length} />
      <InstancedGrass world={world} limit={compact ? 70 : world.decor.grass.length} />
      <InstancedFlowers world={world} limit={compact ? 26 : 110} />
      <Landmark world={world} />
      <Player
        world={world}
        playerRef={playerRef}
        inputRef={inputRef}
        cameraRef={cameraRef}
        travelRef={travelRef}
        focusRef={focusRef}
        nearRef={nearRef}
        onSelectRef={onSelectRef}
        reducedMotion={reducedMotion}
      />
      <Pads world={world} nodes={nodes} selected={selected} onPick={onPick} reducedMotion={reducedMotion} />
    </>
  );
}

export function WorldMap3D({ courseSlug, nodes, selected, onSelect, onFallback }: WorldMap3DProps) {
  const world = useMemo(() => createWorld(courseSlug, nodes.length), [courseSlug, nodes.length]);
  const reducedMotion = useReducedMotion();
  const compact = useCompactViewport();
  const supported = useWebGLSupport();
  const [active, setActive] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const initial = spawnForIndex(world, Math.max(0, selected));
  const playerRef = useRef<PlayerState>({ x: initial.x, z: initial.z, heading: initial.heading });
  const inputRef = useRef<InputState>({ forward: 0, strafe: 0, run: false, joyX: 0, joyY: 0 });
  const cameraRef = useRef<CameraState>({ yaw: initial.heading + Math.PI, pitch: 0.95, distance: 30 });
  const travelRef = useRef<TravelState | null>(null);
  const focusRef = useRef<FocusState | null>(null);
  const nearRef = useRef(-1);
  const suppressClickRef = useRef(false);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const cameraApi = useMemo<CameraApi>(
    () => ({
      recenter: () => {
        cameraRef.current.yaw = playerRef.current.heading + Math.PI;
        cameraRef.current.pitch = 0.95;
        cameraRef.current.distance = 30;
        focusRef.current = null;
      },
      zoomIn: () => {
        cameraRef.current.distance = clamp(cameraRef.current.distance - 2, 8, 40);
      },
      zoomOut: () => {
        cameraRef.current.distance = clamp(cameraRef.current.distance + 2, 8, 40);
      },
    }),
    [],
  );

  useEffect(() => {
    if (supported === false) onFallback();
  }, [supported, onFallback]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(element);
    const onVisibility = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    // Certains navigateurs ne livrent pas la première mesure du canvas avant
    // une frame ; on force une mesure unique après l’hydratation.
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;

    const keys = new Set<string>();
    const applyKeys = () => {
      const input = inputRef.current;
      input.forward =
        (keys.has("KeyW") || keys.has("KeyZ") || keys.has("ArrowUp") ? 1 : 0) -
        (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
      input.strafe =
        (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) -
        (keys.has("KeyA") || keys.has("KeyQ") || keys.has("ArrowLeft") ? 1 : 0);
      input.run = keys.has("ShiftLeft") || keys.has("ShiftRight");
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const interactive =
        target instanceof Element && Boolean(target.closest("button, a, input, textarea, select"));
      if (MOVEMENT_KEYS.has(event.code)) {
        event.preventDefault();
        keys.add(event.code);
        applyKeys();
        return;
      }
      if ((event.code === "Space" || event.code === "Enter") && !interactive) {
        event.preventDefault();
        const near = nearestPad(world, playerRef.current.x, playerRef.current.z);
        if (near.index >= 0 && near.distance < 6) {
          onSelectRef.current(near.index);
          const pad = world.pads[near.index];
          travelRef.current = { index: near.index, x: pad.x, z: pad.z };
          focusRef.current = null;
        }
        return;
      }
      if (event.code === "KeyR" && !interactive) {
        cameraApi.recenter();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      keys.delete(event.code);
      applyKeys();
    };

    const clearKeys = () => {
      keys.clear();
      applyKeys();
    };

    const pointers = new Map<number, { x: number; y: number }>();
    let drag: { id: number; x: number; y: number; sx: number; sy: number } | null = null;
    let pinch: number | null = null;

    const pinchDistance = () => {
      const values = Array.from(pointers.values());
      if (values.length < 2) return 0;
      return Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y);
    };

    const isOverlay = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(
        target.closest(
          "button, a, input, textarea, select, .map-controls, .map-minimap, .map-head, .map-course-rail, .map-lesson-card",
        ),
      );

    const onPointerDown = (event: PointerEvent) => {
      if (isOverlay(event.target)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2) {
        pinch = pinchDistance();
        drag = null;
      } else if (pointers.size === 1) {
        drag = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          sx: event.clientX,
          sy: event.clientY,
        };
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const pointer = pointers.get(event.pointerId);
      if (!pointer) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (pointers.size === 2 && pinch !== null) {
        const distance = pinchDistance();
        cameraRef.current.distance = clamp(cameraRef.current.distance - (distance - pinch) * 0.05, 8, 40);
        pinch = distance;
        return;
      }
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      cameraRef.current.yaw -= dx * 0.005;
      cameraRef.current.pitch = clamp(cameraRef.current.pitch + dy * 0.004, 0.15, 1.15);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = null;
      if (drag && drag.id === event.pointerId) {
        if (isDragGesture(event.clientX - drag.sx, event.clientY - drag.sy)) {
          suppressClickRef.current = true;
          requestAnimationFrame(() => {
            suppressClickRef.current = false;
          });
        }
        drag = null;
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (isOverlay(event.target)) return;
      event.preventDefault();
      cameraRef.current.distance = clamp(cameraRef.current.distance + event.deltaY * 0.02, 8, 40);
    };

    element.addEventListener("keydown", onKeyDown);
    element.addEventListener("keyup", onKeyUp);
    element.addEventListener("focusout", clearKeys);
    window.addEventListener("blur", clearKeys);
    element.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    element.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      element.removeEventListener("keydown", onKeyDown);
      element.removeEventListener("keyup", onKeyUp);
      element.removeEventListener("focusout", clearKeys);
      window.removeEventListener("blur", clearKeys);
      element.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      element.removeEventListener("wheel", onWheel);
    };
  }, [cameraApi, world]);

  const travelTo = (index: number) => {
    const pad = world.pads[index];
    if (!pad) return;
    focusRef.current = null;
    travelRef.current = { index, x: pad.x, z: pad.z };
  };

  const consumeSuppressedClick = () => {
    if (!suppressClickRef.current) return false;
    suppressClickRef.current = false;
    return true;
  };

  const pickPad = (index: number) => {
    if (consumeSuppressedClick()) return;
    travelTo(index);
  };

  if (supported === null) {
    return (
      <div className="worldmap-stage" ref={stageRef}>
        <p className="service-state">La carte se prépare…</p>
      </div>
    );
  }

  if (!supported) {
    return (
      <div className="worldmap-stage" ref={stageRef}>
        <p className="service-state">La carte 3D n’est pas disponible.</p>
      </div>
    );
  }

  return (
    <div
      className="worldmap-stage"
      ref={stageRef}
      tabIndex={0}
      role="group"
      aria-label="Carte du royaume. Utilise ZQSD ou les flèches pour marcher, glisse pour tourner la caméra."
    >
      <SceneErrorBoundary onError={onFallback}>
        <Canvas
          dpr={[1, 1.6]}
          shadows={compact ? false : { type: THREE.PCFShadowMap }}
          camera={{ position: [0, 54, 58], fov: 45, near: 0.1, far: 220 }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          frameloop={active ? "always" : "never"}
          className="worldmap-canvas"
        >
          <Scene
            world={world}
            nodes={nodes}
            selected={selected}
            onPick={pickPad}
            reducedMotion={reducedMotion}
            compact={compact}
            playerRef={playerRef}
            inputRef={inputRef}
            cameraRef={cameraRef}
            travelRef={travelRef}
            focusRef={focusRef}
            nearRef={nearRef}
            onSelectRef={onSelectRef}
          />
        </Canvas>
      </SceneErrorBoundary>
      <MapMinimap world={world} playerRef={playerRef} nodes={nodes} selected={selected} />
      <MapControls
        onRecenter={cameraApi.recenter}
        onZoomIn={cameraApi.zoomIn}
        onZoomOut={cameraApi.zoomOut}
        onJoystick={(x, y) => {
          inputRef.current.joyX = x;
          inputRef.current.joyY = y;
        }}
        helpOpen={helpOpen}
        onToggleHelp={() => setHelpOpen((open) => !open)}
      />
    </div>
  );
}