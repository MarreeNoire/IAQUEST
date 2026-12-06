"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sceneState } from "./scene-state";

function damp(current: number, target: number, lambda: number, dt: number) {
  return THREE.MathUtils.damp(current, target, lambda, dt);
}

/** Palette du royaume : celle de la carte illustrée de l'application. */
const C = {
  meadow: "#88A65D",
  meadowLight: "#A2BC70",
  soil: "#6B5238",
  rock: "#605445",
  stone: "#D8C69C",
  stoneDark: "#B9A67C",
  roof: "#A8543C",
  roofDark: "#8B412D",
  trunk: "#6B4A32",
  leaf: "#3D5F37",
  leafLight: "#527B41",
  gold: "#E2B54E",
  water: "#6599A1",
  paper: "#F3E6C6",
};

/** Positions fixes des arbres sur le plateau (pas d'aléatoire au rendu). */
const TREES: Array<[x: number, z: number, s: number]> = [
  [-1.5, 0.9, 0.92],
  [-0.95, -1.35, 0.78],
  [1.45, 1.1, 0.86],
  [1.7, -0.85, 0.7],
  [-1.75, -0.5, 0.62],
  [0.55, 1.6, 0.6],
  [-0.35, -1.75, 0.55],
];

/** Le chemin de dalles dorées qui monte jusqu'au château. */
const PATH: Array<[x: number, z: number, r: number]> = [
  [0.1, 1.7, 0.1],
  [-0.25, 1.3, -0.2],
  [0.1, 0.95, 0.1],
  [-0.05, 0.6, 0],
];

/** Petits îlots de pierre qui flottent autour du royaume. */
const SHARDS: Array<[x: number, y: number, z: number, s: number, speed: number]> = [
  [2.6, -0.9, 0.9, 0.3, 0.5],
  [-2.5, -1.4, -0.6, 0.24, 0.38],
  [1.9, -2.1, -1.6, 0.19, 0.62],
  [-2.1, -0.5, 1.7, 0.14, 0.46],
];

function Tree({ x, z, scale }: { x: number; z: number; scale: number }) {
  return (
    <group position={[x, 0.21, z]} scale={scale}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 0.44, 5]} />
        <meshStandardMaterial color={C.trunk} flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <coneGeometry args={[0.29, 0.62, 6]} />
        <meshStandardMaterial color={C.leaf} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.86, 0]}>
        <coneGeometry args={[0.2, 0.48, 6]} />
        <meshStandardMaterial color={C.leafLight} flatShading roughness={0.85} />
      </mesh>
    </group>
  );
}

function Castle() {
  return (
    <group position={[0, 0.21, -0.55]}>
      {/* socle de pierre */}
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[1.45, 0.2, 1.15]} />
        <meshStandardMaterial color={C.stoneDark} flatShading roughness={0.95} />
      </mesh>
      {/* corps du château */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.05, 0.44, 0.82]} />
        <meshStandardMaterial color={C.stone} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.79, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.82, 0.42, 4]} />
        <meshStandardMaterial color={C.roof} flatShading roughness={0.75} />
      </mesh>
      {/* tour centrale */}
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[0.4, 0.6, 0.4]} />
        <meshStandardMaterial color={C.stoneDark} flatShading roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.37, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.38, 0.46, 4]} />
        <meshStandardMaterial color={C.roofDark} flatShading roughness={0.7} />
      </mesh>
      {/* porte */}
      <mesh position={[0, 0.32, 0.42]}>
        <boxGeometry args={[0.24, 0.26, 0.05]} />
        <meshStandardMaterial color={C.trunk} flatShading />
      </mesh>
    </group>
  );
}

function Flag() {
  const cloth = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const mesh = cloth.current;
    if (!mesh) return;
    const position = mesh.geometry.attributes.position as THREE.BufferAttribute;
    const time = performance.now() * 0.0022;
    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index);
      // Le mât est à x = 0 : plus on s'éloigne, plus le drap flotte.
      position.setZ(index, Math.sin(time + x * 5.2) * 0.09 * (x + 0.21) * 4);
    }
    position.needsUpdate = true;
  });

  return (
    <group position={[0.22, 1.4, -0.55]}>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.7, 4]} />
        <meshStandardMaterial color={C.trunk} />
      </mesh>
      <mesh ref={cloth} position={[0.22, 0.36, 0]}>
        <planeGeometry args={[0.42, 0.24, 8, 1]} />
        <meshStandardMaterial color={C.gold} side={THREE.DoubleSide} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Island() {
  return (
    <group>
      {/* herbe du plateau */}
      <mesh position={[0, 0.21, 0]}>
        <cylinderGeometry args={[2.05, 2.05, 0.42, 7]} />
        <meshStandardMaterial color={C.meadow} flatShading roughness={0.95} />
      </mesh>
      {/* liseré plus clair sur le dessus */}
      <mesh position={[0, 0.415, 0]}>
        <cylinderGeometry args={[1.96, 1.96, 0.015, 7]} />
        <meshStandardMaterial color={C.meadowLight} flatShading roughness={0.9} />
      </mesh>
      {/* terre */}
      <mesh position={[0, -0.12, 0]}>
        <cylinderGeometry args={[2.05, 1.86, 0.32, 7]} />
        <meshStandardMaterial color={C.soil} flatShading roughness={1} />
      </mesh>
      {/* roche sous l'île */}
      <mesh position={[0, -1.05, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[1.86, 1.6, 7]} />
        <meshStandardMaterial color={C.rock} flatShading roughness={1} />
      </mesh>

      {/* lac */}
      <mesh position={[-1.05, 0.425, 1.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.46, 7]} />
        <meshStandardMaterial color={C.water} roughness={0.35} metalness={0.1} />
      </mesh>

      {/* chemin de dalles vers le château */}
      {PATH.map(([x, z, rotation], index) => (
        <mesh key={index} position={[x, 0.432, z]} rotation={[0, rotation, 0]}>
          <boxGeometry args={[0.3, 0.018, 0.22]} />
          <meshStandardMaterial color={C.paper} flatShading roughness={0.9} />
        </mesh>
      ))}

      {TREES.map(([x, z, scale], index) => (
        <Tree key={index} x={x} z={z} scale={scale} />
      ))}

      <Castle />
      <Flag />

      {/* fanion doré au bord de la falaise */}
      <mesh position={[1.62, 0.62, 1.3]}>
        <cylinderGeometry args={[0.015, 0.015, 0.62, 4]} />
        <meshStandardMaterial color={C.trunk} />
      </mesh>
      <mesh position={[1.72, 0.86, 1.3]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.1, 0.22, 3]} />
        <meshStandardMaterial color={C.gold} flatShading />
      </mesh>
    </group>
  );
}

function Scene({ quality }: { quality: "low" | "high" }) {
  const world = useRef<THREE.Group>(null);
  const shards = useRef<THREE.Group>(null);
  const embers = useRef<THREE.Points>(null);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const goldLight = useRef<THREE.PointLight>(null);
  const rimLight = useRef<THREE.PointLight>(null);
  const { camera, size } = useThree();

  // Écran étroit : on recule la caméra pour garder l'île entière dans le cadre.
  const frame = size.width / Math.max(1, size.height) < 0.95 ? 1.85 : 1;

  const accent = useMemo(() => new THREE.Color(C.gold), []);
  const accentTarget = useMemo(() => new THREE.Color(C.gold), []);
  const rim = useMemo(() => new THREE.Color(C.water), []);
  const rimTarget = useMemo(() => new THREE.Color(C.water), []);

  const emberPositions = useMemo(() => {
    const count = quality === "low" ? 90 : 240;
    const positions = new Float32Array(count * 3);
    const noise = (seed: number) => {
      const value = Math.sin(seed * 12.9898) * 43758.5453;
      return value - Math.floor(value);
    };
    for (let index = 0; index < count; index += 1) {
      const radius = 2.4 + noise(index + 3) * 3.4;
      const angle = noise(index + 29) * Math.PI * 2;
      positions[index * 3] = Math.cos(angle) * radius;
      positions[index * 3 + 1] = -1.9 + noise(index + 61) * 3.6;
      positions[index * 3 + 2] = Math.sin(angle) * radius;
    }
    return positions;
  }, [quality]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = sceneState.target;
    const current = sceneState.current;

    current.camX = damp(current.camX, target.camX + sceneState.pointer.x * 0.34, 3.2, dt);
    current.camY = damp(current.camY, target.camY + sceneState.pointer.y * 0.24, 3.2, dt);
    current.camZ = damp(current.camZ, target.camZ, 3.2, dt);
    current.focusY = damp(current.focusY, target.focusY, 3.2, dt);
    current.rotY = damp(current.rotY, target.rotY, 3.4, dt);
    current.rotX = damp(current.rotX, target.rotX, 3.4, dt);
    current.scale = damp(current.scale, target.scale, 3.4, dt);
    current.glow = damp(current.glow, target.glow, 2.6, dt);
    current.spread = damp(current.spread, target.spread, 2.6, dt);
    current.ringSpeed = damp(current.ringSpeed, target.ringSpeed, 2.4, dt);

    camera.position.set(current.camX, current.camY, current.camZ * frame);
    camera.lookAt(0, current.focusY, 0);

    const time = performance.now() * 0.001;
    if (world.current) {
      world.current.rotation.set(current.rotX, current.rotY, 0);
      world.current.scale.setScalar(current.scale);
      // L'île respire doucement, comme posée sur un courant d'air.
      world.current.position.y = Math.sin(time * 0.55) * 0.07;
    }
    if (shards.current) {
      shards.current.rotation.y += dt * current.ringSpeed;
      shards.current.scale.setScalar(current.spread);
    }
    if (embers.current) {
      embers.current.rotation.y -= dt * current.ringSpeed * 0.6;
    }

    accentTarget.set(target.accent);
    rimTarget.set(target.rim);
    accent.lerp(accentTarget, Math.min(1, dt * 2.4));
    rim.lerp(rimTarget, Math.min(1, dt * 2.4));
    if (goldLight.current) {
      goldLight.current.color.copy(accent);
      goldLight.current.intensity = 3 + current.glow * 9;
    }
    if (rimLight.current) {
      rimLight.current.color.copy(rim);
      rimLight.current.intensity = 2 + current.glow * 4;
    }
    if (keyLight.current) {
      keyLight.current.intensity = 1.15 + current.glow * 0.7;
    }
  });

  return (
    <>
      <fog attach="fog" args={["#06100D", 9, 21]} />
      <ambientLight intensity={0.6} />
      <hemisphereLight args={["#CFE0C4", "#12241E", 0.55]} />
      <directionalLight ref={keyLight} position={[4.5, 7, 4.5]} intensity={1.4} color="#FFE6B4" />
      <pointLight ref={goldLight} position={[-2.6, 1.4, 3]} distance={16} decay={2} intensity={6} color={C.gold} />
      <pointLight ref={rimLight} position={[3.4, -1.6, -3.4]} distance={18} decay={2} intensity={5} color={C.water} />
      {/* contre-jour doux pour détacher la roche sous l'île */}
      <pointLight position={[0.6, -2.6, 2.4]} distance={11} decay={2} intensity={4} color="#F0C978" />

      <group ref={world}>
        <Island />
      </group>

      <group ref={shards}>
        {SHARDS.map(([x, y, z, scale], index) => (
          <mesh key={index} position={[x, y, z]} rotation={[index * 0.7, index * 0.9, index * 0.4]} scale={scale}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={C.rock} flatShading roughness={1} />
          </mesh>
        ))}
      </group>

      <points ref={embers}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[emberPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.032} color={C.paper} transparent opacity={0.6} sizeAttenuation depthWrite={false} />
      </points>
    </>
  );
}

export default function HeroScene({ quality = "high" }: { quality?: "low" | "high" }) {
  return (
    <Canvas
      dpr={quality === "low" ? [1, 1.2] : [1, 1.75]}
      camera={{ position: [0, 2.4, 7.2], fov: 42, near: 0.1, far: 40 }}
      gl={{ antialias: quality !== "low", alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0, touchAction: "pan-y" }}
    >
      <Scene quality={quality} />
    </Canvas>
  );
}
