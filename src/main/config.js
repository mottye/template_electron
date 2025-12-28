/**
 * アプリケーション設定
 * ウィンドウサイズ、アプリ名などを設定
 */
module.exports = {
  app: {
    name: 'My Electron App',
    version: '1.0.0'
  },
  window: {
    width: 800,
    height: 600,
    minWidth: 400,
    minHeight: 300,
    resizable: true,
    // アイコンパス（src/renderer/assets/icons/からの相対パス）
    // プラットフォームに応じて自動選択される
    icon: '../renderer/assets/icons/icon.png' // デフォルトはPNG（全プラットフォーム対応）
  },
  development: {
    // 開発モードの設定
    autoOpenDevTools: true,  // DevToolsを自動的に開く
    detachDevTools: true,    // DevToolsを別ウィンドウで開く（true: 別ウィンドウ, false: アプリ内）
    devTools: true,          // DevToolsを有効化
    hotReload: true          // ホットリロードを有効化
  }
};

