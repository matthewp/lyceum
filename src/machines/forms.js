export const copyText = (ctx) => navigator.clipboard.writeText(ctx.text);
export const copyLabel = () => "Copy";
export const copiedLabel = () => "Copied";
export const idleClass = () => "btn btn--sm copy";
export const copiedClass = () => "btn btn--sm btn--done copy copy--done";
