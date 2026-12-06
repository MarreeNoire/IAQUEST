import assert from "node:assert/strict";
import test from "node:test";
import { createWorld, hashSeed, nearestPad, clampToIsland, terrainHeight, pathPointAt } from "@/lib/map-world";

test("hashSeed est stable et distingue deux slugs", () => {
  assert.equal(hashSeed("assistant-practice"), hashSeed("assistant-practice"));
  assert.notEqual(hashSeed("assistant-practice"), hashSeed("code-agent"));
});

test("createWorld est déterministe et varie par parcours", () => {
  const a = createWorld("assistant-practice", 13);
  const b = createWorld("assistant-practice", 13);
  const c = createWorld("code-agent", 12);
  assert.deepEqual(a.pads, b.pads);
  assert.deepEqual(a.decor, b.decor);
  assert.deepEqual(a.palette, b.palette);
  assert.equal(a.landmark, b.landmark);
  assert.notEqual(a.seed, c.seed);
});

test("le terrain est continu, émergé au centre et sous l’eau au bord", () => {
  assert.ok(terrainHeight(0, 0) > 0.5);
  assert.ok(terrainHeight(50, 0) < -0.3);
  for (let x = -40; x <= 40; x += 2) {
    for (let z = -40; z <= 40; z += 2) {
      assert.ok(Math.abs(terrainHeight(x + 2, z) - terrainHeight(x, z)) < 1.6);
    }
  }
});

test("les dalles suivent le chemin, le relief et restent sur l’île", () => {
  const world = createWorld("assistant-practice", 13);
  assert.equal(world.pads.length, 13);
  for (let index = 0; index < world.pads.length; index += 1) {
    const pad = world.pads[index];
    assert.ok(Math.hypot(pad.x, pad.z) < world.islandRadius);
    assert.ok(Math.abs(pad.y - world.heightAt(pad.x, pad.z)) < 1e-9);
    if (index > 0) assert.ok(pad.t > world.pads[index - 1].t);
  }
  assert.ok(Math.hypot(pathPointAt(0).x, pathPointAt(0).z) < world.islandRadius);
  assert.ok(Math.hypot(pathPointAt(1).x, pathPointAt(1).z) < world.islandRadius);
});

test("le décor évite le chemin, les dalles et le bord", () => {
  const world = createWorld("assistant-practice", 13);
  const samples = Array.from({ length: 80 }, (_, index) => world.pathPointAt(index / 79));
  for (const tree of world.decor.trees) {
    assert.ok(Math.hypot(tree.x, tree.z) < 40);
    const distance = Math.min(...samples.map((point) => Math.hypot(tree.x - point.x, tree.z - point.z)));
    assert.ok(distance > 3);
    for (const pad of world.pads) assert.ok(Math.hypot(tree.x - pad.x, tree.z - pad.z) > 2.8);
  }
});

test("clampToIsland et nearestPad répondent correctement", () => {
  const clamped = clampToIsland(100, 0, 42);
  assert.ok(Math.hypot(clamped.x, clamped.z) <= 42);
  const world = createWorld("assistant-practice", 13);
  const pad = world.pads[4];
  const nearest = nearestPad(world, pad.x, pad.z);
  assert.equal(nearest.index, 4);
  assert.ok(nearest.distance < 1e-9);
});
