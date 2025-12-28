/**
 * PathService
 * アプリケーションのパスを取得するサービス
 * 
 * 注意: このサービスはレンダラープロセスからは直接使用できません。
 * IPC経由でメインプロセスからパスを取得する必要があります。
 * 
 * メインプロセス側での使用例:
 *   const pathService = require('./services/PathService');
 *   const userDataPath = pathService.getUserDataPath();
 *   const dbPath = pathService.getDatabasePath('app.db');
 */

// このファイルはメインプロセス側で使用することを想定しています
// レンダラープロセスからはIPC経由でアクセスしてください

class PathService {
  constructor(app) {
    if (!app) {
      throw new Error('PathService requires Electron app instance');
    }
    this.app = app;
  }

  /**
   * ユーザーデータディレクトリのパスを取得
   * @returns {string} ユーザーデータディレクトリのパス
   * 
   * プラットフォーム別のパス:
   * - macOS: ~/Library/Application Support/YourAppName/
   * - Windows: %APPDATA%\YourAppName\
   * - Linux: ~/.config/YourAppName/
   */
  getUserDataPath() {
    return this.app.getPath('userData');
  }

  /**
   * データベースファイルのパスを取得
   * @param {string} dbFileName - データベースファイル名（例: 'app.db'）
   * @returns {string} データベースファイルのフルパス
   */
  getDatabasePath(dbFileName = 'app.db') {
    const path = require('path');
    const userDataPath = this.getUserDataPath();
    const dbDir = path.join(userDataPath, 'data');
    
    // ディレクトリが存在しない場合は作成
    const fs = require('fs');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    
    return path.join(dbDir, dbFileName);
  }

  /**
   * ログファイルのパスを取得
   * @param {string} logFileName - ログファイル名（例: 'app.log'）
   * @returns {string} ログファイルのフルパス
   */
  getLogPath(logFileName = 'app.log') {
    const path = require('path');
    const userDataPath = this.getUserDataPath();
    const logDir = path.join(userDataPath, 'logs');
    
    // ディレクトリが存在しない場合は作成
    const fs = require('fs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    
    return path.join(logDir, logFileName);
  }

  /**
   * 一時ファイルのパスを取得
   * @param {string} fileName - ファイル名
   * @returns {string} 一時ファイルのフルパス
   */
  getTempPath(fileName) {
    const path = require('path');
    const userDataPath = this.getUserDataPath();
    const tempDir = path.join(userDataPath, 'temp');
    
    // ディレクトリが存在しない場合は作成
    const fs = require('fs');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    return path.join(tempDir, fileName);
  }

  /**
   * ダウンロードディレクトリのパスを取得
   * @returns {string} ダウンロードディレクトリのパス
   */
  getDownloadsPath() {
    return this.app.getPath('downloads');
  }

  /**
   * デスクトップディレクトリのパスを取得
   * @returns {string} デスクトップディレクトリのパス
   */
  getDesktopPath() {
    return this.app.getPath('desktop');
  }

  /**
   * ドキュメントディレクトリのパスを取得
   * @returns {string} ドキュメントディレクトリのパス
   */
  getDocumentsPath() {
    return this.app.getPath('documents');
  }
}

module.exports = PathService;

