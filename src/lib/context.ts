// What every route shares: the library's storage and the server's public URL.
import { createStorage } from "../storage/index.ts";

const port = process.env.PORT ?? "3000";

export const baseUrl = process.env.BASE_URL ?? `http://localhost:${port}`;
export const storage = createStorage();
