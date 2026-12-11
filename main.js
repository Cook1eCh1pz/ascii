const { app, BrowserWindow, Menu, dialog, ipcMain, shell, globalShortcut } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#0a0a0a',
    title: 'ASC// - ASCII Art Generator',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    frame: true,
    titleBarStyle: 'default',
    show: false,
  });

  mainWindow.loadFile('app.html');

  // Show when ready to avoid white flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Remember window bounds
  mainWindow.on('close', () => {
    const bounds = mainWindow.getBounds();
    try {
      fs.writeFileSync(
        path.join(app.getPath('userData'), 'window-bounds.json'),
        JSON.stringify(bounds)
      );
    } catch (e) {}
  });

  // Restore window bounds
  try {
    const bounds = JSON.parse(
      fs.readFileSync(path.join(app.getPath('userData'), 'window-bounds.json'), 'utf8')
    );
    if (bounds.width && bounds.height) {
      mainWindow.setBounds(bounds);
    }
  } catch (e) {}

  buildMenu();
}

function buildMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Open Image/Video/GIF...',
          accelerator: 'CmdOrCtrl+O',
          click: () => openFileDialog(),
        },
        { type: 'separator' },
        {
          label: 'Export as PNG...',
          accelerator: 'CmdOrCtrl+S',
          click: () => mainWindow.webContents.send('menu-export-png'),
        },
        {
          label: 'Export as GIF...',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => mainWindow.webContents.send('menu-export-gif'),
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: 'Alt+F4',
          click: () => app.quit(),
        },
      ],
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Toggle Sidebar',
          accelerator: 'CmdOrCtrl+B',
          click: () => mainWindow.webContents.send('menu-toggle-sidebar'),
        },
        {
          label: 'Toggle Fullscreen',
          accelerator: 'F11',
          click: () => mainWindow.setFullScreen(!mainWindow.isFullScreen()),
        },
        { type: 'separator' },
        {
          label: 'Zoom In',
          accelerator: 'CmdOrCtrl+=',
          click: () => mainWindow.webContents.send('menu-zoom', 'in'),
        },
        {
          label: 'Zoom Out',
          accelerator: 'CmdOrCtrl+-',
          click: () => mainWindow.webContents.send('menu-zoom', 'out'),
        },
        {
          label: 'Reset Zoom',
          accelerator: 'CmdOrCtrl+0',
          click: () => mainWindow.webContents.send('menu-zoom', 'reset'),
        },
        { type: 'separator' },
        { role: 'toggleDevTools' },
      ],
    },
    {
      label: 'Presets',
      submenu: [
        { label: 'Matrix Terminal', click: () => mainWindow.webContents.send('menu-preset', 'matrix') },
        { label: 'Retro CRT', click: () => mainWindow.webContents.send('menu-preset', 'retro') },
        { label: 'Neon Glow', click: () => mainWindow.webContents.send('menu-preset', 'neon') },
        { label: 'Typewriter', click: () => mainWindow.webContents.send('menu-preset', 'typewriter') },
        { label: 'Cyberpunk', click: () => mainWindow.webContents.send('menu-preset', 'cyberpunk') },
        { label: 'Minimal Clean', click: () => mainWindow.webContents.send('menu-preset', 'minimal') },
        { type: 'separator' },
        { label: 'Reset to Defaults', click: () => mainWindow.webContents.send('menu-preset', 'reset') },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Keyboard Shortcuts',
          accelerator: 'F1',
          click: () => mainWindow.webContents.send('menu-shortcuts'),
        },
        { type: 'separator' },
        {
          label: 'About ASC//',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About ASC//',
              message: 'ASC// - ASCII Art Generator',
              detail: 'Version 1.0.0\n\nConvert images, videos, and GIFs into animated ASCII art.\n\nFree & open source.',
            });
          },
        },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function openFileDialog() {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Open Image, Video, or GIF',
    filters: [
      { name: 'All Supported', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'mp4', 'webm', 'avi', 'mov'] },
      { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'] },
      { name: 'Videos', extensions: ['mp4', 'webm', 'avi', 'mov'] },
    ],
    properties: ['openFile'],
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0];
    mainWindow.webContents.send('file-opened', filePath);
    mainWindow.setTitle(`ASC// - ${path.basename(filePath)}`);
  }
}

// IPC handlers
ipcMain.handle('open-file-dialog', openFileDialog);

ipcMain.handle('save-png', async (event, dataUrl) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Save ASCII Art as PNG',
    defaultPath: 'ascii-art.png',
    filters: [{ name: 'PNG Image', extensions: ['png'] }],
  });
  if (!result.canceled && result.filePath) {
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
    fs.writeFileSync(result.filePath, Buffer.from(base64, 'base64'));
    return result.filePath;
  }
  return null;
});

ipcMain.handle('save-gif', async (event, buffer) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Save ASCII Art as GIF',
    defaultPath: 'ascii-art.gif',
    filters: [{ name: 'GIF Animation', extensions: ['gif'] }],
  });
  if (!result.canceled && result.filePath) {
    fs.writeFileSync(result.filePath, Buffer.from(buffer));
    return result.filePath;
  }
  return null;
});

ipcMain.handle('save-txt', async (event, text) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Save ASCII Art as Text',
    defaultPath: 'ascii-art.txt',
    filters: [{ name: 'Text File', extensions: ['txt'] }],
  });
  if (!result.canceled && result.filePath) {
    fs.writeFileSync(result.filePath, text, 'utf8');
    return result.filePath;
  }
  return null;
});

ipcMain.handle('read-file', async (event, filePath) => {
  return fs.readFileSync(filePath);
});

ipcMain.handle('set-title', (event, title) => {
  mainWindow.setTitle(title);
});

ipcMain.handle('get-recent-files', () => {
  try {
    const data = fs.readFileSync(path.join(app.getPath('userData'), 'recent-files.json'), 'utf8');
    return JSON.parse(data);
  } catch (e) { return []; }
});

ipcMain.handle('add-recent-file', (event, filePath) => {
  let recent = [];
  try {
    recent = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'recent-files.json'), 'utf8'));
  } catch (e) {}
  recent = [filePath, ...recent.filter(f => f !== filePath)].slice(0, 10);
  fs.writeFileSync(path.join(app.getPath('userData'), 'recent-files.json'), JSON.stringify(recent));
});

// App lifecycle
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
