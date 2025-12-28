/**
 * IPCClient
 * レンダラープロセスからメインプロセスへの通信を簡単にするラッパー
 * 
 * 使い方:
 *   const ipcClient = require('./services/IPCClient');
 *   await ipcClient.saveFile(data, 'filename.json');
 *   const directory = await ipcClient.selectDirectory();
 */

const { ipcRenderer } = require('electron');

// IPCチャンネル名（constants.jsと同じ値を使用）
const IPC_CHANNELS = {
  // ファイル操作
  SAVE_FILE: 'save-file',
  LOAD_FILE: 'load-file',
  SELECT_DIRECTORY: 'select-directory',
  
  // ウィンドウ操作
  SET_OPACITY: 'set-opacity',
  SET_ALWAYS_ON_TOP: 'set-always-on-top',
  
  // 通知
  SHOW_NOTIFICATION: 'show-notification',
  
  // パス取得
  GET_USER_DATA_PATH: 'get-user-data-path',
  GET_DATABASE_PATH: 'get-database-path'
};

class IPCClient {
  constructor() {
    // コンストラクタ（現在は特に初期化処理なし）
  }

  // ============================================================================
  // ファイル操作
  // ============================================================================

  /**
   * ファイルを保存する
   * @param {Object|string} data - 保存するデータ（オブジェクトまたはJSON文字列）
   * @param {string} filename - デフォルトのファイル名
   * @param {string} defaultPath - デフォルトの保存パス
   * @returns {Promise<{success: boolean, filePath?: string, canceled?: boolean, error?: string}>}
   * 
   * 使用例:
   *   const result = await ipcClient.saveFile({ name: 'test' }, 'data.json');
   *   if (result.success) {
   *     console.log('保存成功:', result.filePath);
   *   }
   */
  async saveFile(data, filename = 'untitled.json', defaultPath = null) {
    try {
      const result = await ipcRenderer.invoke(IPC_CHANNELS.SAVE_FILE, {
        data,
        filename,
        defaultPath
      });
      return result;
    } catch (error) {
      console.error('ファイル保存エラー:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * ファイルを読み込む
   * @returns {Promise<{success: boolean, data?: any, filePath?: string, canceled?: boolean, error?: string}>}
   * 
   * 使用例:
   *   const result = await ipcClient.loadFile();
   *   if (result.success) {
   *     console.log('読み込み成功:', result.data);
   *   }
   */
  async loadFile() {
    try {
      const result = await ipcRenderer.invoke(IPC_CHANNELS.LOAD_FILE);
      return result;
    } catch (error) {
      console.error('ファイル読み込みエラー:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * ディレクトリを選択する
   * @returns {Promise<{success: boolean, directory?: string, canceled?: boolean, error?: string}>}
   * 
   * 使用例:
   *   const result = await ipcClient.selectDirectory();
   *   if (result.success) {
   *     console.log('選択されたディレクトリ:', result.directory);
   *   }
   */
  async selectDirectory() {
    try {
      const result = await ipcRenderer.invoke(IPC_CHANNELS.SELECT_DIRECTORY);
      return result;
    } catch (error) {
      console.error('ディレクトリ選択エラー:', error);
      return { success: false, error: error.message };
    }
  }

  // ============================================================================
  // ウィンドウ操作
  // ============================================================================

  /**
   * ウィンドウの透明度を設定する
   * @param {number} opacity - 透明度（0.0 ～ 1.0）
   * @returns {Promise<{success: boolean, opacity?: number, error?: string}>}
   * 
   * 使用例:
   *   await ipcClient.setOpacity(0.9); // 90%の透明度
   */
  async setOpacity(opacity) {
    try {
      // 透明度の範囲チェック
      if (typeof opacity !== 'number' || opacity < 0 || opacity > 1) {
        return { success: false, error: '透明度は0.0～1.0の範囲で指定してください' };
      }

      const result = await ipcRenderer.invoke(IPC_CHANNELS.SET_OPACITY, opacity);
      return result;
    } catch (error) {
      console.error('透明度設定エラー:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * ウィンドウを最前面に固定する
   * @param {boolean} alwaysOnTop - 最前面固定するかどうか
   * @returns {Promise<{success: boolean, alwaysOnTop?: boolean, error?: string}>}
   * 
   * 使用例:
   *   await ipcClient.setAlwaysOnTop(true); // 最前面に固定
   */
  async setAlwaysOnTop(alwaysOnTop) {
    try {
      const result = await ipcRenderer.invoke(IPC_CHANNELS.SET_ALWAYS_ON_TOP, alwaysOnTop);
      return result;
    } catch (error) {
      console.error('最前面固定エラー:', error);
      return { success: false, error: error.message };
    }
  }

  // ============================================================================
  // 通知
  // ============================================================================

  /**
   * デスクトップ通知を表示する
   * 注意: 実際にはブラウザのNotification APIを使う方が一般的です
   * @param {string} title - 通知のタイトル
   * @param {string} body - 通知の本文
   * @returns {Promise<{success: boolean, error?: string}>}
   * 
   * 使用例:
   *   await ipcClient.showNotification('タイトル', 'メッセージ');
   */
  async showNotification(title, body) {
    try {
      const result = await ipcRenderer.invoke(IPC_CHANNELS.SHOW_NOTIFICATION, {
        title,
        body
      });
      return result;
    } catch (error) {
      console.error('通知エラー:', error);
      return { success: false, error: error.message };
    }
  }

  // ============================================================================
  // パス取得
  // ============================================================================

  /**
   * ユーザーデータディレクトリのパスを取得
   * @returns {Promise<{success: boolean, path?: string, error?: string}>}
   * 
   * 使用例:
   *   const result = await ipcClient.getUserDataPath();
   *   if (result.success) {
   *     console.log('ユーザーデータパス:', result.path);
   *   }
   */
  async getUserDataPath() {
    try {
      const result = await ipcRenderer.invoke(IPC_CHANNELS.GET_USER_DATA_PATH);
      return result;
    } catch (error) {
      console.error('ユーザーデータパス取得エラー:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * データベースファイルのパスを取得
   * @param {string} dbFileName - データベースファイル名（デフォルト: 'app.db'）
   * @returns {Promise<{success: boolean, path?: string, error?: string}>}
   * 
   * 使用例:
   *   const result = await ipcClient.getDatabasePath('app.db');
   *   if (result.success) {
   *     console.log('データベースパス:', result.path);
   *   }
   */
  async getDatabasePath(dbFileName = 'app.db') {
    try {
      const result = await ipcRenderer.invoke(IPC_CHANNELS.GET_DATABASE_PATH, dbFileName);
      return result;
    } catch (error) {
      console.error('データベースパス取得エラー:', error);
      return { success: false, error: error.message };
    }
  }
}

// シングルトンインスタンスをエクスポート
module.exports = new IPCClient();

