import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "@/lib/map-world";
import {
  cameraBasis,
  cameraPosition,
  headingTo,
  isDragGesture,
  moveOnIsland,
  spawnForIndex,
  stepToward,
} from "@/lib/map-motion";

test("cameraBasis oriente l’avant vers -Z et la droite vers +X à yaw 0", () => {
  const basis = cameraBasis(0);
  assert.deepEqual(basis.forward, { x: 0, z: -1 });
  assert.deepEqual(basis.right, { x: 1, z: 0 });
});

test("moveOnIsland est relatif à la caméra, normalise la diagonale et court plus vite", () => {
  const walk = moveOnIsland({ x: 0, z: 0 }, { forward: 1, strafe: 0, run: false }, 0, 1, 42);
  assert.ok(Math.abs(walk.z + 6) < 1e-9);
  const diagonal = moveOnIsland({ x: 0, z: 0 }, { forward: 1, strafe: 1, run: false }, 0, 1, 42);
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) - 6) < 1e-9);
  const run = moveOnIsland({ x: 0, z: 0 }, { forward: 1, strafe: 0, run: true }, 0, 1, 42);
  assert.ok(Math.abs(run.z + 10) < 1e-9);
});

test("moveOnIsland ne sort pas du rayon de l’île", () => {
  const result = moveOnIsland({ x: 41.9, z: 0 }, { forward: 0, strafe: 1, run: true }, 0, 1, 42);
  assert.ok(Math.hypot(result.x, result.z) <= 42 + 1e-9);
});

test("cameraPosition garde la distance demandée et reste au-dessus de la cible", () => {
  const camera = cameraPosition({ x: 0, y: 1, z: 0 }, 0, 0.5, 18);
  assert.ok(Math.abs(Math.hypot(camera.x, camera.y - 1, camera.z) - 18) < 1e-9);
  assert.ok(camera.y > 1);
  assert.ok(camera.z > 0);
});

test("stepToward s’arrête pile sur la cible", () => {
  const arrival = stepToward({ x: 0, z: 0 }, { x: 1, z: 0 }, 2, 1);
  assert.deepEqual(arrival.position, { x: 1, z: 0 });
  assert.equal(arrival.arrived, true);
  const partial = stepToward({ x: 0, z: 0 }, { x: 10, z: 0 }, 2, 1);
  assert.deepEqual(partial.position, { x: 2, z: 0 });
  assert.equal(partial.arrived, false);
});

test("spawnForIndex place le pion derrière la dalle choisie", () => {
  const world = createWorld("assistant-practice", 13);
  const spawn = spawnForIndex(world, 3);
  const pad = world.pads[3];
  assert.ok(Math.hypot(spawn.x - pad.x, spawn.z - pad.z) < 3);
  assert.ok(Number.isFinite(spawn.heading));
});

test("headingTo et isDragGesture", () => {
  assert.ok(Math.abs(headingTo({ x: 0, z: 0 }, { x: 0, z: 1 })) < 1e-9);
  assert.equal(isDragGesture(4, 4), false);
  assert.equal(isDragGesture(10, 2), true);
});
