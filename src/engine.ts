import type data from "./data.json";
export type Animal = (typeof data)[number];
export type Votes = Record<string, number>;
// Only compare signals observed at the same moment.
export function conflict(a: Animal, chosen: number[]) {
  return a.conflicts
    .find((pair) => pair.every((i) => chosen.includes(i)))
    ?.map((i) => a.signals[i]);
}
export function analyze(a: Animal, chosen: number[], votes: Votes) {
  const ids = [...new Set(chosen)].sort((a, b) => a - b);
  const labels = [...a.signals, ...a.contexts];
  const key = a.name + ":" + ids.map((i) => labels[i]).join(", ");
  if (ids.length < 2 || conflict(a, ids)) return [];
  return a.rules
    .map((rule, i) => {
      const parts = ids.map((id) => ({
        name: labels[id],
        context: id >= a.signals.length,
        points: rule.weights[id],
      }));
      const score = parts.reduce((sum, p) => sum + p.points, 0);
      const level = score >= 7 ? 3 : score >= 5 ? 2 : 1;
      const id = key + " → " + rule.title;
      const offset = votes[id] || 0;
      // Never let extra positives or feedback override a veto or a missing prerequisite.
      const supported =
        !parts.some((p) => p.points <= -2) &&
        rule.requires.every((group) => group.some((id) => ids.includes(id))) &&
        ids.some((j) => j < a.signals.length && rule.weights[j] > 0);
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

// Older feedback keys contain the exact UI labels shown at the time of the vote.
const renamed: Record<string, string> = {
  "Хвост вверх": "Подняла хвост",
  "Во время ласки": "Когда её гладят",
  "Игровой поклон": "Припала на передние лапы",
  "К ней тянутся": "К ней тянут руку",
  "Стучит лапой": "Стучит задней лапой",
  "Уши насторожены": "Навострил уши",
  "Рядом рука": "К нему тянут руку",
  "Голова высоко": "Высоко держит голову",
  "Водит ушами": "Поворачивает уши",
  "Трепещет когтями": "Шевелит когтями",
  "Касается морды другой": "Трогает мордочку соседки",
  "Напротив другой черепахи": "Лицом к другой черепахе",
  "Мне тревожно": "Мне не по себе",
  "Мне нужно пространство": "Пока хватит",
  "Я настроена дружелюбно": "Давай знакомиться",
  "Мне комфортно": "Как хорошо полежать",
  "Мне уютно": "Я уже засыпаю",
  "Хочу пообщаться": "Побудь со мной",
  "Я возбуждён": "Вот это да",
  "Дай мне место": "Не трогай меня",
  "Я насторожилась": "Я прислушиваюсь",
  "Заметишь меня?": "Обрати на меня внимание",
  "Мы делим место": "Тут занято",
};
export function restoreLabels(votes: Votes): Votes {
  return Object.fromEntries(
    Object.entries(votes).map(([id, value]) => [
      id.replace(/[^:,→]+/g, (part) =>
        part.replace(part.trim(), renamed[part.trim()] ?? part.trim()),
      ),
      value,
    ]),
  );
}
