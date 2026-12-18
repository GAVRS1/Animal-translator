import test from "node:test";
import assert from "node:assert/strict";
import { analyze, conflict, rate } from "../src/engine.ts";
import db from "../src/data.json" with { type: "json" };

test("A hiss cannot be masked by a friendly greeting", () => {
  const ids = [0, 1, 2, 4, 6, 8];
  assert.ok(conflict(db[0], ids).includes("Шипит"));
  assert.deepEqual(analyze(db[0], ids, {}), []);
  assert.equal(analyze(db[0], [0, 1, 8], {})[0].score, 8);
});
test("A lamp is not evidence that two turtles compete", () => {
  const turtle = db[5];
  assert.deepEqual(analyze(turtle, [7, 11], {}), []);
  assert.equal(analyze(turtle, [5, 11], {})[0].title, "Тут занято");
  assert.equal(analyze(turtle, [0, 8], {})[0].title, "Когда обед?");
});
test("Feedback never overrides evidence or changes confidence across all choices", () => {
  let count = 0,
    empty = 0,
    ties = 0;
  for (const a of db) {
    const reached = new Set();
    for (const r of a.rules) {
      assert.ok(r.section && r.reason);
      assert.ok(r.requires.flat().every((i) => i >= 0 && i < r.weights.length));
    }
    for (let mask = 0; mask < 2 ** a.signals.length; mask++)
      for (let ctx = -1; ctx < a.contexts.length; ctx++) {
        const ids = a.signals.flatMap((_, i) => (mask & (1 << i) ? [i] : []));
        if (ctx >= 0) ids.push(ctx + a.signals.length);
        count++;
        const rows = analyze(a, ids, {});
        if (ids.length < 2 || conflict(a, ids)) assert.equal(rows.length, 0);
        if (!rows.length) {
          empty++;
          continue;
        }
        const first = rows[0];
        reached.add(first.i);
        if (rows[1]?.score === first.score) ties++;
        for (const r of rows) {
          assert.equal(
            r.score,
            r.parts.reduce((n, p) => n + p.points, 0),
          );
          assert.ok(r.score >= 2 && r.parts.every((p) => p.points > -2));
          assert.ok(r.parts.some((p) => !p.context && p.points > 0));
          assert.equal(
            r.parts.filter((p) => p.context).length,
            Number(ctx >= 0),
          );
          if (a.name === "Черепаха" && r.title === "Тут занято")
            assert.ok(ids.some((i) => [4, 5, 10].includes(i)));
        }
        for (const delta of [-1, 1]) {
          let votes = {};
          for (let i = 0; i < 3; i++) votes = rate(votes, first.id, delta);
          assert.equal(votes[first.id], 2 * delta);
          const after = analyze(a, [...ids].reverse(), votes);
          assert.equal(after.length, rows.length);
          assert.equal(after[0].level, first.level);
          for (const r of rows)
            assert.equal(after.find((x) => x.id === r.id).level, r.level);
        }
      }
    assert.equal(reached.size, a.rules.length, a.name);
  }
  assert.equal(count, 7680);
  console.log({ count, empty, ties });
});
