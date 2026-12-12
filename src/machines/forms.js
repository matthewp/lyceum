export const copyText = (ctx) => navigator.clipboard.writeText(ctx.text);
export const copyLabel = () => "Copy";
export const copiedLabel = () => "Copied!";
export const idleClass = (ctx) => (ctx.look === "landing" ? "landing-card__copy-btn" : "btn btn--small btn--secondary");
export const copiedClass = (ctx) =>
  ctx.look === "landing" ? "landing-card__copy-btn landing-card__copy-btn--copied" : "btn btn--small btn--done";
