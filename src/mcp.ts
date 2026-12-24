import { asset } from "./lib/asset.ts";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import type { StorageBackend } from "./storage/index.ts";
import { createSignedUrl } from "./auth.ts";
import { bookFilename } from "./book-filename.ts";
import { fetchMetadata } from "./metadata.ts";
import {
  addDevice,
  verifyDevice,
  listDevices,
  removeDevice,
  sendToDevice,
  reconnectDevice,
  isReconnecting,
  deviceStatuses,
  DeviceAuthError,
} from "./devices/index.ts";
import { getOpdsSettings, setOpdsSettings } from "./opds.ts";
import { getKosyncSettings, setKosyncSettings } from "./kosync.ts";
import { urlToEpub } from "./url-to-epub.ts";
import { getBookProgress } from "./book-progress.ts";
import { sendFormat } from "./lib/book-files.ts";

export function createMcpServer(storage: StorageBackend, baseUrl: string): McpServer {
  const server = new McpServer({
    name: "lyceum",
    version: "1.0.0",
    icons: [
      { src: `${baseUrl}${asset("/public/favicon.png")}`, mimeType: "image/png", sizes: ["64x64"] },
      { src: `${baseUrl}${asset("/public/icon-512.png")}`, mimeType: "image/png", sizes: ["512x512"] },
    ],
  });

  server.registerTool("list_books", {
    description: "List books in the library, sorted by most recently added.",
    inputSchema: {
      limit: z.coerce.number().optional().describe("Max books to return (default 20)"),
      offset: z.coerce.number().optional().describe("Offset for pagination (default 0)"),
    },
  }, async ({ limit, offset }) => {
    const result = await storage.listBooks({ limit: limit ?? 20, offset: offset ?? 0 });
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  });

  server.registerTool("get_book", {
    description: "Get full details for a specific book by ID, including authors, tags, series, formats, and description.",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
    },
  }, async ({ id }) => {
    const book = await storage.getBook(id);
    if (!book) {
      return { content: [{ type: "text", text: "Book not found." }], isError: true };
    }
    book.reading_progress = await getBookProgress(id, storage);
    return {
      content: [{ type: "text", text: JSON.stringify(book, null, 2) }],
    };
  });

  server.registerTool("search_books", {
    description: "Search books by title, author, tag, or series name. Supports search syntax (e.g. author:Asimov, tag:sci-fi).",
    inputSchema: {
      query: z.string().describe("Search query"),
      limit: z.coerce.number().optional().describe("Max results (default 20)"),
      offset: z.coerce.number().optional().describe("Offset for pagination (default 0)"),
    },
  }, async ({ query, limit, offset }) => {
    const result = await storage.searchBooks(query, { limit: limit ?? 20, offset: offset ?? 0 });
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  });

  server.registerTool("list_authors", {
    description: "List all authors in the library with book counts.",
  }, async () => {
    const authors = await storage.listAuthors();
    return {
      content: [{ type: "text", text: JSON.stringify(authors, null, 2) }],
    };
  });

  server.registerTool("list_tags", {
    description: "List all tags in the library with book counts.",
  }, async () => {
    const tags = await storage.listTags();
    return {
      content: [{ type: "text", text: JSON.stringify(tags, null, 2) }],
    };
  });

  server.registerTool("list_series", {
    description: "List all series in the library with book counts. Each result includes the series name and count. To get books in a series, use list_books_by_series with the series_id from a book's detail.",
  }, async () => {
    const series = await storage.listSeries();
    return {
      content: [{ type: "text", text: JSON.stringify(series, null, 2) }],
    };
  });

  server.registerTool("list_books_by_series", {
    description: "List all books in a series, ordered by series index. The series_id can be found in the series_id field of any book detail or book summary.",
    inputSchema: {
      series_id: z.coerce.number().describe("The series ID"),
    },
  }, async ({ series_id }) => {
    const { books, total, seriesName } = await storage.listBooksBySeries(series_id, { limit: 200 });
    if (!seriesName) {
      return { content: [{ type: "text", text: "Series not found." }], isError: true };
    }
    return {
      content: [{ type: "text", text: JSON.stringify({ series: seriesName, total, books }, null, 2) }],
    };
  });

  server.registerTool("list_books_by_author", {
    description: "List all books by a specific author.",
    inputSchema: {
      author: z.string().describe("The author name (exact match)"),
      limit: z.coerce.number().optional().describe("Max books to return (default 20)"),
      offset: z.coerce.number().optional().describe("Offset for pagination (default 0)"),
    },
  }, async ({ author, limit, offset }) => {
    const { books, total } = await storage.listBooksByAuthor(author, { limit: limit ?? 20, offset: offset ?? 0 });
    return {
      content: [{ type: "text", text: JSON.stringify({ author, total, books }, null, 2) }],
    };
  });

  server.registerTool("get_download_link", {
    description: "Get a temporary download link for a book file. Returns a signed URL that expires in 5 minutes.",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
      format: z.string().describe("File format (e.g. EPUB, PDF, MOBI)"),
    },
  }, async ({ id, format }) => {
    const url = createSignedUrl(baseUrl, `/download${storage.bookDownloadPath(format, id)}`, 300);
    return {
      content: [{ type: "text", text: url }],
    };
  });

  server.registerTool("get_upload_link", {
    description: "Get a temporary upload link to add a book to the library. Returns a signed URL that opens a file upload form in the browser. The link expires in 10 minutes.",
  }, async () => {
    const url = createSignedUrl(baseUrl, "/upload", 600);
    return {
      content: [{ type: "text", text: url }],
    };
  });

  server.registerTool("get_view_link", {
    description: "Get a temporary link to view a book's details page showing its cover and metadata. Returns a signed URL that expires in 10 minutes. IMPORTANT: Always present this URL as a markdown link like [View Book](url) so the full URL is preserved in the href.",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
    },
  }, async ({ id }) => {
    const book = await storage.getBook(id);
    const url = createSignedUrl(baseUrl, `/view/${id}`, 600);
    const label = book ? `View "${book.title}"` : "View book";
    return {
      content: [{ type: "text", text: `[${label}](${url})` }],
    };
  });

  server.registerTool("get_add_format_link", {
    description: "Get a temporary link to upload an additional format (e.g. EPUB, MOBI, PDF) to an existing book. Returns a signed URL that opens a file upload form in the browser. The link expires in 10 minutes. IMPORTANT: Always present this URL as a markdown link like [Add Format](url) so the full URL is preserved in the href.",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
    },
  }, async ({ id }) => {
    const book = await storage.getBook(id);
    const url = createSignedUrl(baseUrl, `/add-format/${id}`, 600);
    const label = book ? `Add format to "${book.title}"` : "Add format";
    return {
      content: [{ type: "text", text: `[${label}](${url})` }],
    };
  });

  server.registerTool("set_metadata", {
    description: "Update metadata fields on a book in the library. Fields can include: title, authors (as array), tags (as array), series, publisher, rating, comments, read_at (ISO date string to mark when read, or null to clear), etc.",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
      fields: z.record(z.string(), z.unknown()).describe('Metadata fields to set (e.g. {"title": "New Title", "tags": ["fiction", "sci-fi"], "authors": ["Author Name"]})'),
    },
  }, async ({ id, fields }) => {
    try {
      await storage.setMetadata(id, fields as Record<string, unknown>);
      return {
        content: [{ type: "text", text: "Metadata updated successfully." }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("mark_read", {
    description: "Mark a book as read (or unread) in the library. Optionally provide a date; defaults to today. Pass read: false to clear the read date.",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
      read: z.boolean().optional().default(true).describe("true to mark as read, false to mark as unread"),
      date: z.string().optional().describe("ISO date string for when the book was read (defaults to today)"),
    },
  }, async ({ id, read, date }) => {
    try {
      const readAt = read ? (date ?? new Date().toISOString()) : null;
      await storage.markRead(id, readAt);
      return {
        content: [{ type: "text", text: read ? `Marked as read on ${readAt}.` : "Marked as unread." }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("set_cover", {
    description: "Set a book's cover image from a URL. Use this after fetch_metadata to apply a cover from the returned cover_url.",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
      image_url: z.string().describe("URL of the cover image to download and set"),
    },
  }, async ({ id, image_url }) => {
    try {
      await storage.setCover(id, image_url);
      return {
        content: [{ type: "text", text: "Cover updated successfully." }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("remove_book", {
    description: "Permanently remove one or more books from the library. This cannot be undone.",
    inputSchema: {
      ids: z.preprocess(
        (v) => typeof v === "string" ? JSON.parse(v) : v,
        z.array(z.coerce.number())
      ).describe("Array of book IDs to remove"),
    },
  }, async ({ ids }) => {
    try {
      await storage.deleteBooks(ids);
      const label = ids.length === 1 ? `Book ${ids[0]} removed.` : `${ids.length} books removed.`;
      return {
        content: [{ type: "text", text: label }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("remove_format", {
    description: "Remove one or more file formats from a book (e.g. remove the MOBI copy but keep EPUB).",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
      formats: z.preprocess(
        (v) => typeof v === "string" ? JSON.parse(v) : v,
        z.array(z.string())
      ).describe("Formats to remove (e.g. [\"EPUB\", \"MOBI\"])"),
    },
  }, async ({ id, formats }) => {
    try {
      await storage.removeFormats(id, formats);
      return {
        content: [{ type: "text", text: `Removed ${formats.join(", ")} from book ${id}.` }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("convert_book", {
    description: "Convert a book to a different format (e.g. EPUB to MOBI). This may take a few minutes.",
    inputSchema: {
      id: z.coerce.number().describe("The book ID"),
      from_format: z.string().describe("Source format (e.g. EPUB)"),
      to_format: z.string().describe("Target format (e.g. MOBI, PDF, AZW3)"),
    },
  }, async ({ id, from_format, to_format }) => {
    try {
      const result = await storage.convertBook(id, from_format, to_format);
      return {
        content: [{ type: "text", text: result }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("fetch_metadata", {
    description: "Search online for book metadata by title, author, or ISBN. Returns multiple results from Google Books that the user can choose from. Use this when a book's metadata is missing or incorrect.",
    inputSchema: {
      title: z.string().describe("Book title to search for"),
      authors: z.string().optional().describe("Author name to narrow the search"),
      isbn: z.string().optional().describe("ISBN to search for (most precise)"),
    },
  }, async ({ title, authors, isbn }) => {
    try {
      const results = await fetchMetadata(title, authors, isbn);
      if (results.length === 0) {
        return {
          content: [{ type: "text", text: "No metadata results found." }],
        };
      }
      return {
        content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  // --- OPDS settings tools ---

  server.registerTool("get_opds_settings", {
    description: "Get current OPDS catalog settings (enabled status, username, catalog URL).",
  }, async () => {
    const settings = getOpdsSettings();
    return {
      content: [{ type: "text", text: JSON.stringify({ ...settings, url: `${baseUrl}/opds/` }, null, 2) }],
    };
  });

  server.registerTool("set_opds_settings", {
    description: "Configure OPDS catalog settings. Set enabled, username, and/or password for OPDS Basic Auth. Reader apps use these credentials to browse and download books.",
    inputSchema: {
      enabled: z.boolean().optional().describe("Enable or disable OPDS feeds"),
      username: z.string().optional().describe("Username for OPDS Basic Auth"),
      password: z.string().optional().describe("Password for OPDS Basic Auth"),
    },
  }, async ({ enabled, username, password }) => {
    try {
      const updates: { enabled?: boolean; username?: string; password?: string } = {};
      if (enabled !== undefined) updates.enabled = enabled;
      if (username !== undefined) updates.username = username;
      if (password !== undefined) updates.password = password;
      setOpdsSettings(updates);
      const current = getOpdsSettings();
      return {
        content: [{ type: "text", text: `OPDS settings updated. Enabled: ${current.enabled}, Username: ${current.username ?? "(not set)"}, URL: ${baseUrl}/opds/` }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  // --- KOSync settings tools ---

  server.registerTool("get_kosync_settings", {
    description: "Get current KOSync (KOReader reading progress sync) settings.",
  }, async () => {
    const settings = getKosyncSettings();
    return {
      content: [{ type: "text", text: JSON.stringify({ ...settings, url: `${baseUrl}/kosync` }, null, 2) }],
    };
  });

  server.registerTool("set_kosync_settings", {
    description: "Configure KOSync settings. Set enabled, username, and/or password for KOReader reading progress sync.",
    inputSchema: {
      enabled: z.boolean().optional().describe("Enable or disable KOSync"),
      username: z.string().optional().describe("Username for KOSync auth"),
      password: z.string().optional().describe("Password for KOSync auth"),
    },
  }, async ({ enabled, username, password }) => {
    try {
      const updates: { enabled?: boolean; username?: string; password?: string } = {};
      if (enabled !== undefined) updates.enabled = enabled;
      if (username !== undefined) updates.username = username;
      if (password !== undefined) updates.password = password;
      setKosyncSettings(updates);
      const current = getKosyncSettings();
      return {
        content: [{ type: "text", text: `KOSync settings updated. Enabled: ${current.enabled}, Username: ${current.username ?? "(not set)"}, URL: ${baseUrl}/kosync` }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  // --- Device tools ---

  server.registerTool("add_device", {
    description: "Start adding an e-reader device. For Boox: params should include email and optionally region (us, eu, or cn, defaults to eu). A verification code will be sent. For Xteink: params should include email and password. Logs in and lists bound devices. For CrossPoint: no params needed (auto-discovers devices via UDP) or provide {ip, port} for manual entry.",
    inputSchema: {
      type: z.enum(["boox", "xteink", "crosspoint"]).describe("Device type: boox (Boox e-readers via Send2Boox), xteink (Xteink X3/X4 via XT Cloud), or crosspoint (CrossPoint firmware via local network)"),
      name: z.string().describe("A friendly name for this device"),
      params: z.record(z.string(), z.string()).describe("Type-specific parameters. Boox: {email, region?}. Xteink: {email, password}. CrossPoint: {} for auto-discovery or {ip, port?} for manual entry."),
    },
  }, async ({ type, name, params }) => {
    try {
      const result = await addDevice(type, name, params);
      return {
        content: [{ type: "text", text: result.message }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("reconnect_device", {
    description: "Sign an existing device in again when its sign-in has expired (Boox, Xteink), or find a CrossPoint device on the network again. Runs the same first step as add_device for the device that's already there, starting from its saved email and region; then call verify_device with the device's name to finish. The device keeps its name, id and bookmarklet. Boox: params {} (or {email?, region?}); a code is emailed. Xteink: params {password} (email defaults to the saved one); lists the bound devices. CrossPoint: params {} to discover, or {ip, port?}.",
    inputSchema: {
      device_name: z.string().describe("Name of the existing device"),
      params: z.record(z.string(), z.string()).optional().describe("Boox: {email?, region?}. Xteink: {password, email?}. CrossPoint: {} or {ip, port?}."),
    },
  }, async ({ device_name, params }) => {
    try {
      const result = await reconnectDevice(device_name, params ?? {});
      let text = result.message;
      if (result.devices?.length) {
        text += `\n${result.devices.map((d, i) => `${i + 1}. ${d.ip}:${d.port}`).join("\n")}\nCall verify_device with name "${device_name}" and the selection.`;
      } else if (result.type === "crosspoint") {
        text += `\nCall reconnect_device again once it's in transfer mode, or pass {ip, port}.`;
      }
      return { content: [{ type: "text", text }] };
    } catch (e: any) {
      return { content: [{ type: "text", text: e.message }], isError: true };
    }
  });

  server.registerTool("verify_device", {
    description: "Complete device setup, or signing a device in again after reconnect_device (its credentials are replaced; it keeps its name and id). For Boox/Xteink: provide the verification code or device selection. For CrossPoint: provide selection (e.g. '1') to pick from discovered devices, or omit to confirm a manually-entered device.",
    inputSchema: {
      name: z.string().describe("The device name used in add_device or reconnect_device"),
      code: z.string().optional().describe("Verification code (Boox/Xteink) or device selection number (CrossPoint)"),
      selection: z.string().optional().describe("Device selection number for CrossPoint (e.g. '1')"),
    },
  }, async ({ name, code, selection }) => {
    try {
      const reconnecting = isReconnecting(name);
      const device = await verifyDevice(name, { ...(code ? { code } : {}), ...(selection ? { selection } : {}) });
      const done = reconnecting
        ? (device.type === "crosspoint" ? "found again; its address is updated" : "signed in again")
        : "added successfully";
      return {
        content: [{ type: "text", text: `Device "${device.name}" (${device.type}) ${done}.` }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("list_devices", {
    description: "List all configured e-reader devices, with how each is doing. account (Boox, Xteink): signed_in, expired (use reconnect_device), or unknown (the check itself failed; message says why). reach: CrossPoint ready (in File Transfer mode) or not_ready (normal when it's not on that screen); Xteink online/offline/seen only if XT Cloud reports it (sends queue, so offline is fine). last_send: when, whether it worked, and the error. Checks are cached for a few minutes; refresh: true checks again.",
    inputSchema: {
      refresh: z.boolean().optional().describe("Check each device again now instead of using the last few minutes' result"),
    },
  }, async ({ refresh }) => {
    const devices = listDevices();
    if (devices.length === 0) {
      return {
        content: [{ type: "text", text: "No devices configured. Use add_device to set one up." }],
      };
    }
    const statuses = await deviceStatuses(undefined, { force: refresh === true });
    const out = devices.map((d) => {
      const s = statuses.get(d.name) ?? {};
      return {
        ...d,
        ...(s.account ? { account: s.account } : {}),
        ...(s.reach ? { reach: { state: s.reach.state, ...(s.reach.lastSeen ? { last_seen: new Date(s.reach.lastSeen).toISOString() } : {}) } } : {}),
        last_send: s.lastSend
          ? { at: new Date(s.lastSend.at).toISOString(), ok: s.lastSend.ok, ...(s.lastSend.error ? { error: s.lastSend.error } : {}), ...(s.lastSend.file ? { file: s.lastSend.file } : {}) }
          : null,
      };
    });
    return {
      content: [{ type: "text", text: JSON.stringify(out, null, 2) }],
    };
  });

  server.registerTool("remove_device", {
    description: "Remove a configured e-reader device.",
    inputSchema: {
      name: z.string().describe("The device name to remove"),
    },
  }, async ({ name }) => {
    try {
      removeDevice(name);
      return {
        content: [{ type: "text", text: `Device "${name}" removed.` }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: e.message }],
        isError: true,
      };
    }
  });

  server.registerTool("send_to_device", {
    description: "Send a book to an e-reader device. Downloads the book from the library and sends it to the specified device.",
    inputSchema: {
      device_name: z.string().describe("Name of the target device"),
      book_id: z.coerce.number().describe("The book ID"),
      format: z.string().optional().describe("File format (e.g. EPUB, PDF). Defaults to the best one the book has for an e-reader (EPUB first)."),
    },
  }, async ({ device_name, book_id, format: asked }) => {
    try {
      // Get book metadata for the filename
      const book = await storage.getBook(book_id);
      if (!book) throw new Error(`Book ${book_id} not found`);
      const format = asked?.toUpperCase() || sendFormat((book.formats as string[] | undefined) ?? []);
      if (!format) throw new Error(`Book ${book_id} has no files to send`);
      const filename = bookFilename(book.title, (book.authors as string[]) ?? [], format);

      const downloadPath = storage.bookDownloadPath(format, book_id);
      const res = await storage.downloadBook(downloadPath);
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Failed to download book (${res.status}): ${body}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      const result = await sendToDevice(device_name, buf, filename);
      if ("needsRediscovery" in result) {
        const deviceList = result.devices.length > 0
          ? `Devices found: ${result.devices.map(d => `${d.ip}:${d.port}`).join(", ")}. Use reconnect_device to pick its new address, or the Lyceum UI.`
          : "No CrossPoint devices found on the network. Make sure the device is in transfer mode.";
        throw new Error(`Could not connect to "${device_name}" — its IP address may have changed. ${deviceList}`);
      }
      return {
        content: [{ type: "text", text: `"${book.title}" sent to "${device_name}".` }],
      };
    } catch (e: any) {
      return {
        content: [{ type: "text", text: sendErrorText(e) }],
        isError: true,
      };
    }
  });

  server.registerTool("create_book_from_url", {
    description: "Fetch a URL and create an epub book from the article content, adding it to the library.",
    inputSchema: {
      url: z.string().describe("The URL of the article to convert to an epub"),
    },
  }, async ({ url }) => {
    try {
      const { data, filename, cover } = await urlToEpub(url);
      const result = await storage.addBook(filename, data);
      await storage.setMetadata(result.book_id, { tags: ["article"] });
      await storage.setCoverBuffer(result.book_id, cover);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) {
      return { content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }], isError: true };
    }
  });

  server.registerTool("get_send_file_link", {
    description: "Get a one-time link for sending a file (e.g. an EPUB of an article) straight to an e-reader device without adding it to the library. Upload the file to the link yourself, with no browser: `curl -T article.epub \"<link>&filename=article.epub\"` (a raw PUT; a multipart POST with a `file` field also works). The response is JSON: {ok, device, filename}, or {error} (with devices_found when a CrossPoint device's IP has changed). The link works for one successful send and expires in 10 minutes.",
    inputSchema: {
      device_name: z.string().describe("Name of the target device"),
    },
  }, async ({ device_name }) => {
    if (!listDevices().some((d) => d.name === device_name)) {
      return { content: [{ type: "text", text: `Device "${device_name}" not found` }], isError: true };
    }
    // The nonce keeps two links made in the same second apart (each works once).
    const nonce = randomBytes(8).toString("hex");
    const url = createSignedUrl(baseUrl, `/send/${nonce}/${encodeURIComponent(device_name)}`, 600);
    return { content: [{ type: "text", text: url }] };
  });

  server.registerTool("send_url_to_device", {
    description: "Fetch a URL, convert the article to an epub, and send it directly to an e-reader device without saving to the library.",
    inputSchema: {
      url: z.string().describe("The URL of the article to convert to an epub"),
      device_name: z.string().describe("Name of the target device"),
    },
  }, async ({ url, device_name }) => {
    try {
      const { data, filename, title } = await urlToEpub(url);
      const result = await sendToDevice(device_name, data, filename);
      if ("needsRediscovery" in result) {
        const deviceList = result.devices.length > 0
          ? `Devices found: ${result.devices.map(d => `${d.ip}:${d.port}`).join(", ")}. Use reconnect_device to pick its new address, or the Lyceum UI.`
          : "No CrossPoint devices found on the network. Make sure the device is in transfer mode.";
        throw new Error(`Could not connect to "${device_name}" — its IP address may have changed. ${deviceList}`);
      }
      return { content: [{ type: "text", text: `"${title}" sent to "${device_name}".` }] };
    } catch (e) {
      return { content: [{ type: "text", text: sendErrorText(e) }], isError: true };
    }
  });

  return server;
}

/** A failed send's message; an expired sign-in says how to fix it. */
function sendErrorText(e: unknown): string {
  if (e instanceof DeviceAuthError) return `${e.message} Use reconnect_device to sign it in again.`;
  return e instanceof Error ? e.message : String(e);
}
