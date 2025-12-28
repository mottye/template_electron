/**
 * エントリーポイント
 * 共通モジュールの初期化とアプリ固有ロジックの読み込みを行う
 */

const path = require('path');
const fs = require('fs');

// ============================================================================
// パス設定
// ============================================================================

// プロジェクトルートを取得
// Electronのレンダラープロセスでは、__dirname は src/renderer を指す
const projectRoot = path.resolve(__dirname, '../../');
const commonComponentsPath = path.join(projectRoot, 'submodules/electron-common/src/renderer/components');
const commonServicesPath = path.join(projectRoot, 'submodules/electron-common/src/renderer/services');

// ============================================================================
// 共通コンポーネントの読み込み
// ============================================================================

/**
 * コンポーネントを安全に読み込む
 * @param {string} componentName - コンポーネント名（拡張子なし）
 * @param {string} basePath - ベースパス
 * @returns {*} - 読み込んだモジュール
 */
function loadComponent(componentName, basePath = commonComponentsPath) {
  const componentPath = path.join(basePath, `${componentName}.js`);
  
  if (!fs.existsSync(componentPath)) {
    console.error(`${componentName} not found at:`, componentPath);
    throw new Error(`${componentName} component not found: ${componentPath}`);
  }
  
  return require(componentPath);
}

// 共通コンポーネントを読み込む
const Menu = loadComponent('Menu');
const SettingsDialog = loadComponent('SettingsDialog');
const ConfirmDialog = loadComponent('ConfirmDialog');
const InputDialog = loadComponent('InputDialog');
const SelectDialog = loadComponent('SelectDialog');
const LoadingIndicator = loadComponent('LoadingIndicator');
const Toast = loadComponent('Toast');
const StorageDebugDialog = loadComponent('StorageDebugDialog');

// 共通サービスを読み込む
const storageService = require(path.join(commonServicesPath, 'StorageService.js'));
const ipcClient = require(path.join(commonServicesPath, 'IPCClient.js'));

// 共通ユーティリティを読み込む
const logger = require(path.join(projectRoot, 'submodules/electron-common/src/renderer/utils/Logger.js'));

// ============================================================================
// アプリ固有のロジックを読み込む
// ============================================================================

logger.info('アプリを起動中...');
require('./js/app.js');
logger.info('アプリの初期化が完了しました');

// ============================================================================
// コンポーネントインスタンスの作成
// ============================================================================

const settingsDialog = new SettingsDialog();
const confirmDialog = new ConfirmDialog();
const inputDialog = new InputDialog();
const selectDialog = new SelectDialog();
const loadingIndicator = new LoadingIndicator();
const toast = new Toast();
toast.init();
const storageDebugDialog = new StorageDebugDialog({
  confirmDialog: confirmDialog,
  toast: toast
});

// ============================================================================
// メニュー設定
// ============================================================================

const menu = new Menu({
  menuItems: [
    // ========================================================================
    // アプリ機能
    // ========================================================================
    {
      icon: 'add',
      label: '新規アイテム',
      handler: () => {
        logger.info('新規アイテムを追加');
        toast.success('新規アイテムを追加しました');
      }
    },
    {
      icon: 'delete',
      label: '削除（確認ダイアログの例）',
      handler: async () => {
        const confirmed = await confirmDialog.show({
          title: '削除確認',
          message: 'このアイテムを削除してもよろしいですか？この操作は取り消せません。',
          confirmText: '削除',
          cancelText: 'キャンセル',
          type: 'danger'
        });
        
        if (confirmed) {
          logger.info('削除が確認されました');
          toast.success('アイテムを削除しました');
        } else {
          logger.info('削除がキャンセルされました');
          toast.info('削除がキャンセルされました');
        }
      }
    },
    {
      type: 'divider'
    },
    // ========================================================================
    // 入力ダイアログの例
    // ========================================================================
    {
      icon: 'edit',
      label: '入力ダイアログ（テキスト）',
      handler: async () => {
        const value = await inputDialog.show({
          title: 'テキスト入力',
          message: '名前を入力してください',
          placeholder: '例: 山田太郎',
          defaultValue: '',
          type: 'text',
          confirmText: 'OK',
          cancelText: 'キャンセル'
        });
        
        if (value) {
          logger.info('入力値:', value);
          toast.success(`入力された値: ${value}`);
        } else {
          logger.info('入力がキャンセルされました');
          toast.info('入力がキャンセルされました');
        }
      }
    },
    {
      icon: 'numbers',
      label: '入力ダイアログ（数値）',
      handler: async () => {
        const value = await inputDialog.show({
          title: '数値入力',
          message: '数値を入力してください',
          placeholder: '例: 100',
          defaultValue: '0',
          type: 'number',
          confirmText: 'OK',
          cancelText: 'キャンセル',
          validator: (val) => {
            const num = parseFloat(val);
            if (isNaN(num)) {
              return '数値を入力してください';
            }
            if (num < 0) {
              return '0以上の数値を入力してください';
            }
            return true;
          }
        });
        
        if (value) {
          logger.info('入力値:', value);
          toast.success(`入力された値: ${value}`);
        } else {
          logger.info('入力がキャンセルされました');
          toast.info('入力がキャンセルされました');
        }
      }
    },
    {
      icon: 'lock',
      label: '入力ダイアログ（パスワード）',
      handler: async () => {
        const value = await inputDialog.show({
          title: 'パスワード入力',
          message: 'パスワードを入力してください',
          placeholder: 'パスワード',
          defaultValue: '',
          type: 'password',
          confirmText: 'OK',
          cancelText: 'キャンセル',
          validator: (val) => {
            if (val.length < 8) {
              return 'パスワードは8文字以上で入力してください';
            }
            return true;
          }
        });
        
        if (value) {
          logger.info('パスワードが入力されました（長さ:', value.length);
          toast.success('パスワードが入力されました');
        } else {
          logger.info('入力がキャンセルされました');
          toast.info('入力がキャンセルされました');
        }
      }
    },
    {
      type: 'divider'
    },
    // ========================================================================
    // 選択ダイアログの例
    // ========================================================================
    {
      icon: 'list',
      label: '選択ダイアログ（文字列配列）',
      handler: async () => {
        const selected = await selectDialog.show({
          title: 'カテゴリを選択',
          message: 'カテゴリを選択してください',
          options: ['仕事', '個人', 'その他']
        });
        
        if (selected) {
          logger.info('選択された値:', selected);
          toast.success(`選択された値: ${selected}`);
        } else {
          logger.info('選択がキャンセルされました');
          toast.info('選択がキャンセルされました');
        }
      }
    },
    {
      icon: 'category',
      label: '選択ダイアログ（オブジェクト配列）',
      handler: async () => {
        const selected = await selectDialog.show({
          title: 'カテゴリを選択',
          message: 'カテゴリを選択してください',
          options: [
            { value: 'work', label: '仕事' },
            { value: 'personal', label: '個人' },
            { value: 'other', label: 'その他' }
          ]
        });
        
        if (selected) {
          logger.info('選択された値:', selected);
          toast.success(`選択された値: ${selected}`);
        } else {
          logger.info('選択がキャンセルされました');
          toast.info('選択がキャンセルされました');
        }
      }
    },
    {
      type: 'divider'
    },
    // ========================================================================
    // ローディング表示の例
    // ========================================================================
    {
      icon: 'hourglass_empty',
      label: 'ローディング表示（3秒）',
      handler: async () => {
        loadingIndicator.show('処理中...');
        
        // 3秒間の処理をシミュレート
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        loadingIndicator.hide();
        toast.success('処理が完了しました');
      }
    },
    {
      icon: 'sync',
      label: 'ローディング表示（メッセージ変更）',
      handler: async () => {
        logger.debug('ローディング表示（メッセージ変更）を開始');
        loadingIndicator.show('初期化中...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        loadingIndicator.show('データを読み込み中...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        loadingIndicator.show('処理中...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        loadingIndicator.hide();
        logger.debug('ローディング表示（メッセージ変更）を終了');
        toast.success('すべての処理が完了しました');
      }
    },
    {
      type: 'divider'
    },
    // ========================================================================
    // Loggerの例
    // ========================================================================
    {
      icon: 'description',
      label: 'Loggerテスト（info）',
      handler: () => {
        logger.info('これは情報ログです');
        toast.info('コンソールを確認してください');
      }
    },
    {
      icon: 'warning',
      label: 'Loggerテスト（warn）',
      handler: () => {
        logger.warn('これは警告ログです');
        toast.warning('コンソールを確認してください');
      }
    },
    {
      icon: 'error',
      label: 'Loggerテスト（error）',
      handler: () => {
        logger.error('これはエラーログです', new Error('サンプルエラー'));
        toast.error('コンソールを確認してください');
      }
    },
    {
      icon: 'bug_report',
      label: 'Loggerテスト（debug）',
      handler: () => {
        logger.debug('これはデバッグログです（開発モードのみ表示）');
        toast.info('コンソールを確認してください（開発モードのみ表示）');
      }
    },
    {
      type: 'divider'
    },
    // ========================================================================
    // IPC通信テスト
    // ========================================================================
    {
      icon: 'save',
      label: 'IPC: ファイルを保存',
      handler: async () => {
        const testData = {
          timestamp: new Date().toISOString(),
          message: 'これはテストデータです',
          data: { key: 'value' }
        };
        const result = await ipcClient.saveFile(testData, 'test-data.json');
        if (result.success) {
          logger.info('ファイル保存成功:', result.filePath);
          toast.success(`ファイルを保存しました: ${result.filePath}`);
        } else if (result.canceled) {
          logger.info('ファイル保存がキャンセルされました');
          toast.info('ファイル保存がキャンセルされました');
        } else {
          logger.error('ファイル保存エラー:', result.error);
          toast.error(`ファイル保存エラー: ${result.error}`);
        }
      }
    },
    {
      icon: 'folder_open',
      label: 'IPC: ファイルを読み込み',
      handler: async () => {
        const result = await ipcClient.loadFile();
        if (result.success) {
          logger.info('ファイル読み込み成功:', result.data);
          toast.success(`ファイルを読み込みました: ${result.filePath}`);
          // データを表示（デバッグ用）
          console.log('読み込んだデータ:', result.data);
        } else if (result.canceled) {
          logger.info('ファイル読み込みがキャンセルされました');
          toast.info('ファイル読み込みがキャンセルされました');
        } else {
          logger.error('ファイル読み込みエラー:', result.error);
          toast.error(`ファイル読み込みエラー: ${result.error}`);
        }
      }
    },
    {
      icon: 'folder',
      label: 'IPC: ディレクトリを選択',
      handler: async () => {
        const result = await ipcClient.selectDirectory();
        if (result.success) {
          logger.info('ディレクトリ選択成功:', result.directory);
          toast.success(`ディレクトリを選択しました: ${result.directory}`);
        } else if (result.canceled) {
          logger.info('ディレクトリ選択がキャンセルされました');
          toast.info('ディレクトリ選択がキャンセルされました');
        } else {
          logger.error('ディレクトリ選択エラー:', result.error);
          toast.error(`ディレクトリ選択エラー: ${result.error}`);
        }
      }
    },
    {
      type: 'divider'
    },
    // ========================================================================
    // システム設定
    // ========================================================================
    {
      icon: 'settings',
      label: 'システム設定',
      handler: () => {
        settingsDialog.open();
      }
    },
    {
      type: 'divider'
    },
    // ========================================================================
    // デバッグ機能
    // ========================================================================
    {
      icon: 'bug_report',
      label: 'ストレージ確認（デバッグ）',
      handler: () => {
        storageDebugDialog.open();
      }
    },
    {
      type: 'divider'
    },
    // ========================================================================
    // ウィンドウ設定
    // ========================================================================
    {
      type: 'toggle',
      icon: 'push_pin',
      label: '最前面固定',
      checked: storageService.get('alwaysOnTop', false),
      handler: async (checked) => {
        logger.info('最前面固定:', checked);
        storageService.set('alwaysOnTop', checked);
        
        // IPCClientを使用してウィンドウを最前面に固定
        const result = await ipcClient.setAlwaysOnTop(checked);
        if (result.success) {
          toast.success(`最前面固定: ${checked ? 'ON' : 'OFF'}`);
        } else {
          logger.error('最前面固定エラー:', result.error);
          toast.error(`最前面固定エラー: ${result.error}`);
        }
      }
    },
    {
      type: 'divider'
    },
    {
      type: 'slider',
      icon: 'opacity',
      label: '透明度',
      min: 0,
      max: 100,
      value: storageService.get('windowOpacity', 100),
      valueId: 'opacityValue',
      valueFormatter: (val) => `${val}%`,
      handler: async (value) => {
        logger.info('透明度:', value);
        storageService.set('windowOpacity', value);
        
        // IPCClientを使用してウィンドウの透明度を設定（0.0～1.0の範囲）
        const opacity = value / 100;
        const result = await ipcClient.setOpacity(opacity);
        if (result.success) {
          // 成功時は特に通知しない（スライダー操作が頻繁なため）
          logger.debug('透明度設定成功:', result.opacity);
        } else {
          logger.error('透明度設定エラー:', result.error);
          toast.error(`透明度設定エラー: ${result.error}`);
        }
      }
    }
  ]
});

// ============================================================================
// 初期化
// ============================================================================

/**
 * メニューを初期化
 */
function initMenu() {
  try {
    logger.debug('メニューを初期化中...');
    menu.init();
    logger.debug('メニューの初期化が完了しました');
  } catch (error) {
    logger.error('メニューの初期化に失敗しました', error);
    toast.error('メニューの初期化に失敗しました');
  }
}

// DOMContentLoaded後にメニューを初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initMenu);
} else {
  initMenu();
}
