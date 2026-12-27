/**
 * Combined desktop runtime: serves the built Vite frontend AND the Express API + WebSocket relays
 * from a single local HTTP server inside Electron.
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { createApp } from "./app.js";
import { config } from "./config.js";
import { createMysqlDb, type Db } from "./core/db.js";
import { createPersistentSqliteDb } from "./core/sqlite-db.js";
import { attachScanRelay, isScanPath } from "./realtime/scan-relay.js";
import { attachChangeRelay, isChangeUpgrade } from "./realtime/change-relay.js";

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".txt": "text/plain; charset=utf-8",
};

function serveStatic(root: string, req: IncomingMessage, res: ServerResponse): boolean {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? "/", "http://127.0.0.1").pathname);
  } catch {
    res.writeHead(400).end("Bad request");
    return true;
  }

  const file = resolve(root, `.${normalize(pathname)}`);
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403).end("Forbidden");
    return true;
  }

  const target = existsSync(file) && statSync(file).isFile() ? file : join(root, "index.html");
  if (!existsSync(target)) {
    res.writeHead(404).end("Frontend bundle not found");
    return true;
  }

  const hashedAsset = pathname.startsWith("/assets/") && target !== join(root, "index.html");
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[extname(target).toLowerCase()] ?? "application/octet-stream",
    "Cache-Control": hashedAsset ? "public, max-age=31536000, immutable" : "no-cache",
  });

  if (req.method === "HEAD") {
    res.end();
    return true;
  }
  const stream = createReadStream(target);
  stream.on("error", () => res.destroy());
  stream.pipe(res);
  return true;
}

export interface DesktopServerHandle {
  url: string;
  port: number;
  dbMode: "mysql" | "sqlite";
  close: () => Promise<void>;
}

export async function startDesktopServer(opts: {
  webDistDir: string;
  dataDir: string;
  port?: number;
}): Promise<DesktopServerHandle> {
  const webRoot = resolve(opts.webDistDir);
  let db: Db;
  let dbMode: "mysql" | "sqlite";

  if (config.databaseUrl) {
    db = await createMysqlDb(config.databaseUrl, config.databaseSsl);
    dbMode = "mysql";
  } else {
    db = await createPersistentSqliteDb(join(opts.dataDir, "famoustechx.db"));
    dbMode = "sqlite";
  }

  const apiApp = createApp(db);

  const server = createServer((req, res) => {
    const pathname = (req.url ?? "/").split("?")[0];
    if (pathname.startsWith("/api/") || pathname === "/api" || pathname === "/health") {
      apiApp(req, res);
      return;
    }
    if (req.method === "GET" || req.method === "HEAD") {
      serveStatic(webRoot, req, res);
      return;
    }
    apiApp(req, res);
  });

  const relay = attachScanRelay(server);
  const changes = attachChangeRelay(server, db);
  server.on("upgrade", (req, socket) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const wsRoute = /^(\/api)?\/ws\//.test(url.pathname);
    if (wsRoute && !isScanPath(url) && !isChangeUpgrade(url)) socket.destroy();
  });

  await new Promise<void>((resolveListen, rejectListen) => {
    server.once("error", rejectListen);
    server.listen(opts.port ?? 0, "127.0.0.1", () => {
      server.off("error", rejectListen);
      resolveListen();
    });
  });

  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : (opts.port ?? 8080);
  const url = `http://127.0.0.1:${port}`;

  return {
    url,
    port,
    dbMode,
    close: () =>
      new Promise<void>((resolveClose) => {
        relay.close();
        changes.close();
        server.close(() => {
          void db.close().finally(resolveClose);
        });
      }),
  };
}
