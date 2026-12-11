const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // File operations
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  savePng: (dataUrl) => ipcRenderer.invoke('save-png', dataUrl),
  saveGif: (buffer) => ipcRenderer.invoke('save-gif', buffer),
  saveTxt: (text) => ipcRenderer.invoke('save-txt', text),
  setTitle: (title) => ipcRenderer.invoke('set-title', title),
  addRecentFile: (filePath) => ipcRenderer.invoke('add-recent-file', filePath),
  getRecentFiles: () => ipcRenderer.invoke('get-recent-files'),

  // Menu event listeners
  onFileOpened: (callback) => ipcRenderer.on('file-opened', (_, path) => callback(path)),
  onExportPng: (callback) => ipcRenderer.on('menu-export-png', () => callback()),
  onExportGif: (callback) => ipcRenderer.on('menu-export-gif', () => callback()),
  onToggleSidebar: (callback) => ipcRenderer.on('menu-toggle-sidebar', () => callback()),
  onZoom: (callback) => ipcRenderer.on('menu-zoom', (_, dir) => callback(dir)),
  onPreset: (callback) => ipcRenderer.on('menu-preset', (_, name) => callback(name)),
  onShortcuts: (callback) => ipcRenderer.on('menu-shortcuts', () => callback()),

  // Platform info
  isDesktop: true,
  platform: process.platform,
});
