const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktop", {
  isElectron: true,
  platform: process.platform,
  printHtml: (html) => ipcRenderer.invoke("desktop:print-html", html),
});
