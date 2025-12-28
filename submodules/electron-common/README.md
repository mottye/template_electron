# electron-common

Electronアプリで使用する共通コンポーネントとサービスです。

## 構成

```
electron-common/
├── src/
│   ├── renderer/
│   │   ├── components/              # 共通UIコンポーネント
│   │   │   ├── Menu.js              # メニューコンポーネント
│   │   │   ├── SettingsDialog.js    # システム設定ダイアログ
│   │   │   ├── ConfirmDialog.js     # 確認ダイアログ
│   │   │   ├── InputDialog.js       # 入力ダイアログ
│   │   │   ├── SelectDialog.js      # 選択ダイアログ
│   │   │   ├── LoadingIndicator.js  # ローディング表示コンポーネント
│   │   │   └── Toast.js             # Toast通知コンポーネント
│   │   ├── services/                # 共通サービス
│   │   │   ├── StorageService.js    # localStorageラッパー
│   │   │   └── IPCClient.js         # IPC通信クライアント
│   │   ├── utils/                   # 共通ユーティリティ
│   │   │   └── Logger.js            # ログユーティリティ
│   │   └── styles/                  # 共通スタイル
│   │       ├── components.css       # コンポーネントスタイル
│   │       ├── settings-dialog.css  # 設定ダイアログスタイル
│   │       ├── confirm-dialog.css   # 確認ダイアログスタイル
│   │       ├── input-dialog.css     # 入力ダイアログスタイル
│   │       ├── select-dialog.css    # 選択ダイアログスタイル
│   │       ├── loading-indicator.css # ローディング表示スタイル
│   │       └── toast.css            # Toast通知スタイル
│   └── ...
└── README.md
```

## 使用方法

### メニューコンポーネント

```javascript
const path = require('path');
const Menu = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/components/Menu'));
const SettingsDialog = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/components/SettingsDialog'));

const settingsDialog = new SettingsDialog();

const menu = new Menu({
  menuItems: [
    {
      icon: 'add',
      label: 'カテゴリを追加',
      handler: () => {
        console.log('カテゴリを追加');
      }
    },
    {
      type: 'divider'
    },
    {
      icon: 'settings',
      label: 'システム設定',
      handler: () => {
        settingsDialog.open();
      }
    }
  ]
});

menu.init();
```

### システム設定ダイアログ

```javascript
const path = require('path');
const SettingsDialog = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/components/SettingsDialog'));

const settingsDialog = new SettingsDialog();

// 設定ダイアログを開く
settingsDialog.open();

// 設定ダイアログを閉じる
settingsDialog.close();
```

### 確認ダイアログ

```javascript
const path = require('path');
const ConfirmDialog = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/components/ConfirmDialog'));

const confirmDialog = new ConfirmDialog();

// 確認ダイアログを表示（Promiseを返す）
const confirmed = await confirmDialog.show({
  title: '削除確認',
  message: 'このアイテムを削除してもよろしいですか？',
  confirmText: '削除',
  cancelText: 'キャンセル',
  type: 'danger' // 'danger', 'warning', 'info'
});

if (confirmed) {
  // 削除処理
  console.log('削除が確認されました');
} else {
  // キャンセル処理
  console.log('削除がキャンセルされました');
}
```

**オプション:**
- `title`: ダイアログのタイトル（デフォルト: '確認'）
- `message`: 表示するメッセージ（デフォルト: 'この操作を実行してもよろしいですか？'）
- `confirmText`: 確認ボタンのテキスト（デフォルト: '確認'）
- `cancelText`: キャンセルボタンのテキスト（デフォルト: 'キャンセル'）
- `type`: ダイアログのタイプ（'danger', 'warning', 'info'）（デフォルト: 'danger'）
- `closeOnOverlayClick`: オーバーレイクリックで閉じるか（デフォルト: true）

### 入力ダイアログ

```javascript
const path = require('path');
const InputDialog = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/components/InputDialog'));

const inputDialog = new InputDialog();

// テキスト入力
const value = await inputDialog.show({
  title: '名前を入力',
  message: 'あなたの名前を入力してください',
  placeholder: '例: 山田太郎',
  type: 'text',
  confirmText: 'OK',
  cancelText: 'キャンセル'
});

if (value) {
  console.log('入力値:', value);
} else {
  console.log('キャンセルされました');
}

// バリデーション付き数値入力
const number = await inputDialog.show({
  title: '数値入力',
  message: '0以上の数値を入力してください',
  type: 'number',
  validator: (val) => {
    const num = parseFloat(val);
    if (isNaN(num)) return '数値を入力してください';
    if (num < 0) return '0以上の数値を入力してください';
    return true;
  }
});
```

**オプション:**
- `title`: ダイアログのタイトル
- `message`: 表示するメッセージ
- `placeholder`: 入力フィールドのプレースホルダー
- `defaultValue`: デフォルト値
- `type`: 入力タイプ（'text', 'number', 'password', 'email', 'url'）
- `confirmText`: 確認ボタンのテキスト（デフォルト: 'OK'）
- `cancelText`: キャンセルボタンのテキスト（デフォルト: 'キャンセル'）
- `validator`: バリデーション関数（`value => boolean | string`）
- `closeOnOverlayClick`: オーバーレイクリックで閉じるか（デフォルト: true）

### 選択ダイアログ

```javascript
const path = require('path');
const SelectDialog = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/components/SelectDialog'));

const selectDialog = new SelectDialog();

// 文字列配列を使用
const selected1 = await selectDialog.show({
  title: 'カテゴリを選択',
  message: 'カテゴリを選択してください',
  options: ['仕事', '個人', 'その他']
});

// オブジェクト配列を使用
const selected2 = await selectDialog.show({
  title: 'カテゴリを選択',
  message: 'カテゴリを選択してください',
  options: [
    { value: 'work', label: '仕事' },
    { value: 'personal', label: '個人' },
    { value: 'other', label: 'その他' }
  ]
});

if (selected2) {
  console.log('選択された値:', selected2); // 'work', 'personal', 'other' など
} else {
  console.log('キャンセルされました');
}
```

**オプション:**
- `title`: ダイアログのタイトル
- `message`: 表示するメッセージ
- `options`: 選択肢の配列
  - 文字列配列: `['選択肢1', '選択肢2']` → valueとlabelが同じ値になる
  - オブジェクト配列: `[{ value: 'val1', label: 'ラベル1' }, ...]`
  - オブジェクトの`disabled`プロパティで無効化可能
- `cancelText`: キャンセルボタンのテキスト（デフォルト: 'キャンセル'）
- `closeOnOverlayClick`: オーバーレイクリックで閉じるか（デフォルト: true）

**戻り値:**
- 選択された値（`value`）を返す
- キャンセルされた場合は`null`

### Toast通知

```javascript
const path = require('path');
const Toast = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/components/Toast'));

const toast = new Toast();
toast.init();

// 成功通知
toast.success('保存しました');

// エラー通知
toast.error('保存に失敗しました');

// 警告通知
toast.warning('注意が必要です');

// 情報通知
toast.info('処理中...');

// カスタム表示時間
toast.success('保存しました', 5000); // 5秒間表示

// 手動で閉じる
const toastId = toast.show('メッセージ', 'info', 0); // 0 = 自動で閉じない
toast.hide(toastId);
```

**注意**: システムダイアログ（`alert()`, `confirm()`, `prompt()`）は使用しないでください。Seleniumで操作できないため、Toast通知やカスタムダイアログを使用してください。

### IPCClient（IPC通信クライアント）

**重要**: IPCClientを使用するには、メインプロセス側でIPCハンドラーを設定する必要があります。

**メインプロセス側の設定（`src/main/main.js`）:**

```javascript
const { setupIpcHandlers } = require('./ipc/handlers');

function createWindow() {
  // ... ウィンドウ作成 ...
  
  // IPCハンドラーを設定（ウィンドウ作成後に設定）
  setupIpcHandlers(mainWindow);
}
```

**レンダラープロセス側の使用:**

```javascript
const path = require('path');
const ipcClient = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/services/IPCClient'));

// ファイルを保存
const result = await ipcClient.saveFile(
  { name: 'test', data: 'value' },  // データ（オブジェクトまたはJSON文字列）
  'data.json',                        // デフォルトのファイル名
  '/path/to/default'                 // デフォルトの保存パス（オプション）
);

if (result.success) {
  console.log('保存成功:', result.filePath);
} else if (result.canceled) {
  console.log('保存がキャンセルされました');
} else {
  console.error('保存エラー:', result.error);
}

// ファイルを読み込む
const loadResult = await ipcClient.loadFile();
if (loadResult.success) {
  console.log('読み込み成功:', loadResult.data);
  console.log('ファイルパス:', loadResult.filePath);
}

// ディレクトリを選択
const dirResult = await ipcClient.selectDirectory();
if (dirResult.success) {
  console.log('選択されたディレクトリ:', dirResult.directory);
}

// ウィンドウの透明度を設定（0.0 ～ 1.0）
await ipcClient.setOpacity(0.9); // 90%の透明度

// ウィンドウを最前面に固定
await ipcClient.setAlwaysOnTop(true);
```

**利用可能なメソッド:**

- `saveFile(data, filename, defaultPath)`: ファイルを保存
- `loadFile()`: ファイルを読み込む
- `selectDirectory()`: ディレクトリを選択
- `setOpacity(opacity)`: ウィンドウの透明度を設定（0.0～1.0）
- `setAlwaysOnTop(alwaysOnTop)`: ウィンドウを最前面に固定

**戻り値:**

すべてのメソッドは以下の形式のオブジェクトを返します：

```javascript
{
  success: boolean,      // 成功したかどうか
  canceled?: boolean,    // ユーザーがキャンセルしたかどうか（ファイル操作のみ）
  error?: string,       // エラーメッセージ（エラー時）
  // メソッド固有のデータ
  filePath?: string,    // 保存/読み込みしたファイルのパス
  data?: any,           // 読み込んだデータ
  directory?: string,   // 選択されたディレクトリ
  opacity?: number,     // 設定された透明度
  alwaysOnTop?: boolean // 設定された最前面固定状態
}
```

### StorageService（localStorageラッパー）

```javascript
const path = require('path');
const storageService = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/services/StorageService'));

// 値を保存（オブジェクト、配列、文字列、数値、真偽値に対応）
storageService.set('alwaysOnTop', true);
storageService.set('windowOpacity', 0.9);
storageService.set('userSettings', { theme: 'dark', language: 'ja' });
storageService.set('categories', ['work', 'personal']);

// 値を取得（デフォルト値付き）
const alwaysOnTop = storageService.get('alwaysOnTop', false);
const opacity = storageService.get('windowOpacity', 1.0);
const userSettings = storageService.get('userSettings', {});
const categories = storageService.get('categories', []);

// キーの存在確認
if (storageService.has('alwaysOnTop')) {
  console.log('alwaysOnTop設定が存在します');
}

// 値を削除
storageService.remove('alwaysOnTop');

// すべての値を取得
const allData = storageService.getAll();

// キーの一覧を取得
const keys = storageService.keys();

// すべての値をクリア（プレフィックス付きのキーのみ）
storageService.clear();

// すべての値をクリア（プレフィックスに関係なく）
storageService.clear(true);

// プレフィックスを設定（複数のアプリで同じキーを使い分ける場合）
storageService.setPrefix('myApp');
storageService.set('setting1', 'value1'); // 実際のキーは 'myApp_setting1'
```

**特徴:**
- 型安全な保存/読み込み（オブジェクト、配列、文字列、数値、真偽値に対応）
- デフォルト値の設定
- JSONの自動シリアライズ/デシリアライズ
- プレフィックス対応（複数アプリで同じキーを使い分け可能）
- エラーハンドリング

### Logger（ログユーティリティ）

```javascript
const path = require('path');
const logger = require(path.join(__dirname, '../../submodules/electron-common/src/renderer/utils/Logger'));

// 情報ログ
logger.info('アプリが起動しました');
logger.info('データを保存しました', { count: 10 });

// 警告ログ
logger.warn('注意が必要です');
logger.warn('設定が見つかりません', { key: 'setting1' });

// エラーログ
logger.error('エラーが発生しました', error);
logger.error('保存に失敗しました');

// デバッグログ（開発モードのみ表示）
logger.debug('デバッグ情報', data);
logger.debug('処理開始');

// グループログ
logger.group('データ処理');
logger.info('ステップ1完了');
logger.info('ステップ2完了');
logger.groupEnd();

// 時間計測
logger.time('処理時間');
// 処理...
logger.timeEnd('処理時間');

// テーブル形式（開発モードのみ）
logger.table([{ id: 1, name: 'Item1' }, { id: 2, name: 'Item2' }]);
```

**メソッド:**
- `info(message, data)` - 情報ログを出力
- `warn(message, data)` - 警告ログを出力
- `error(message, error)` - エラーログを出力
- `debug(message, data)` - デバッグログを出力（開発モードのみ）
- `group(label)` - グループログを開始
- `groupEnd()` - グループログを終了
- `time(label)` - 時間計測を開始
- `timeEnd(label)` - 時間計測を終了
- `table(data)` - テーブル形式でログを出力（開発モードのみ）

**特徴:**
- 統一されたログフォーマット（タイムスタンプ、ログレベル、プレフィックス）
- 開発モードと本番モードの自動判定
- デバッグログは開発モードのみ表示
- エラーオブジェクトのスタックトレース表示
- ログレベルの有効/無効設定可能

**カスタマイズ:**
```javascript
// プレフィックスを設定
logger.setPrefix('MyApp');

// ログレベルを設定
logger.setLevels({
  debug: true,
  info: true,
  warn: true,
  error: true
});

// カスタムインスタンスを作成
const Logger = require('./utils/Logger').Logger;
const customLogger = new Logger({ prefix: 'Custom', enableDebug: false });
```

### CSSの読み込み

```html
<!-- src/renderer/index.html -->
<link rel="stylesheet" href="../../submodules/electron-common/src/renderer/styles/components.css">
<link rel="stylesheet" href="../../submodules/electron-common/src/renderer/styles/settings-dialog.css">
<link rel="stylesheet" href="../../submodules/electron-common/src/renderer/styles/confirm-dialog.css">
<link rel="stylesheet" href="../../submodules/electron-common/src/renderer/styles/input-dialog.css">
<link rel="stylesheet" href="../../submodules/electron-common/src/renderer/styles/select-dialog.css">
<link rel="stylesheet" href="../../submodules/electron-common/src/renderer/styles/loading-indicator.css">
<link rel="stylesheet" href="../../submodules/electron-common/src/renderer/styles/toast.css">
```

## 今後の拡張

このフォルダは後でGit Submoduleとして独立したリポジトリに移動する予定です。

