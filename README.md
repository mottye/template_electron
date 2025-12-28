# Electron スターターテンプレート

Electronアプリケーションの開発を始めるためのテンプレートです。

## クイックスタート

### 1. 依存関係のインストール

```bash
pnpm install
```

### 2. アプリの起動

```bash
# 開発モード（推奨）
pnpm dev

# 通常モード
pnpm start
```

### 3. 開発の開始

`src/renderer/js/app.js` にアプリの全機能を実装します。

### 4. ビルド

```bash
pnpm build
```

## プロジェクト構成

```
template_electron/
├── src/
│   ├── main/                          # メインプロセス
│   │   ├── main.js                   # エントリーポイント
│   │   ├── config.js                 # アプリ設定
│   │   └── ipc/                      # IPCハンドラー
│   │       └── handlers.js
│   ├── renderer/                      # レンダラープロセス
│   │   ├── index.html
│   │   ├── js/
│   │   │   ├── main.js               # エントリーポイント（共通モジュール初期化）
│   │   │   ├── app.js                # アプリ固有のロジック（ここに全部書く）
│   │   │   └── utils/
│   │   ├── styles/
│   │   └── assets/icons/             # アプリアイコン
│   └── shared/
│       └── constants.js              # 共通定数
├── submodules/
│   └── electron-common/              # 共通コンポーネント（Git Submodule）
├── templates/                        # プロジェクト生成用テンプレート
├── scripts/                          # 便利スクリプト
└── package.json
```

## 共通コンポーネント

共通コンポーネントは `submodules/electron-common/` に配置されています。

詳細は `submodules/electron-common/README.md` を参照してください。

### 実装済みコンポーネント

- ✅ Menu（メニューコンポーネント）
- ✅ SettingsDialog（システム設定ダイアログ）
- ✅ ConfirmDialog（確認ダイアログ）
- ✅ InputDialog（入力ダイアログ）
- ✅ SelectDialog（選択ダイアログ）
- ✅ LoadingIndicator（ローディング表示）
- ✅ Toast（Toast通知）
- ✅ StorageService（localStorageラッパー）
- ✅ IPCClient（IPC通信クライアント）
- ✅ Logger（ログユーティリティ）

### 使用例

```javascript
// src/renderer/js/main.js
const path = require('path');
const Menu = require(path.join(__dirname, '../../../submodules/electron-common/src/renderer/components/Menu'));
const storageService = require(path.join(__dirname, '../../../submodules/electron-common/src/renderer/services/StorageService.js'));

const menu = new Menu({
  menuItems: [
    { icon: 'add', label: '新規アイテム', handler: () => { /* ... */ } },
    { icon: 'settings', label: '設定', handler: () => { /* ... */ } }
  ]
});
menu.init();
```

## データ保存

### データの保存場所

- **localStorage**: プラットフォーム別のアプリケーションディレクトリに自動保存
  - macOS: `~/Library/Application Support/YourAppName/Local Storage/`
  - Windows: `%APPDATA%\YourAppName\Local Storage\`
  - Linux: `~/.config/YourAppName/Local Storage/`
- **JSONファイル**: ユーザーが選択した場所に保存（通常はダウンロードフォルダ）

### 使用例

```javascript
// localStorage（StorageService）
storageService.set('alwaysOnTop', true);
const value = storageService.get('alwaysOnTop', false);

// JSONファイル（IPCClient）
await ipcClient.saveFile(data, 'backup.json');
const result = await ipcClient.loadFile();
```

## Git Submodules

共通コンポーネントをGit Submodulesで管理する場合：

```bash
# 共通モジュールリポジトリをsubmodulesに追加
git submodule add <repository-url> submodules/electron-common

# 初期化
git submodule update --init --recursive
```

## アイコンの設定

アプリのアイコンファイルを以下の場所に配置：

```
src/renderer/assets/icons/
├── icon.icns    # macOS用
├── icon.ico     # Windows用
└── icon.png     # Linux用（512x512推奨）
```

`package.json`の`build`セクションでアイコンを指定：

```json
{
  "build": {
    "mac": {
      "icon": "src/renderer/assets/icons/icon.icns"
    },
    "win": {
      "icon": "src/renderer/assets/icons/icon.ico"
    },
    "linux": {
      "icon": "src/renderer/assets/icons/icon.png"
    }
  }
}
```
