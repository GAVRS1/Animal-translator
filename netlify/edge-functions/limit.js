// Count document requests only. In-app actions do not consume the limit.
export default async function limit(_request, context) {
  return context.next();
}
export const config = {
  path: ["/", "/index.html"],
  rateLimit: {
    action: "rewrite",
    to: "/429",
    windowLimit: 60,
    windowSize: 60,
    aggregateBy: ["ip", "domain"],
  },
};
