import assert from "node:assert/strict";
import { generateKey, hashKey, isWellFormed, bearer, displayPrefix, WindowLimiter } from "../src/api/keys-core.ts";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const k = generateKey();
assert.ok(isWellFormed(k) && k.startsWith("aria_live_") && k.length === 53);
assert.notEqual(generateKey(), k);
assert.match(hashKey(k), /^[0-9a-f]{64}$/);
assert.equal(displayPrefix(k).length, 14);
assert.deepEqual(bearer(null), { present: false, key: null });
assert.deepEqual(bearer(`Bearer ${k}`), { present: true, key: k });
assert.deepEqual(bearer("Bearer nope"), { present: true, key: null });
assert.deepEqual(bearer("Basic abc"), { present: true, key: null });
const lim = new WindowLimiter(2, 1000);
assert.ok(lim.allow("a", 0) && lim.allow("a", 1) && !lim.allow("a", 2) && lim.allow("b", 2) && lim.allow("a", 1500));

// file store: issue, use twice, unknown key
process.env.API_KEYS_STORE = "file";
process.env.API_KEYS_DIR = mkdtempSync(join(tmpdir(), "keys-"));
const { insertKey, useKey, issuedLastHour } = await import("../src/api/keys-store.ts");
await insertKey({ key_hash: hashKey(k), key_prefix: displayPrefix(k), label: null, email: null });
assert.equal(await issuedLastHour(), 1);
assert.equal(await useKey(hashKey(k)), 1);
assert.equal(await useKey(hashKey(k)), 2);
assert.equal(await useKey(hashKey(generateKey())), null);
console.log("keys OK");
