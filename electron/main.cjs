const { app, BrowserWindow, dialog, Menu, shell } = require('electron');
const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const APP_ID = 'com.skyneett.eldescargador';
const isDev = !app.isPackaged;

app.setName('El Descargador');
app.setAppUserModelId(APP_ID);

function getBinDir() {
  return isDev
    ? path.join(__dirname, '..', 'resources', 'bin')
    : path.join(process.resourcesPath, 'bin');
}

function findFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(url, timeoutMs = 30000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url);
      await response.text();
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  throw new Error('El servidor local no respondió a tiempo.');
}

function assertBinaries(binDir) {
  const missing = ['yt-dlp.exe', 'ffmpeg.exe'].filter(
    (name) => !fs.existsSync(path.join(binDir, name)),
  );

  if (missing.length > 0) {
    throw new Error(
      `Faltan binarios en ${binDir}: ${missing.join(', ')}. Ejecuta npm run fetch:binaries.`,
    );
  }
}

async function startServer() {
  const binDir = getBinDir();
  assertBinaries(binDir);

  const port = await findFreePort();
  const origin = `http://127.0.0.1:${port}`;

  process.env.PORT = String(port);
  process.env.NODE_ENV = 'production';
  process.env.TRUST_PROXY = '0';
  process.env.CLIENT_ORIGIN = origin;
  process.env.DOWNLOAD_TMP_DIR = path.join(app.getPath('userData'), 'tmp');

  const updateDir = path.join(app.getPath('userData'), 'bin');
  try {
    fs.mkdirSync(updateDir, { recursive: true });
  } catch {
    // Si no se puede crear, la app sigue usando el yt-dlp incluido.
  }
  process.env.YTDLP_UPDATE_DIR = updateDir;
  process.env.PATH = `${updateDir}${path.delimiter}${binDir}${path.delimiter}${process.env.PATH || ''}`;

  const serverEntry = path.join(app.getAppPath(), 'server', 'index.js');
  await import(pathToFileURL(serverEntry).href);
  await waitForServer(`${origin}/api/health`);

  return origin;
}

function createWindow(origin) {
  const win = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    backgroundColor: '#0d0d0d',
    autoHideMenuBar: true,
    title: 'El Descargador',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.once('ready-to-show', () => win.show());
  win.loadURL(origin);

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(origin)) {
      event.preventDefault();
      if (url.startsWith('http://') || url.startsWith('https://')) {
        shell.openExternal(url);
      }
    }
  });

  return win;
}

const gotLock = app.requestSingleInstanceLock();

if (!gotLock) {
  app.quit();
} else {
  let mainWindow = null;
  let appOrigin = null;

  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null);

    try {
      appOrigin = await startServer();
      mainWindow = createWindow(appOrigin);
    } catch (error) {
      console.error(error);
      dialog.showErrorBox(
        'No se pudo iniciar El Descargador',
        error instanceof Error ? error.message : String(error),
      );
      app.quit();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && appOrigin) {
      mainWindow = createWindow(appOrigin);
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
