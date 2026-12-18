import type data from "./data.json";
export type Animal = (typeof data)[number];
export type Votes = Record<string, number>;
export function analyze(a: Animal, chosen: number[], votes: Votes) {
  const ids = [...new Set(chosen)].sort((a, b) => a - b);
  const labels = [...a.signals, ...a.contexts];
  const key = a.name + ":" + ids.map((i) => labels[i]).join(", ");
  if (ids.length < 2) return [];
  return a.rules
    .map((rule, i) => {
      const parts = ids.map((id) => ({
        name: labels[id],
        points: rule.weights[id],
      }));
      const score = parts.reduce((sum, p) => sum + p.points, 0);
      const level = score >= 7 ? 3 : score >= 5 ? 2 : 1;
      const id = key + " → " + rule.title;
      const offset = votes[id] || 0;
      const supported = ids.some(
        (j) => j < a.signals.length && rule.weights[j] > 0,
      );
      return { ...rule, score, level, id, offset, parts, supported, i };
    })
    .filter((r) => r.supported && r.score >= 2)
    .sort(
      (a, b) =>
        b.level - a.level ||
        b.score + b.offset - (a.score + a.offset) ||
        a.i - b.i,
    );
}
export function rate(votes: Votes, id: string, delta: number) {
  return {
    ...votes,
    [id]: Math.max(-2, Math.min(2, (votes[id] || 0) + delta)),
  };
}
