import { statusPage } from "../../scripts/status.mjs";
export default function busy() {
  return new Response(statusPage(429), {
    status: 429,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Retry-After": "60",
      "Cache-Control": "no-store",
    },
  });
}
export const config = { path: "/429" };
