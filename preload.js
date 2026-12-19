const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('stickerAPI', {
  isElectron: true,
  exportPDF: (defaultName) => ipcRenderer.invoke('export-pdf', defaultName),
});
