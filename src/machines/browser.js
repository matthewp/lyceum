// Small helpers shared by the machines. Machines also start on the server
// (to render), so anything that touches the page checks it's in a browser.

export const inBrowser = () => typeof document !== "undefined";

export const yes = () => true;
export const no = () => false;

/** The DOM event a view sent, as an event's data. */
export const stop = (ctx, ev) => ev.data?.stopPropagation?.();
export const preventDefault = (ctx, ev) => ev.data?.preventDefault?.();

/** Keep a preference on <html> (where CSS reads it) and in localStorage. */
export function setPref(key, value) {
  if (!inBrowser()) return;
  document.documentElement.dataset[key] = value;
  try { localStorage.setItem(key, value); } catch { /* unavailable */ }
}

export function getPref(key) {
  return inBrowser() ? document.documentElement.dataset[key] : undefined;
}

/**
 * An actor that turns page events into machine events. `wire` gets a
 * `send(type, data)` and returns a function that removes its listeners.
 * Spawn it from a machine to hear about things outside its view.
 */
export function listener(wire) {
  return ({ parent }) => {
    let unwire = null;
    return {
      start() {
        if (inBrowser()) unwire = wire((type, data) => parent.send({ type, data }));
        return this;
      },
      stop() { unwire?.(); unwire = null; },
      send() {},
    };
  };
}

/** POST a form body and read the JSON answer, throwing its error. */
export async function postForm(url, fields) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields).toString(),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

/** POST JSON and read the JSON answer, throwing its error. */
export async function postJson(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data;
}

/** The message of the error an invoke failed with. */
export const errorMessage = (ctx, ev) => ev.data?.message || "Something went wrong.";

export const trueText = () => "true";
export const falseText = () => "false";

/**
 * Actions that show and hide a dialog. Its backdrop is a popover, so it's
 * in the top layer, above the page; it fades in, its class going on a frame
 * after it's shown.
 */
export function dialog(id) {
  return {
    open() {
      if (!inBrowser()) return;
      const el = document.getElementById(id);
      if (!el || el.matches(":popover-open")) return;
      el.showPopover();
      requestAnimationFrame(() => requestAnimationFrame(() => el?.classList.add("dialog-backdrop--open")));
    },
    close() {
      if (!inBrowser()) return;
      const el = document.getElementById(id);
      if (!el || !el.matches(":popover-open")) return;
      el.classList.remove("dialog-backdrop--open");
      el.hidePopover();
    },
  };
}

/** A click on a dialog's dimmed backdrop itself, not inside the dialog. */
export const onBackdrop = (ctx, ev) => ev.data.target.classList?.contains("dialog-backdrop");

/** Escape, for closing dialogs. */
export const escapeKey = listener((send) => {
  const onKey = (e) => { if (e.key === "Escape") send("escape"); };
  document.addEventListener("keydown", onKey);
  return () => document.removeEventListener("keydown", onKey);
});

/** The value of the input or select an event came from. */
export const inputValue = (ctx, ev) => ev.data.target.value;
