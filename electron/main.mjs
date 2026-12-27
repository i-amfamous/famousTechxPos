import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Load a simple .env file into process.env without overwriting existing keys. */
function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const lines = readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

let mainWindow = null;
let serverHandle = null;

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function getPaths() {
  if (app.isPackaged) {
    return {
      webDistDir: path.join(app.getAppPath(), "dist"),
      serverDesktopJs: path.join(process.resourcesPath, "server", "dist", "src", "desktop.js"),
      bundledEnv: path.join(process.resourcesPath, "server", ".env"),
    };
  }
  const root = path.resolve(__dirname, "..");
  return {
    webDistDir: path.join(root, "dist"),
    serverDesktopJs: path.join(root, "server", "dist", "src", "desktop.js"),
    bundledEnv: path.join(root, "server", ".env"),
  };
}

async function startBackendAndFrontend() {
  const { webDistDir, serverDesktopJs, bundledEnv } = getPaths();
  const userDataDir = app.getPath("userData");

  // User-supplied .env in userData takes precedence over bundled server/.env
  loadEnvFile(path.join(userDataDir, ".env"));
  loadEnvFile(bundledEnv);

  process.env.NODE_ENV = process.env.NODE_ENV || "production";
  if (!process.env.APP_URL) {
    process.env.APP_URL = "http://127.0.0.1";
  }

  const mod = await import(pathToFileURL(serverDesktopJs).href);
  serverHandle = await mod.startDesktopServer({
    webDistDir,
    dataDir: userDataDir,
    port: Number(process.env.DESKTOP_PORT || 0),
  });
  return serverHandle;
}

function createWindow(appUrl) {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    title: "Famous TechX POS",
    autoHideMenuBar: true,
    backgroundColor: "#F5F5F4",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.endsWith("paystack.com") || parsed.origin === new URL(appUrl).origin) {
        return { action: "allow" };
      }
    } catch {
      // fall through to external
    }
    void shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  void mainWindow.loadURL(appUrl);
}

ipcMain.handle("desktop:print-html", async (_event, html) => {
  const printWin = new BrowserWindow({
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  try {
    await printWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(String(html))}`);
    const printers = await printWin.webContents.getPrintersAsync();
    const hasDefault = printers.some((p) => p.isDefault);
    await new Promise((resolvePrint) => {
      printWin.webContents.print(
        { silent: hasDefault, printBackground: true },
        () => resolvePrint(),
      );
    });
    return { ok: true };
  } finally {
    if (!printWin.isDestroyed()) printWin.close();
  }
});

app.whenReady().then(async () => {
  try {
    const handle = await startBackendAndFrontend();
    console.log(`[desktop] Running frontend + backend (${handle.dbMode}) at ${handle.url}`);
    createWindow(handle.url);
  } catch (err) {
    console.error("[desktop] Failed to start:", err);
    dialog.showErrorBox(
      "Famous TechX POS failed to start",
      err instanceof Error ? err.message : String(err),
    );
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0 && serverHandle) {
    createWindow(serverHandle.url);
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

let shuttingDown = false;
app.on("before-quit", (e) => {
  if (shuttingDown || !serverHandle) return;
  shuttingDown = true;
  e.preventDefault();
  void serverHandle.close().finally(() => {
    serverHandle = null;
    app.quit();
  });
});
