import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Keep the stylesheet render-blocking and cacheable across visits and error pages.
// Inline the local WOFF2 files so no font request starts after the first paint.
const directory = "public/fonts";
const css = readFileSync(join(directory, "font.css"), "utf8").replace(
  /url\("\.\/([\w-]+\.woff2)"\)/g,
  (_, name) => {
    const data = readFileSync(join(directory, name)).toString("base64");
    return 'url("data:font/woff2;base64,' + data + '")';
  },
);
writeFileSync(join(directory, "shantell.css"), css);

