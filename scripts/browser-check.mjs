import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import db from "../src/data.json" with { type: "json" };
const url = process.argv[2];
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "chrome",
});
let server;
try {
  if (!url)
    server = await preview({
      preview: { host: "127.0.0.1", port: 4173, strictPort: true },
    });
  const p = await browser.newPage({
    viewport: { width: 1360, height: 940 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(7500);
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const title = () => p.locator(".hero div").innerText();
  const snap = async (name) => {
    if (!url && process.env.SCREENSHOTS === "1") {
      await p.evaluate(() => {
        window.scrollTo(0, 0);
        return document.fonts.ready;
      });
      await p.waitForTimeout(300);
      await p.screenshot({ path: "docs/" + name + ".png", fullPage: true });
    }
  };
  await p.goto(url || "http://127.0.0.1:4173/");
  await click("Продолжить");
  await p.locator(".hero").waitFor();
  await snap("desktop");
  await click("Источники");
  assert.equal(await p.locator("dialog a").count(), db.length);
  await p.keyboard.press("Escape");
  for (const name of ["Медленно моргает", "Тело расслаблено", "Шипит"])
    await click(name);
  assert.equal(await title(), "Признаки расходятся");
  assert.ok((await p.locator("article").innerText()).includes("Шипит"));
  await snap("conflict");
  await click("Черепаха");
  await click("Прячется");
  await click("Под лампой");
  assert.equal(await p.locator(".confidence").count(), 0);
  await p
    .locator("article")
    .getByText(/другая черепаха/)
    .waitFor();
  await snap("turtle");
  await click("Прячется");
  await click("Залезает на соседку");
  assert.equal(await title(), "Тут занято");
  await click("Кролик");
  await click("Бежит");
  await p
    .locator("article")
    .getByText(/Одного признака/)
    .waitFor();
  await snap("insufficient");
  await click("Громкий звук");
  await p.getByText(/делят первое место/).waitFor();
  assert.equal(await title(), "Хочу спрятаться");
  await p.locator("summary").first().click();
  await snap("rules");
  await click("Не полезно");
  assert.equal(await title(), "Что это за звук?");
  await snap("after-vote");
  await p.reload();
  assert.equal(await p.locator("#intro").count(), 0);
  await click("Кролик");
  await click("Бежит");
  await click("Громкий звук");
  assert.equal(await title(), "Что это за звук?");
  await click("Мои оценки");
  await p.locator("dialog summary").click();
  await p.locator("dialog").getByText("0 → -1", { exact: true }).waitFor();
  await snap("feedback");
  await click("Сбросить оценки");
  assert.equal(
    await p.evaluate(() => localStorage.getItem("lapa:changes:v1")),
    "[]",
  );
  assert.equal(await title(), "Хочу спрятаться");
  for (const animal of db) {
    await click(animal.name);
    for (const rule of animal.rules) {
      await click("Очистить");
      const inputs = rule.weights
        .slice(0, 8)
        .map((w, i) => ({ w, i }))
        .filter((x) => x.w > 0)
        .sort((a, b) => b.w - a.w)
        .slice(0, 2);
      for (const { i } of inputs) await click(animal.signals[i]);
      const context = rule.weights.slice(8);
      await click(animal.contexts[context.indexOf(Math.max(...context))]);
      assert.equal(await title(), rule.title);
      assert.equal(await p.locator(".hero ." + rule.mood).count(), 1);
      assert.equal(
        await p.locator("article > a").getAttribute("href"),
        animal.url,
      );
    }
  }
  console.log("24 interpretations, storage, reset and exceptions passed");
  await p.setViewportSize({ width: 320, height: 640 });
  await click("Признаки");
  await click("Перевод");
  await p.locator("summary").first().click();
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await p.setViewportSize({ width: 1360, height: 940 });
  for (const type of ["index", "data"]) {
    let release;
    const gate = new Promise((resolve) => (release = resolve));
    await p.route(
      new RegExp("/" + type + "-[^/]+[.]js$"),
      async (route) => {
        await gate;
        await route.abort();
      },
      { times: 1 },
    );
    const reload = p.reload({ waitUntil: "commit" });
    await reload;
    try {
      await p
        .getByText(
          type === "index" ? "Открываем ЛАПУ…" : "Загружаем справочник…",
          { exact: true },
        )
        .waitFor();
      if (type === "data") await snap("loading");
    } finally {
      release();
    }
    await p.getByText(/Попробовать снова/).click();
    await p.locator(".hero").waitFor();
  }
  await p.evaluate(() => localStorage.setItem("lapa:feedback:v1", "broken"));
  await p.reload();
  await p.locator("article [role=alert]").waitFor();
  await click("Мои оценки");
  await click("Сбросить оценки");
  assert.equal(
    await p.evaluate(() => localStorage.getItem("lapa:changes:v1")),
    "[]",
  );
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw Error("Storage disabled");
    };
  });
  await click("Полезно");
  await p.locator("article [role=alert]").waitFor();
  console.log("Loading, retry and storage failures passed");
} finally {
  await browser.close();
  server?.httpServer.close();
}
