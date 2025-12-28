/**
 * 共通定数
 * メイン/レンダラー共通で使用する定数を定義
 */

// IPCチャンネル名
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

// アプリ設定のキー
const STORAGE_KEYS = {
  WINDOW_OPACITY: 'windowOpacity',
  ALWAYS_ON_TOP: 'alwaysOnTop',
  SAVE_LOCATION: 'saveLocation',
  AUTO_SAVE_ENABLED: 'autoSaveEnabled'
};

module.exports = {
  IPC_CHANNELS,
  STORAGE_KEYS
};

