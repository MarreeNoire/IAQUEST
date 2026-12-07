import assert from "node:assert/strict";
import test from "node:test";
import { duelOutcome, duelXp } from "./duel-rules";

test("le meilleur score gagne, un score égal est un match nul", () => {
  assert.equal(duelOutcome(80, 60), "host");
  assert.equal(duelOutcome(40, 90), "joiner");
  assert.equal(duelOutcome(70, 70), "tie");
});

test("les XP de duel récompensent la participation et la victoire", () => {
  assert.deepEqual(duelXp("host"), { host: 20, joiner: 10 });
  assert.deepEqual(duelXp("joiner"), { host: 10, joiner: 20 });
  assert.deepEqual(duelXp("tie"), { host: 15, joiner: 15 });
});
