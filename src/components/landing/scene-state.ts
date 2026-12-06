/**
 * État partagé entre le scroll (GSAP) et la scène 3D (react-three-fiber).
 * GSAP écrit dans `target`, la boucle de rendu interpole `current` vers `target`.
 */
export type SceneTarget = {
  camX: number;
  camY: number;
  camZ: number;
  focusY: number;
  rotY: number;
  rotX: number;
  scale: number;
  glow: number;
  spread: number;
  ringSpeed: number;
  accent: string;
  rim: string;
};

export type SceneState = {
  target: SceneTarget;
  current: SceneTarget;
  pointer: { x: number; y: number };
};

const initial: SceneTarget = {
  camX: 0,
  camY: 2.4,
  camZ: 7.2,
  focusY: 0.05,
  rotY: 0.2,
  rotX: 0.05,
  scale: 1,
  glow: 0.35,
  spread: 1,
  ringSpeed: 0.16,
  accent: "#E1C37E",
  rim: "#6FA294",
};

export const sceneState: SceneState = {
  target: { ...initial },
  current: { ...initial },
  pointer: { x: 0, y: 0 },
};

export function resetScene() {
  Object.assign(sceneState.target, initial);
  Object.assign(sceneState.current, initial);
  sceneState.pointer.x = 0;
  sceneState.pointer.y = 0;
}
