"use client";

import { useEffect, useRef, useState } from "react";

export type RealmRegion = { title: string; unlocked: boolean };

type RealmScene3DProps = {
  progress?: number;
  selectedRegion?: number;
  regions: RealmRegion[];
  onSelectRegion?: (index: number) => void;
  className?: string;
};

type Point = [number, number, number];
type Color = [number, number, number];

const regionPositions: Point[] = [
  [-6.5, 0, -4.4], [-2.1, 0, -6.4], [3.8, 0, -5.6], [7.1, 0, -0.6],
  [4.6, 0, 5.2], [-1.5, 0, 6.1], [-6.6, 0, 2.5],
];

const cameraStops: Point[] = [
  [0, 0, 0], [-6.5, 0, -4.4], [-2.1, 0, -6.4], [3.8, 0, -5.6],
  [7.1, 0, -0.6], [4.6, 0, 5.2], [-1.5, 0, 6.1], [-6.6, 0, 2.5], [0, 0, 0],
];

const pointColors = {
  grass: [0.37, 0.47, 0.32] as Color,
  meadow: [0.49, 0.58, 0.38] as Color,
  stone: [0.72, 0.66, 0.51] as Color,
  roof: [0.48, 0.27, 0.19] as Color,
  roofLight: [0.65, 0.36, 0.23] as Color,
  water: [0.27, 0.46, 0.48] as Color,
  road: [0.73, 0.63, 0.43] as Color,
  leaf: [0.23, 0.37, 0.27] as Color,
  gold: [0.76, 0.57, 0.26] as Color,
};

function multiplyColor(color: Color, factor: number): Color {
  return [Math.min(1, color[0] * factor), Math.min(1, color[1] * factor), Math.min(1, color[2] * factor)];
}

function addQuad(target: number[], a: Point, b: Point, c: Point, d: Point, color: Color) {
  for (const point of [a, b, c, a, c, d]) target.push(...point, ...color);
}

function addBox(target: number[], x: number, y: number, z: number, width: number, height: number, depth: number, color: Color) {
  const x0 = x - width / 2;
  const x1 = x + width / 2;
  const z0 = z - depth / 2;
  const z1 = z + depth / 2;
  const y1 = y + height;
  addQuad(target, [x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], multiplyColor(color, 0.75));
  addQuad(target, [x1, y, z0], [x1, y, z1], [x1, y1, z1], [x1, y1, z0], multiplyColor(color, 0.63));
  addQuad(target, [x0, y, z0], [x1, y, z0], [x1, y1, z0], [x0, y1, z0], multiplyColor(color, 0.83));
  addQuad(target, [x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], multiplyColor(color, 0.92));
  addQuad(target, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], multiplyColor(color, 1.13));
}

function addPyramid(target: number[], x: number, y: number, z: number, width: number, height: number, depth: number, color: Color) {
  const a: Point = [x - width / 2, y, z - depth / 2];
  const b: Point = [x + width / 2, y, z - depth / 2];
  const c: Point = [x + width / 2, y, z + depth / 2];
  const d: Point = [x - width / 2, y, z + depth / 2];
  const top: Point = [x, y + height, z];
  addQuad(target, a, b, top, top, multiplyColor(color, 0.73));
  addQuad(target, b, c, top, top, multiplyColor(color, 0.94));
  addQuad(target, c, d, top, top, multiplyColor(color, 1.08));
  addQuad(target, d, a, top, top, multiplyColor(color, 0.84));
}

function addTree(target: number[], x: number, z: number, scale = 1) {
  addBox(target, x, 0, z, 0.17 * scale, 0.66 * scale, 0.17 * scale, pointColors.roof);
  addPyramid(target, x, 0.42 * scale, z, 0.92 * scale, 1.42 * scale, 0.92 * scale, pointColors.leaf);
  addPyramid(target, x, 0.98 * scale, z, 0.67 * scale, 1.1 * scale, 0.67 * scale, multiplyColor(pointColors.leaf, 1.18));
}

function addHouse(target: number[], x: number, z: number, scale: number, color: Color, tower = false) {
  const width = (tower ? 1.45 : 1.72) * scale;
  const height = (tower ? 2.05 : 1.12) * scale;
  const depth = (tower ? 1.45 : 1.55) * scale;
  addBox(target, x, 0.08, z, width + 0.42 * scale, 0.2 * scale, depth + 0.42 * scale, pointColors.stone);
  addBox(target, x, 0.28 * scale, z, width, height, depth, color);
  addPyramid(target, x, 0.28 * scale + height, z, width + 0.24 * scale, (tower ? 1.28 : 0.93) * scale, depth + 0.24 * scale, pointColors.roofLight);
  if (tower) addBox(target, x, 0.16, z, 1.9 * scale, 0.12 * scale, 1.9 * scale, pointColors.gold);
}

function addFortress(target: number[]) {
  addBox(target, 0, 0.1, 0, 5.8, 0.35, 4.8, pointColors.stone);
  addBox(target, 0, 0.45, 0, 3.8, 2.5, 3.1, [0.66, 0.59, 0.44]);
  addPyramid(target, 0, 2.95, 0, 4.1, 1.7, 3.4, pointColors.roof);
  for (const [x, z] of [[-2.1, -1.6], [2.1, -1.6], [-2.1, 1.6], [2.1, 1.6]]) {
    addBox(target, x, 0.42, z, 1.05, 2.3, 1.05, [0.72, 0.65, 0.5]);
    addPyramid(target, x, 2.72, z, 1.3, 1.1, 1.3, pointColors.roofLight);
  }
  addBox(target, 0, 0.44, 1.62, 0.9, 1.58, 0.18, [0.28, 0.28, 0.24]);
}

function addRibbon(target: number[], points: [number, number][], width: number, y: number, color: Color) {
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const length = Math.hypot(dx, dz) || 1;
    const nx = (-dz / length) * width / 2;
    const nz = (dx / length) * width / 2;
    addQuad(target, [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz], [x2 - nx, y, z2 - nz], [x2 + nx, y, z2 + nz], color);
  }
}

function createVertices(regions: RealmRegion[], selectedRegion: number) {
  const vertices: number[] = [];
  addBox(vertices, 0, -0.08, 0, 22, 0.08, 18, pointColors.grass);
  addRibbon(vertices, [[-11, -6.5], [-6, -5.3], [-2, -1.8], [3, -1], [6, 2.2], [10, 4.5]], 2.15, 0.02, pointColors.water);
  addRibbon(vertices, [[-10, 7], [-6, 4], [-2.5, 1.6], [0.3, -0.1], [3.2, -2.2], [7.2, -5.5], [10, -7.4]], 0.78, 0.045, pointColors.road);
  addRibbon(vertices, [[-7.5, -7.8], [-5, -4], [-3.5, 0], [-1, 3.5], [2, 6.5]], 0.48, 0.05, multiplyColor(pointColors.road, 0.83));
  addFortress(vertices);

  for (let i = 0; i < 15; i++) {
    const x = -9.6 + ((i * 47) % 190) / 10;
    const z = -7.4 + ((i * 31) % 145) / 10;
    if (Math.hypot(x, z) > 4.2) addTree(vertices, x, z, 0.68 + (i % 3) * 0.13);
  }

  regionPositions.forEach(([x, , z], index) => {
    const active = index === selectedRegion;
    const unlocked = regions[index]?.unlocked ?? index === 0;
    const building = unlocked ? (active ? pointColors.gold : pointColors.stone) : [0.38, 0.39, 0.35] as Color;
    addBox(vertices, x, 0.04, z, 2.15, 0.16, 1.95, active ? pointColors.gold : pointColors.road);
    if (index === 3 || index === 6) {
      addHouse(vertices, x, z, 0.72, building, true);
    } else {
      addHouse(vertices, x, z, index === 0 ? 0.86 : 0.68, building);
    }
    if (active) addBox(vertices, x, 0.06, z, 0.42, 0.12, 0.42, pointColors.gold);
  });

  return new Float32Array(vertices);
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Impossible de créer le shader WebGL.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Erreur shader WebGL.";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function makeProgram(gl: WebGLRenderingContext) {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, `
    attribute vec3 a_position;
    attribute vec3 a_color;
    uniform mat4 u_matrix;
    varying vec3 v_color;
    void main() { gl_Position = u_matrix * vec4(a_position, 1.0); v_color = a_color; }
  `);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec3 v_color;
    void main() { gl_FragColor = vec4(v_color, 1.0); }
  `);
  const program = gl.createProgram();
  if (!program) throw new Error("Impossible de créer le programme WebGL.");
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) ?? "Erreur de liaison WebGL.";
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

function normalize([x, y, z]: Point): Point {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

function subtract(a: Point, b: Point): Point { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a: Point, b: Point): Point { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a: Point, b: Point): number { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

function lookAt(eye: Point, center: Point, up: Point): Float32Array {
  const z = normalize(subtract(eye, center));
  const x = normalize(cross(up, z));
  const y = cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1,
  ]);
}

function orthographic(left: number, right: number, bottom: number, top: number, near: number, far: number) {
  return new Float32Array([
    2 / (right - left), 0, 0, 0,
    0, 2 / (top - bottom), 0, 0,
    0, 0, -2 / (far - near), 0,
    -(right + left) / (right - left), -(top + bottom) / (top - bottom), -(far + near) / (far - near), 1,
  ]);
}

function multiplyMatrix(a: Float32Array, b: Float32Array) {
  const result = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      result[column * 4 + row] = a[row] * b[column * 4]
        + a[4 + row] * b[column * 4 + 1]
        + a[8 + row] * b[column * 4 + 2]
        + a[12 + row] * b[column * 4 + 3];
    }
  }
  return result;
}

function focusForProgress(progress: number): Point {
  const position = Math.max(0, Math.min(1, progress)) * (cameraStops.length - 1);
  const index = Math.min(cameraStops.length - 2, Math.floor(position));
  const part = position - index;
  return cameraStops[index].map((value, axis) => value + (cameraStops[index + 1][axis] - value) * part) as Point;
}

function sceneMatrix(progress: number, width: number, height: number) {
  const focus = focusForProgress(progress);
  const distance = 27 - Math.sin(Math.PI * progress) * 5.8;
  const eye: Point = [focus[0] + distance * 0.66, distance * 0.76, focus[2] + distance];
  const view = lookAt(eye, [focus[0], 0, focus[2]], [0, 1, 0]);
  const aspect = width / height;
  const viewHeight = 19 - Math.sin(Math.PI * progress) * 4.2;
  const projection = orthographic(-viewHeight * aspect / 2, viewHeight * aspect / 2, -viewHeight / 2, viewHeight / 2, 0.1, 100);
  return multiplyMatrix(projection, view);
}

function pickRegion(event: PointerEvent, canvas: HTMLCanvasElement, progress: number) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return -1;
  const matrix = sceneMatrix(progress, rect.width, rect.height);
  let closestIndex = -1;
  let closestDistance = 64;

  regionPositions.forEach(([x, , z], index) => {
    const point: Point = [x, index === 3 || index === 6 ? 2.6 : 2.2, z];
    const clipX = matrix[0] * point[0] + matrix[4] * point[1] + matrix[8] * point[2] + matrix[12];
    const clipY = matrix[1] * point[0] + matrix[5] * point[1] + matrix[9] * point[2] + matrix[13];
    const clipW = matrix[3] * point[0] + matrix[7] * point[1] + matrix[11] * point[2] + matrix[15];
    if (!clipW) return;
    const screenX = rect.left + ((clipX / clipW + 1) * rect.width) / 2;
    const screenY = rect.top + ((1 - clipY / clipW) * rect.height) / 2;
    const distance = Math.hypot(event.clientX - screenX, event.clientY - screenY);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  return closestIndex;
}

function StaticMap() {
  return <svg viewBox="0 0 760 500" aria-hidden="true" className="realm-static-map">
    <path d="M55 365 180 300l95 24 126-120 124 22 145-99 45 118-110 122-143 24-135 63-132-27Z" fill="#536D4D" stroke="#C59B55" strokeWidth="5"/>
    <path d="M630 20c-54 84-25 128-107 180s-17 103-84 152 7 105-46 153" fill="none" stroke="#78979A" strokeWidth="42"/>
    <path d="M50 410c115-55 188-119 265-127s136 13 202-61 108-79 190-144" fill="none" stroke="#D7BB80" strokeWidth="12" strokeDasharray="2 0"/>
    <g fill="#A47A49" stroke="#1D2927" strokeWidth="4">
      <path d="m110 337 24-37 24 37v53h-48z"/><path d="m219 260 24-35 24 35v53h-48z"/><path d="m344 203 24-40 24 40v52h-48z"/><path d="m493 219 24-36 24 36v54h-48z"/><path d="m602 137 24-41 24 41v55h-48z"/><path d="m503 358 24-36 24 36v49h-48z"/><path d="m306 373 24-40 24 40v52h-48z"/>
    </g>
  </svg>;
}

export function RealmScene3D({ progress = 0, selectedRegion = -1, regions, onSelectRegion, className = "" }: RealmScene3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(progress);
  const regionsRef = useRef(regions);
  const selectedRef = useRef(selectedRegion);
  const onSelectRef = useRef(onSelectRegion);
  const scheduleRef = useRef<(() => void) | null>(null);
  const uploadRef = useRef<(() => void) | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => { progressRef.current = progress; scheduleRef.current?.(); }, [progress]);
  useEffect(() => { regionsRef.current = regions; uploadRef.current?.(); }, [regions]);
  useEffect(() => { selectedRef.current = selectedRegion; uploadRef.current?.(); }, [selectedRegion]);
  useEffect(() => { onSelectRef.current = onSelectRegion; }, [onSelectRegion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { antialias: true, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;

    let program: WebGLProgram;
    let buffer: WebGLBuffer;
    try {
      program = makeProgram(gl);
      const createdBuffer = gl.createBuffer();
      if (!createdBuffer) throw new Error("Impossible de créer le buffer WebGL.");
      buffer = createdBuffer;
    } catch {
      return;
    }

    const positionLocation = gl.getAttribLocation(program, "a_position");
    const colorLocation = gl.getAttribLocation(program, "a_color");
    const matrixLocation = gl.getUniformLocation(program, "u_matrix");
    let visible = true;
    let frame = 0;
    let disposed = false;
    let vertexCount = 0;

    const uploadScene = () => {
      const vertices = createVertices(regionsRef.current, selectedRef.current);
      vertexCount = vertices.length / 6;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
      scheduleRef.current?.();
    };

    const draw = () => {
      frame = 0;
      if (disposed || !visible) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0.11, 0.17, 0.16, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(colorLocation);
      gl.vertexAttribPointer(colorLocation, 3, gl.FLOAT, false, 24, 12);

      const progressValue = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : progressRef.current;
      gl.uniformMatrix4fv(matrixLocation, false, sceneMatrix(progressValue, width, height));
      gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
    };

    const schedule = () => {
      if (!frame && visible && !disposed) frame = window.requestAnimationFrame(draw);
    };
    scheduleRef.current = schedule;
    uploadRef.current = uploadScene;
    uploadScene();
    const readyFrame = window.requestAnimationFrame(() => setWebglReady(true));

    const resize = new ResizeObserver(schedule);
    resize.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) schedule(); });
    visibility.observe(canvas);
    const contextLost = (event: Event) => { event.preventDefault(); setWebglReady(false); };
    const selectRegionAtPointer = (event: PointerEvent) => {
      if (!onSelectRef.current) return;
      const progressValue = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : progressRef.current;
      const regionIndex = pickRegion(event, canvas, progressValue);
      if (regionIndex >= 0) onSelectRef.current(regionIndex);
    };
    canvas.addEventListener("webglcontextlost", contextLost);
    canvas.addEventListener("pointerup", selectRegionAtPointer);
    schedule();

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(readyFrame);
      scheduleRef.current = null;
      uploadRef.current = null;
      resize.disconnect();
      visibility.disconnect();
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("pointerup", selectRegionAtPointer);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <div className={`realm-scene${webglReady ? " realm-scene-supported" : ""}${onSelectRegion ? " realm-scene-interactive" : ""} ${className}`} aria-hidden="true">
    <StaticMap/>
    <canvas ref={canvasRef} className={`realm-webgl${webglReady ? " realm-webgl-ready" : ""}`} />
  </div>;
}
