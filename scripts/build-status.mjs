import { writeFileSync } from "node:fs";
import { statusPage } from "./status.mjs";
const page = code => process.env.GITHUB_ACTIONS ? statusPage(code).replace("/fonts/shantell.css","/Animal-translator/fonts/shantell.css") : statusPage(code)
writeFileSync("dist/busy.html", page(429));
writeFileSync("dist/404.html", page(404));



