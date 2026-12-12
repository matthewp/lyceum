// What the Devices page shows of a device: never its tokens.
import type { DeviceInfo } from "../devices/index.ts";

export interface DeviceSummary {
  name: string;
  /** "Boox · US region", "CrossPoint · local network". */
  kind: string;
  /** The account or address it's reached at. */
  detail: string;
}

const TYPES: Record<string, string> = { boox: "Boox", crosspoint: "CrossPoint", xteink: "Xteink" };

export function deviceSummary(d: DeviceInfo): DeviceSummary {
  const c = d.credentials ?? {};
  const type = TYPES[d.type] ?? d.type;
  if (d.type === "crosspoint") {
    return { name: d.name, kind: `${type} · local network`, detail: c.ip ? `${c.ip}:${c.port ?? "81"}` : "" };
  }
  const region = d.type === "boox" && c.region ? ` · ${c.region.toUpperCase()} cloud` : " · cloud";
  return { name: d.name, kind: `${type}${region}`, detail: c.email ?? "" };
}
