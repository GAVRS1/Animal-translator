import { writeFileSync } from "node:fs";
import { statusPage } from "./status.mjs";
writeFileSync("dist/busy.html", statusPage(429));
writeFileSync("dist/404.html", statusPage(404));

