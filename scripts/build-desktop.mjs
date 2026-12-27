/**
 * Builds both the frontend (dist/) and backend (server/dist/) for the Electron desktop app.
 * Sets VITE_API_URL=/api so the frontend talks to the local embedded backend on the same origin.
 */
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const serverDir = path.join(root, "server");

function run(cmd, cwd = root, extraEnv = {}) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
}

const isWin = process.platform === "win32";
const bin = (dir, name) => path.join(dir, "node_modules", ".bin", isWin ? `${name}.cmd` : name);

if (!existsSync(path.join(serverDir, "node_modules"))) {
  run("npm ci", serverDir);
}

run(`"${bin(serverDir, "tsc")}" -p tsconfig.json`, serverDir);
run(`"${bin(root, "vite")}" build`, root, {
  VITE_API_URL: "/api",
  VITE_PUBLIC_WEB_URL: process.env.VITE_PUBLIC_WEB_URL || "https://famous-techx-pos-web.onrender.com",
});

console.log("\nDesktop frontend + backend build complete.");
