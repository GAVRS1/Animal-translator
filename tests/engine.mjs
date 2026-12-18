import test from "node:test";
import assert from "node:assert/strict";
import { analyze, rate, restoreLabels } from "../src/engine.ts";
import db from "../src/data.json" with { type: "json" };
for (const a of db)
  test(a.name, () => {
    assert.equal(analyze(a, [0], {}).length, 0);
    assert.equal(analyze(a, [8], {}).length, 0);
    for (const rule of a.rules)
      assert.equal(rule.weights.length, a.signals.length + a.contexts.length);
    assert.ok(analyze(a, [0, 1, 8], {}).length);
  });
test("feedback changes ties only within a level", () => {
  let a = db[2],
    first = analyze(a, [0, 10], {})[0],
    votes = rate({}, first.id, -1);
  assert.notEqual(analyze(a, [10, 0], votes)[0].id, first.id);
  assert.equal(analyze(a, [0, 10], {})[0].id, first.id);
  for (let i = 0; i < 5; i++) votes = rate(votes, first.id, -1);
  assert.equal(votes[first.id], -2);
  assert.equal(analyze(a, [0, 5, 10], votes)[0].offset, 0);
  assert.equal(analyze(a, [0, 10], votes)[1].level, first.level);
});

test("previous labels keep existing feedback after copy updates", () => {
  const old = {
    "Кошка:Хвост вверх, Во время ласки → Мне тревожно": -1,
    "Собака:Игровой поклон, Во время игры → Давай играть": 2,
  };
  const updated = restoreLabels(old);
  assert.equal(
    updated["Кошка:Подняла хвост, Когда её гладят → Мне не по себе"],
    -1,
  );
  assert.equal(analyze(db[1], [0, 8], updated)[0].offset, 2);
  assert.deepEqual(restoreLabels(updated), updated);
});
