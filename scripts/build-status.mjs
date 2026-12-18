import { writeFileSync } from "node:fs";
import { statusPage } from "./status.mjs";
const page = code => process.env.GITHUB_ACTIONS ? statusPage(code).replace("/fonts/font.css","/Animal-translator/fonts/font.css") : statusPage(code)
writeFileSync("dist/busy.html", page(429));
writeFileSync("dist/404.html", page(404));


