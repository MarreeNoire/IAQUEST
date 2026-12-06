import assert from "node:assert/strict";
import test from "node:test";
import { attemptInput, readJson, RequestBodyError } from "./validation";

test("un JSON mal formé est rejeté avant traitement", async () => {
  await assert.rejects(readJson(new Request("http://localhost", { method: "POST", body: "{" })), (error: unknown) => error instanceof RequestBodyError && error.status === 400);
});

test("une requête trop volumineuse est rejetée", async () => {
  await assert.rejects(readJson(new Request("http://localhost", { method: "POST", body: JSON.stringify({ prompt: "x".repeat(17_000) }) })), (error: unknown) => error instanceof RequestBodyError && error.status === 413);
});

test("une consigne dépassant la limite n’est pas acceptée", () => {
  const parsed = attemptInput.safeParse({ levelId: "level-1", prompt: "x".repeat(1201) });
  assert.equal(parsed.success, false);
});
