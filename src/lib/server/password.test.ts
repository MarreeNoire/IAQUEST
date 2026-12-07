import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "./password";

test("un mot de passe haché peut être vérifié", async () => {
  const stored = await hashPassword("une-phrase-secrete-42");
  assert.match(stored, /^scrypt\$[^$]+\$[^$]+$/);
  assert.equal(await verifyPassword("une-phrase-secrete-42", stored), true);
});

test("un mauvais mot de passe est refusé", async () => {
  const stored = await hashPassword("une-phrase-secrete-42");
  assert.equal(await verifyPassword("une-autre-phrase-42", stored), false);
});

test("un hachage absent ou malformé est refusé sans lever d’erreur", async () => {
  assert.equal(await verifyPassword("peu-importe", null), false);
  assert.equal(await verifyPassword("peu-importe", "bcrypt$sel$hash"), false);
  assert.equal(await verifyPassword("peu-importe", "scrypt$sel"), false);
});
