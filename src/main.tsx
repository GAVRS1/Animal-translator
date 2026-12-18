import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  SlidersHorizontal,
  Check,
  Plus,
  RotateCcw,
  ArrowUpRight,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  X,
  MessageCircle,
  Info,
} from "lucide-react";
import { analyze, rate, type Votes, type Animal } from "./engine.ts";
import { Pet } from "./Pet";
import "@fontsource-variable/manrope";
import "./style.css";
const storage = "lapa:feedback:v1";
function restore() {
  try {
    const x = JSON.parse(localStorage.getItem(storage) || "{}");
    if (
      !x ||
      Array.isArray(x) ||
      typeof x !== "object" ||
      Object.values(x).some(
        (v) => typeof v !== "number" || !Number.isInteger(v) || Math.abs(v) > 2,
      )
    )
      throw Error();
    return { votes: x as Votes, error: false };
  } catch {
    return { votes: {}, error: true };
  }
}
const initial = restore(),
  signed = (v: number) => (v > 0 ? "+" + v : String(v));
function App({ db }: { db: Animal[] }) {
  const [page, go] = useState(0);
  function changePage(next: number) {
    go(next);
    window.scrollTo(0, 0);
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>("main")
        ?.focus({ preventScroll: true }),
    );
  }
  const [n, setN] = useState(0),
    [signals, set] = useState<number[]>([0, 1]),
    [ctx, context] = useState(0);
  const [votes, save] = useState<Votes>(initial.votes),
    [error, fail] = useState(initial.error);
  const [panel, show] = useState(""),
    [notice, tell] = useState("");
  const a = db[n],
    results = analyze(
      a,
      [...signals, ...(ctx < 0 ? [] : [ctx + a.signals.length])],
      votes,
    ),
    best = results[0];
  function persist(next: Votes) {
    save(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      fail(false);
    } catch {
      fail(true);
    }
  }
  function clear(i = n) {
    setN(i);
    set([]);
    context(-1);
    tell("");
  }
  function group(items: string[], single = false) {
    return (
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => {
          const active = single ? ctx === i : signals.includes(i);
          return (
            <button
              key={item}
              aria-pressed={active}
              className="chip"
              onClick={() => {
                tell("");
                if (single) context(active ? -1 : i);
                else
                  set(
                    active ? signals.filter((x) => x !== i) : [...signals, i],
                  );
              }}
            >
              {active ? <Check /> : <Plus />}
              {item}
            </button>
          );
        })}
      </div>
    );
  }
  function vote(d: number) {
    const next = rate(votes, best.id, d);
    persist(next);
    tell(
      "«" +
        best.title +
        "» · " +
        signed(best.offset) +
        " → " +
        signed(next[best.id]) +
        (next[best.id] === best.offset
          ? " · Достигнут предел"
          : " · Оценка учтена"),
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <header>
        <nav className="wrap flex items-center justify-between">
          <button
            className="brand"
            aria-label="ЛАПА — к выбору питомца"
            onClick={() => changePage(0)}
          >
            <img src={import.meta.env.BASE_URL + "lapa.svg"} alt="" />
            ЛАПА
          </button>
          <div className="flex gap-2">
            <button onClick={() => show("Источники")}>
              <BookOpen />
              Источники
            </button>
            <button onClick={() => show("Адаптация")}>
              <SlidersHorizontal />
              Адаптация
            </button>
          </div>
        </nav>
      </header>
      <main className="wrap" tabIndex={-1} data-page={page}>
        <div className="progress mobileOnly" aria-label="Этапы перевода">
          {["Питомец", "Признаки", "Перевод"].map((step, i) => (
            <button
              key={step}
              onClick={() => changePage(i)}
              aria-current={page === i ? "step" : undefined}
            >
              {step}
            </button>
          ))}
        </div>
        <div className="grid lg:grid-cols-[1.13fr_1fr] gap-6 items-start">
          <section className="box">
            <div className="choose">
              <div className="flex justify-between items-center">
                <h2>
                  <b>1</b>Кто ваш питомец?
                </h2>
                <button className="muted" onClick={() => clear()}>
                  <RotateCcw />
                  Очистить
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {db.map((pet, i) => (
                  <button
                    key={pet.name}
                    className={"pet p" + i}
                    aria-pressed={n === i}
                    onClick={() => {
                      if (n !== i) clear(i);
                    }}
                  >
                    <Pet n={i} mood={n === i ? best?.mood : undefined} />
                    {pet.name}
                    {n === i && (
                      <i>
                        <Check size={14} />
                      </i>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="observe">
              <div className="mobileOnly petRow">
                <Pet n={n} mood={best?.mood} />
                <strong>{a.name}</strong>
                <button className="muted" onClick={() => clear()}>
                  <RotateCcw />
                  Очистить
                </button>
              </div>
              <h2>
                <b>2</b>Что делает{" "}
                {n === 5 ? "красноухая черепаха" : a.name.toLowerCase()}?
              </h2>
              {group(a.signals)}
              <h2>
                <b>3</b>В какой ситуации?
              </h2>
              {group(a.contexts, true)}
              <p className="hint mobileOnly" role="status">
                {!signals.length
                  ? "Отметьте хотя бы один признак."
                  : !best
                    ? "Уточните ситуацию или добавьте признак."
                    : "Можно посмотреть перевод."}
              </p>
            </div>
          </section>
          <aside className="box" aria-live="polite">
            <div className="top">
              <div className="flex justify-between items-center">
                <strong>
                  <MessageCircle />
                  Перевод
                </strong>
                <small>● Автоматически</small>
              </div>
              <motion.div
                key={n + "-" + best?.title}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="hero"
              >
                <Pet n={n} mood={best?.mood} />
                <div>{best ? "«" + best.title + "»" : "Расскажите больше"}</div>
              </motion.div>
            </div>
            <article>
              <p className="mobileOnly summary">
                {[a.name, ...signals.map((i) => a.signals[i]), a.contexts[ctx]]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {best ? (
                <>
                  <p>{best.detail}</p>
                  <div className="confidence">
                    <span>Уверенность</span>
                    <strong>
                      {["", "Низкая", "Средняя", "Высокая"][best.level]}
                      <span className="flex gap-1">
                        {[1, 2, 3].map((i) => (
                          <i
                            key={i}
                            style={{ opacity: i <= best.level ? 1 : 0.18 }}
                          />
                        ))}
                      </span>
                    </strong>
                  </div>
                  <details>
                    <summary>
                      Как получен результат <ChevronDown />
                    </summary>
                    <p>
                      Баллы показывают совпадение с правилами. От 2 — низкая
                      уверенность, от 5 — средняя, от 7 — высокая. Это условная
                      шкала, а не вероятность.
                    </p>
                    {results.map((r) => (
                      <div className="math" key={r.id}>
                        <strong>{r.title}</strong>
                        {r.parts.map((p) => (
                          <div key={p.name}>
                            {p.name} <span>{signed(p.points)}</span>
                          </div>
                        ))}
                        <div>
                          Баллы с поправкой{" "}
                          <span>
                            {r.score} + ({signed(r.offset)}) ={" "}
                            {r.score + r.offset}
                          </span>
                        </div>
                      </div>
                    ))}
                  </details>
                  <h3>Другие объяснения</h3>
                  {results.length < 2 ? (
                    <p className="sub">Других совпадений недостаточно.</p>
                  ) : (
                    results.slice(1).map((r) => (
                      <details key={r.id}>
                        <summary>
                          {r.title}
                          <small>
                            {["", "Низкая", "Средняя", "Высокая"][r.level]}
                          </small>
                          <ChevronDown />
                        </summary>
                        <p>{r.detail}</p>
                      </details>
                    ))
                  )}
                </>
              ) : (
                <p>
                  {signals.length === 0
                    ? "Выберите хотя бы один признак поведения."
                    : signals.length === 1 && ctx < 0
                      ? "Одного признака мало. Добавьте ещё один или укажите ситуацию."
                      : "Недостаточно данных для вывода. Проверьте сочетание признаков."}
                </p>
              )}
              <a href={a.url} target="_blank" rel="noreferrer">
                <BookOpen />
                {a.source}
                <ArrowUpRight />
              </a>
              {best && (
                <div className="feedback">
                  Полезный перевод?
                  <button aria-label="Полезно" onClick={() => vote(1)}>
                    <ThumbsUp />
                  </button>
                  <button aria-label="Не полезно" onClick={() => vote(-1)}>
                    <ThumbsDown />
                  </button>
                </div>
              )}
              {notice && <p className="sub">{notice}</p>}
              {error && (
                <p role="alert">
                  Хранилище недоступно или данные повреждены. Проверьте
                  настройки браузера.
                </p>
              )}
            </article>
          </aside>
        </div>
        <footer>
          <Info />
          Трактовки приблизительны и не заменяют консультацию ветеринара.
        </footer>
        <div className="mobileOnly actions">
          {page > 0 && (
            <button onClick={() => changePage(page - 1)}>
              <ArrowLeft />
              Назад
            </button>
          )}
          <button onClick={() => changePage((page + 1) % 3)}>
            {["Выбрать признаки", "Показать перевод", "К питомцам"][page]}
            <ArrowRight />
          </button>
        </div>
      </main>
      {panel && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => show("")}
        >
          <div className="flex justify-between">
            <h2>{panel}</h2>
            <button aria-label="Закрыть" onClick={() => show("")}>
              <X />
            </button>
          </div>
          {panel === "Источники" ? (
            <>
              <p>
                Основа правил — материалы о поведении животных. Баллы и пороги
                подобраны для прототипа.
              </p>
              {db.map((p) => (
                <a key={p.name} href={p.url} target="_blank" rel="noreferrer">
                  {p.name} · {p.source}
                  <ArrowUpRight />
                </a>
              ))}
            </>
          ) : (
            <>
              <p>
                Оценка «Полезно» добавляет 1 балл, «Не полезно» вычитает 1.
                Пределы от −2 до +2. Меняется только порядок версий одного
                уровня уверенности при тех же признаках и ситуации.
              </p>
              <p>Поправки хранятся в этом браузере на этом сайте.</p>
              {Object.entries(votes).map(([id, v]) => (
                <div className="math" key={id}>
                  {id} <strong>{signed(v)}</strong>
                </div>
              ))}
              {!Object.keys(votes).length && (
                <p>Оценок пока нет. Все поправки равны нулю.</p>
              )}
              <button
                className="chip"
                onClick={() => {
                  persist({});
                  tell("Поправки сброшены");
                  show("");
                }}
              >
                <RotateCcw />
                Сбросить адаптацию
              </button>
            </>
          )}
        </dialog>
      )}
    </MotionConfig>
  );
}
function Load() {
  const [db, ready] = useState<Animal[]>(),
    [failed, fail] = useState(false);
  useEffect(() => {
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : Math.max(0, 2100 - performance.now());
    Promise.all([
      import("./data.json"),
      new Promise((resolve) => setTimeout(resolve, delay)),
    ])
      .then(([m]) => ready(m.default))
      .catch(() => fail(true))
      .finally(() => document.getElementById("intro")?.remove());
  }, []);
  if (failed)
    return (
      <main className="wrap">
        <button onClick={() => location.reload()}>
          Не удалось загрузить правила. Повторить
        </button>
      </main>
    );
  return db ? <App db={db} /> : null;
}
createRoot(document.getElementById("root")!).render(<Load />);
