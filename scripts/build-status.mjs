import { writeFileSync } from "node:fs";
import { statusPage } from "./status.mjs";
for (const code of [404, 429])
  writeFileSync("dist/" + code + ".html", statusPage(code));
