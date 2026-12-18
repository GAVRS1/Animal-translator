export function statusPage(code) {
  const lost = code === 404;
  const title = lost ? "Страница не найдена" : "Слишком много запросов";
  return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${code} · ${title} — ЛАПА</title>
<link rel="stylesheet" href="/fonts/shantell.css"><style>
*{box-sizing:border-box}body{margin:0;display:grid;place-items:center;min-height:100svh;background:#f7f7f0;color:#203a35;text-align:center;font:16px/1.5 "Shantell Sans",sans-serif}
main{padding:24px;width:min(100%,520px)}
header{font-style:italic;display:flex;justify-content:center;align-items:center;gap:7px;font-size:23px;font-weight:800}header svg{width:44px}
strong{font-size:clamp(72px,16vw,110px);line-height:1;letter-spacing:-.06em;color:#146952}
h1{font-size:clamp(24px,5vw,32px);line-height:1.2;letter-spacing:-.04em;margin:16px 0}
p{color:#526a61;max-width:350px;margin:auto}a{display:inline-block;background:#146952;color:white;text-decoration:none;padding:14px 26px;border-radius:32px;font-weight:700;margin-top:26px}
div{height:115px;display:flex;justify-content:center;align-items:center;gap:14px}
div svg{width:38px;animation:${lost ? "search 3s" : "rest 2s"} ease-in-out infinite alternate}
div svg+svg{animation-delay:${lost?"-.12s":"-.45s"}}
@keyframes search{0%,15%{transform:translate(-50px,10px) rotate(60deg)}48%{transform:translate(0,-12px) rotate(90deg)}75%{transform:translate(50px,6px) rotate(115deg)}100%{transform:translate(50px,6px) rotate(-65deg)}}
@keyframes rest{0%,10%{transform:translateY(-13px) rotate(-12deg)}28%,45%{transform:translateY(4px) rotate(10deg)}65%,100%{transform:translateY(6px) scale(.92);opacity:.5}}
@media(prefers-reduced-motion:reduce){div svg{animation:none}}
</style><main><header><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path fill="#146952" d="M40 3C18 3 4 17 4 38Q4 54 16 64L12 77L32 71Q36 72 40 72C62 72 76 58 76 38S62 3 40 3Z"/><svg xmlns="http://www.w3.org/2000/svg" x="16" y="13" width="48" height="48" viewBox="0 0 64 64" fill="#fffdf4"><ellipse cx="11" cy="27" rx="7" ry="10" transform="rotate(-27 11 27)"/><ellipse cx="24" cy="14" rx="7" ry="11" transform="rotate(-10 24 14)"/><ellipse cx="40" cy="14" rx="7" ry="11" transform="rotate(10 40 14)"/><ellipse cx="53" cy="27" rx="7" ry="10" transform="rotate(27 53 27)"/><path d="M32 29C23 29 20 37 15 43C7 53 15 63 25 59Q32 56 39 59C49 63 57 53 49 43C44 37 41 29 32 29Z"/></svg></svg>ЛАПА</header><div aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="#146952"><ellipse cx="11" cy="27" rx="7" ry="10" transform="rotate(-27 11 27)"/><ellipse cx="24" cy="14" rx="7" ry="11" transform="rotate(-10 24 14)"/><ellipse cx="40" cy="14" rx="7" ry="11" transform="rotate(10 40 14)"/><ellipse cx="53" cy="27" rx="7" ry="10" transform="rotate(27 53 27)"/><path d="M32 29C23 29 20 37 15 43C7 53 15 63 25 59Q32 56 39 59C49 63 57 53 49 43C44 37 41 29 32 29Z"/></svg><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="#146952"><ellipse cx="11" cy="27" rx="7" ry="10" transform="rotate(-27 11 27)"/><ellipse cx="24" cy="14" rx="7" ry="11" transform="rotate(-10 24 14)"/><ellipse cx="40" cy="14" rx="7" ry="11" transform="rotate(10 40 14)"/><ellipse cx="53" cy="27" rx="7" ry="10" transform="rotate(27 53 27)"/><path d="M32 29C23 29 20 37 15 43C7 53 15 63 25 59Q32 56 39 59C49 63 57 53 49 43C44 37 41 29 32 29Z"/></svg></div>
<strong>${code}</strong><h1>${title}</h1>
<p>${lost ? "Здесь следы обрываются. Вернитесь к выбору питомца." : "Дадим лапкам отдохнуть. Попробуйте открыть переводчик через минуту."}</p>
<a href="/">${lost ? "Выбрать питомца" : "Вернуться к переводчику"}</a></main>
<script>if(location.hostname==='gavrs1.github.io')document.querySelector('a').href='/Animal-translator/'</script></html>`;
}



