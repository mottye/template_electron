const { app, BrowserWindow } = require('electron');
const path = require('path');
const config = require('./config');
const { setupIpcHandlers } = require('./ipc/handlers');

// 開発モードの判定
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

// 開発モードでホットリロードを有効化
if (isDev) {
  try {
    require('electron-reloader')(module, {
      watchRenderer: true,
      ignore: ['node_modules', 'dist', 'build']
    });
  } catch (err) {
    // electron-reloaderがインストールされていない場合は無視
    console.log('electron-reloader not found, skipping hot reload');
  }
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: config.window.width,
    height: config.window.height,
    minWidth: config.window.minWidth,
    minHeight: config.window.minHeight,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      // 開発モードでデバッグを有効化
      devTools: isDev || config.development?.devTools !== false
    },
    resizable: config.window.resizable,
    title: config.app.name,
    icon: config.window.icon ? path.join(__dirname, config.window.icon) : undefined,
    // 開発モードでDevToolsを自動的に開く
    show: false // ウィンドウを準備してから表示
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  // 開発モードでDevToolsを自動的に開く
  if (isDev || config.development?.autoOpenDevTools !== false) {
    mainWindow.webContents.once('did-finish-load', () => {
      // DevToolsを別ウィンドウで開く（config.development.detachDevToolsで制御可能）
      const devToolsMode = config.development?.detachDevTools !== false ? 'detach' : 'right';
      mainWindow.webContents.openDevTools({ mode: devToolsMode });
      mainWindow.show();
    });
  } else {
    mainWindow.show();
  }

  // 開発モードでコンソールログを有効化
  if (isDev) {
    mainWindow.webContents.on('console-message', (event, level, message) => {
      console.log(`[Renderer ${level}]`, message);
    });
  }

  // IPCハンドラーを設定（ウィンドウ作成後に設定）
  setupIpcHandlers(mainWindow);
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

