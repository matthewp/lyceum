import { postJson } from "./browser.js";

export const sendArticle = (ctx) => postJson("/app/bookmarklet", { device: ctx.deviceName, url: ctx.articleUrl });
export const sendingText = (ctx) => `Sending to ${ctx.deviceName}…`;
export const updatingText = () => "Updating device address…";
export const sentText = (ctx) => `Sent “${ctx.title.title}” to ${ctx.deviceName}.`;
export const failedText = (ctx, ev) => `Couldn't send it: ${ev.data?.message ?? "something went wrong."}`;

export const pendingClass = () => "sending__status";
export const successClass = () => "sending__status sending__status--success";
export const errorClass = () => "sending__status sending__status--error";

export const needsRediscovery = (ctx, ev) => ev.data.needsRediscovery === true;
export const foundDevices = (ctx, ev) => ev.data.devices ?? [];
export function rediscoverText(ctx) {
  const name = ctx.deviceName;
  const n = ctx.found.length;
  if (n === 0) return `Could not reach ${name} and no CrossPoint devices were found. Make sure your device is in transfer mode and try again.`;
  if (n === 1) return `Could not reach ${name} at its saved address, but found a CrossPoint device at a new one. Is this it? Pick it to send again.`;
  return `Could not reach ${name} at its saved address. Pick it below to send again.`;
}
export const hasFound = (ctx) => (ctx.found ?? []).length > 0;
export const firstIp = (ctx) => ctx.found[0].ip;
export const firstPort = (ctx) => String(ctx.found[0].port);
export const firstAddress = (ctx) => `${ctx.found[0].ip}:${ctx.found[0].port}`;
export const restFound = (ctx) => ctx.found.slice(1);
export const hasAddresses = (ctx) => (ctx.addresses ?? []).length > 0;
export const firstAddressMachine = (ctx) => ctx.addresses[0];
export const updateAddress = (ctx) =>
  postJson(`/app/devices/${encodeURIComponent(ctx.deviceName)}/update-ip`, {
    ip: ctx.picked.context.ip,
    port: ctx.picked.context.port,
  });

export const tenSeconds = () => 10;
export const tick = (ctx) => ctx.seconds - 1;
export const isOver = (ctx) => ctx.seconds <= 0;
export const countdownText = (ctx) => `Back to the article in ${ctx.seconds}s…`;
export const goBack = () => history.back();
