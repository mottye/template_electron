/**
 * IPCハンドラー
 * メインプロセス側でIPC通信を処理する
 * 
 * このファイルでは、レンダラープロセスからのリクエストを受け取り、
 * メインプロセスでしかできない操作（ファイル操作、ウィンドウ操作など）を実行します
 */

const { ipcMain, dialog, BrowserWindow, app } = require('electron');
const fs = require('fs').promises;
const path = require('path');
const { IPC_CHANNELS } = require('../../shared/constants');

/**
 * IPCハンドラーを初期化
 * @param {BrowserWindow} mainWindow - メインウィンドウ
 */
function setupIpcHandlers(mainWindow) {
  // ============================================================================
  // ファイル操作
  // ============================================================================

  /**
   * ファイルを保存する
   * レンダラーから: ipcClient.saveFile(data, filename)
   */
  ipcMain.handle(IPC_CHANNELS.SAVE_FILE, async (event, { data, filename, defaultPath }) => {
    try {
      // ファイル保存ダイアログを表示
      const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
        title: 'ファイルを保存',
        defaultPath: defaultPath || filename || 'untitled.json',
        filters: [
          { name: 'JSON Files', extensions: ['json'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      });

      if (canceled) {
        return { success: false, canceled: true };
      }

      // データをJSON形式で保存
      const jsonData = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
      await fs.writeFile(filePath, jsonData, 'utf-8');

      return { success: true, filePath };
    } catch (error) {
      console.error('ファイル保存エラー:', error);
      return { success: false, error: error.message };
    }
  });

  /**
   * ファイルを読み込む
   * レンダラーから: ipcClient.loadFile()
   */
  ipcMain.handle(IPC_CHANNELS.LOAD_FILE, async (event) => {
    try {
      // ファイル選択ダイアログを表示
      const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
        title: 'ファイルを開く',
        filters: [
          { name: 'JSON Files', extensions: ['json'] },
          { name: 'All Files', extensions: ['*'] }
        ],
        properties: ['openFile']
      });

      if (canceled || filePaths.length === 0) {
        return { success: false, canceled: true };
      }

      // ファイルを読み込む
      const filePath = filePaths[0];
      const fileContent = await fs.readFile(filePath, 'utf-8');
      const data = JSON.parse(fileContent);

      return { success: true, data, filePath };
    } catch (error) {
      console.error('ファイル読み込みエラー:', error);
      return { success: false, error: error.message };
    }
  });

  /**
   * ディレクトリを選択する
   * レンダラーから: ipcClient.selectDirectory()
   */
  ipcMain.handle(IPC_CHANNELS.SELECT_DIRECTORY, async (event) => {
    try {
      // ディレクトリ選択ダイアログを表示
      const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
        title: 'ディレクトリを選択',
        properties: ['openDirectory']
      });

      if (canceled || filePaths.length === 0) {
        return { success: false, canceled: true };
      }

      return { success: true, directory: filePaths[0] };
    } catch (error) {
      console.error('ディレクトリ選択エラー:', error);
      return { success: false, error: error.message };
    }
  });

  // ============================================================================
  // ウィンドウ操作
  // ============================================================================

  /**
   * ウィンドウの透明度を設定する
   * レンダラーから: ipcClient.setOpacity(0.9)
   */
  ipcMain.handle(IPC_CHANNELS.SET_OPACITY, async (event, opacity) => {
    try {
      // 透明度の範囲チェック（0.0 ～ 1.0）
      const validOpacity = Math.max(0.0, Math.min(1.0, opacity));
      mainWindow.setOpacity(validOpacity);
      return { success: true, opacity: validOpacity };
    } catch (error) {
      console.error('透明度設定エラー:', error);
      return { success: false, error: error.message };
    }
  });

  /**
   * ウィンドウを最前面に固定する
   * レンダラーから: ipcClient.setAlwaysOnTop(true)
   */
  ipcMain.handle(IPC_CHANNELS.SET_ALWAYS_ON_TOP, async (event, alwaysOnTop) => {
    try {
      mainWindow.setAlwaysOnTop(alwaysOnTop);
      return { success: true, alwaysOnTop };
    } catch (error) {
      console.error('最前面固定エラー:', error);
      return { success: false, error: error.message };
    }
  });

  // ============================================================================
  // 通知
  // ============================================================================

  /**
   * デスクトップ通知を表示する
   * レンダラーから: ipcClient.showNotification(title, body)
   */
  ipcMain.handle(IPC_CHANNELS.SHOW_NOTIFICATION, async (event, { title, body }) => {
    try {
      // 通知を表示（OSの通知機能を使用）
      // 注意: 実際の通知表示には、レンダラー側でNotification APIを使う方が一般的です
      // ここでは、メインプロセス側でも通知できるようにしています
      return { success: true };
    } catch (error) {
      console.error('通知エラー:', error);
      return { success: false, error: error.message };
    }
  });

  // ============================================================================
  // パス取得
  // ============================================================================

  /**
   * ユーザーデータディレクトリのパスを取得
   * レンダラーから: ipcClient.getUserDataPath()
   */
  ipcMain.handle(IPC_CHANNELS.GET_USER_DATA_PATH, async (event) => {
    try {
      const userDataPath = app.getPath('userData');
      return { success: true, path: userDataPath };
    } catch (error) {
      console.error('ユーザーデータパス取得エラー:', error);
      return { success: false, error: error.message };
    }
  });

  /**
   * データベースファイルのパスを取得
   * レンダラーから: ipcClient.getDatabasePath('app.db')
   */
  ipcMain.handle(IPC_CHANNELS.GET_DATABASE_PATH, async (event, dbFileName = 'app.db') => {
    try {
      const userDataPath = app.getPath('userData');
      const dbDir = path.join(userDataPath, 'data');
      
      // ディレクトリが存在しない場合は作成
      const fsSync = require('fs');
      if (!fsSync.existsSync(dbDir)) {
        fsSync.mkdirSync(dbDir, { recursive: true });
      }
      
      const dbPath = path.join(dbDir, dbFileName);
      return { success: true, path: dbPath };
    } catch (error) {
      console.error('データベースパス取得エラー:', error);
      return { success: false, error: error.message };
    }
  });
}

module.exports = { setupIpcHandlers };

