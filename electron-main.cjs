/**
 * Masri Voice Studio — Electron main process (Windows desktop build).
 *
 * Boots the bundled Express API server (server-dist/server.cjs) inside the
 * Electron main process on a free localhost port, waits for it to become
 * healthy, then opens the app window pointing at it. No Node.js installation
 * is required on the end-user machine.
 */
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');
const http = require('http');
const net = require('net');

// Production mode: server serves static files from dist/ instead of Vite middleware.
process.env.NODE_ENV = 'production';
process.env.MASRI_BIND = '127.0.0.1'; // never expose the local API to the network
process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';

// Single instance — launching the app twice just focuses the existing window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let mainWindow = null;

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

function waitForServer(port, timeoutMs = 30000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(`http://127.0.0.1:${port}/api/health`, (res) => {
        res.resume();
        if (res.statusCode === 200) return resolve(true);
        retry();
      });
      req.on('error', retry);
      req.setTimeout(2000, () => { req.destroy(); retry(); });
    };
    const retry = () => {
      if (Date.now() - started > timeoutMs) return reject(new Error('Server did not start in time'));
      setTimeout(attempt, 250);
    };
    attempt();
  });
}

function createWindow(port) {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1000,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#0d0f14',
    title: 'Masri Voice Studio',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
    },
  });

  Menu.setApplicationMenu(null);
  mainWindow.once('ready-to-show', () => mainWindow.show());

  // Open external links (AI Studio, etc.) in the user's browser, not in-app.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost')) {
      return { action: 'allow' };
    }
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => { mainWindow = null; });

  mainWindow.loadURL(`http://127.0.0.1:${port}`);
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(async () => {
  try {
    // Persisted Gemini key / user data live in the standard per-user app data dir.
    process.env.MASRI_DATA_DIR = app.getPath('userData');
    // App root = folder containing electron-main.cjs (dist/ lives next to it).
    process.env.MASRI_APP_ROOT = __dirname;

    const port = await getFreePort();
    process.env.PORT = String(port);

    // Boot the bundled API server in-process (Express + Gemini client).
    require('./server-dist/server.cjs');

    await waitForServer(port);
    createWindow(port);
  } catch (err) {
    dialog.showErrorBox('Masri Voice Studio', 'Failed to start the app server:\n' + (err && err.message ? err.message : String(err)));
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
