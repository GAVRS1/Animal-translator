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
import {
  analyze,
  conflict,
  rate,
  restoreLabels,
  type Votes,
  type Animal,
} from "./engine.ts";
import { Pet } from "./Pet";

import "./style.css";
const storage = "lapa:feedback:v1";
const logKey = "lapa:changes:v1";
type Change = { id: string; before: number; after: number };
function readChanges(): Change[] {
  try {
    const history = JSON.parse(localStorage.getItem(logKey) || "[]");
    if (Array.isArray(history))
      return history
        .filter(
          (item) =>
            typeof item?.id === "string" &&
            [item.before, item.after].every(
              (v) => Number.isInteger(v) && Math.abs(v) <= 2,
            ),
        )
        .slice(0, 20);
  } catch {
    /* A broken log must not hide valid feedback. */
  }
  return [];
}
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
    return { votes: restoreLabels(x as Votes), error: false };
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
  const pair = conflict(a, signals);
  const shared =
    best && results.filter((r) => r.score === best.score).length > 1;
  const topTie =
    best &&
    results
      .slice(1)
      .some(
        (r) =>
          r.level === best.level &&
          r.score + r.offset === best.score + best.offset,
      );
  const clarification = pair
    ? "Вы отметили «" +
      pair.join("» и «") +
      "». Уточните, что происходило в один и тот же момент. Если поведение менялось, разберите каждый эпизод отдельно."
    : !signals.length
      ? "Отметьте, что делает питомец. Можно выбрать несколько вариантов."
      : n === 5 && signals.includes(7) && !best
        ? "Черепаха может прятаться по разным причинам. Есть ли рядом другая черепаха? Если да, отметьте, как они взаимодействуют."
        : signals.length === 1 && ctx < 0
          ? "Одного признака мало. Что ещё делает питомец и что происходит рядом?"
          : "Пока ни одна версия не подходит. Проверьте признаки или уточните ситуацию.";
  const [changes, setChanges] = useState(readChanges);
  function persist(next: Votes, log: Change[] = []) {
    setChanges(log);
    save(next);
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      localStorage.setItem(logKey, JSON.stringify(log));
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
    const after = next[best.id];
    persist(
      next,
      after === best.offset
        ? changes
        : [{ id: best.id, before: best.offset, after }, ...changes].slice(
            0,
            20,
          ),
    );
    tell(
      next[best.id] === best.offset
        ? "Вы уже поставили предельную оценку"
        : "Оценка перевода «" +
            best.title +
            "» изменилась с " +
            signed(best.offset) +
            " до " +
            signed(next[best.id]),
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
            <button onClick={() => show("Мои оценки")}>
              <SlidersHorizontal />
              Мои оценки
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
                <h2>Выберите питомца</h2>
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
                Что делает{" "}
                {n === 5 ? "красноухая черепаха" : a.name.toLowerCase()}?
              </h2>
              {group(a.signals)}
              <h2>Что происходит вокруг?</h2>
              {group(a.contexts, true)}
              <p className="hint mobileOnly" role="status">
                {best ? "Перевод готов" : clarification}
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
              </div>
              <motion.div
                key={n + "-" + best?.title}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="hero"
              >
                <Pet n={n} mood={best?.mood} />
                <div>
                  {best
                    ? best.title
                    : pair
                      ? "Признаки расходятся"
                      : "Пока непонятно"}
                </div>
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
                  {topTie ? (
                    <p className="sub">
                      Несколько версий делят первое место. Сравните их ниже.
                    </p>
                  ) : shared ? (
                    <p className="sub">
                      По признакам есть равные версии. Порядок показан с учётом
                      ваших оценок.
                    </p>
                  ) : null}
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
                  <p className="scale">
                    Шкала показывает, насколько признаки совпали с правилом. Это
                    не вероятность.
                  </p>
                  <details>
                    <summary>
                      Почему такой перевод? <ChevronDown />
                    </summary>
                    <p>
                      Чем больше баллов, тем лучше подходит версия. Уверенность
                      низкая при 2–4 баллах, средняя при 5–6 и высокая от 7.
                      Если признак противоречит версии на два балла или больше,
                      мы её исключаем. Ваши оценки влияют только на порядок
                      версий.
                    </p>
                    {results.map((r) => (
                      <div className="math" key={r.id}>
                        <strong>{r.title}</strong>
                        <p>{r.reason}</p>
                        {r.parts.map((p) => (
                          <div key={p.name}>
                            <span>
                              {p.context ? "Ситуация" : "Признак"} · {p.name}
                            </span>{" "}
                            <span>{signed(p.points)}</span>
                          </div>
                        ))}
                        <div>
                          Итог с оценками{" "}
                          <span>
                            {r.score} {r.offset < 0 ? "−" : "+"}{" "}
                            {Math.abs(r.offset)} = {r.score + r.offset}
                          </span>
                        </div>
                        <a href={a.url} target="_blank" rel="noreferrer">
                          {a.source} · {r.section}
                          <ArrowUpRight />
                        </a>
                      </div>
                    ))}
                  </details>
                  <h3>Другие версии</h3>
                  {results.length < 2 ? (
                    <p className="sub">Пока подходит только одна версия.</p>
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
                <p>{clarification}</p>
              )}
              <a href={a.url} target="_blank" rel="noreferrer">
                <BookOpen />
                {a.source}
                <ArrowUpRight />
              </a>
              {best && (
                <div className="feedback">
                  Перевод помог?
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
                  Не удалось прочитать или сохранить оценки. Проверьте,
                  разрешает ли браузер хранить данные сайта.
                </p>
              )}
            </article>
          </aside>
        </div>
        <footer>
          <Info />
          Если вас беспокоит здоровье питомца, обратитесь к ветеринару.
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
                Здесь можно прочитать о повадках каждого питомца. Описания мы
                взяли из этих материалов, а баллы подобрали сами.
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
                Нажмите на палец вверх, чтобы добавить балл, или на палец вниз,
                чтобы снять балл. Оценка может меняться от −2 до +2.
              </p>
              <p>
                При одинаковом уровне уверенности Лапа сначала покажет версию с
                большей суммой баллов. Оценка действует только для тех же
                признаков и ситуации в этом браузере.
              </p>
              {changes.length > 0 && (
                <details>
                  <summary>
                    Последние изменения <ChevronDown />
                  </summary>
                  {changes.map((c, i) => (
                    <div className="math" key={i}>
                      {c.id.replace(":", " · ")}
                      <strong>
                        {signed(c.before)} → {signed(c.after)}
                      </strong>
                    </div>
                  ))}
                </details>
              )}
              {Object.keys(votes).length > 0 && <h3>Текущие оценки</h3>}{" "}
              {Object.entries(votes).map(([id, v]) => (
                <div className="math" key={id}>
                  {id.replace(":", " · ")} <strong>{signed(v)}</strong>
                </div>
              ))}
              {!Object.keys(votes).length && (
                <p>Здесь появятся переводы, которые вы оцените.</p>
              )}
              <button
                className="chip"
                onClick={() => {
                  persist({});
                  tell("Оценки сброшены");
                  show("");
                }}
              >
                <RotateCcw />
                Сбросить оценки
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
    import("./data.json").then((m) => ready(m.default)).catch(() => fail(true));
  }, []);
  if (failed)
    return (
      <main className="wrap">
        <button onClick={() => location.reload()}>
          Не удалось открыть переводчик. Попробовать снова
        </button>
      </main>
    );
  return db ? (
    <App db={db} />
  ) : (
    <div className="boot" role="status">
      Загружаем справочник…
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Load />);
