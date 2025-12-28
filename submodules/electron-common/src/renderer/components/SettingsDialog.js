/**
 * システム設定ダイアログコンポーネント
 * どのアプリでも共通で使用する設定ダイアログ
 */
class SettingsDialog {
  constructor() {
    this.dialogId = 'settingsDialog';
    this.overlayId = 'settingsOverlay';
    this.isOpen = false;
  }

  /**
   * 設定ダイアログを開く
   */
  open() {
    if (this.isOpen) {
      return;
    }

    this.createDialog();
    this.show();
    this.attachEvents();
  }

  /**
   * 設定ダイアログを閉じる
   */
  close() {
    if (!this.isOpen) {
      return;
    }

    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);

    if (dialog) {
      dialog.classList.remove('show');
    }
    if (overlay) {
      overlay.classList.remove('show');
    }

    // アニメーション後に要素を削除
    setTimeout(() => {
      if (dialog) dialog.remove();
      if (overlay) overlay.remove();
      this.isOpen = false;
    }, 200);
  }

  /**
   * ダイアログを作成
   */
  createDialog() {
    // 既に存在する場合は削除
    const existingDialog = document.getElementById(this.dialogId);
    const existingOverlay = document.getElementById(this.overlayId);
    if (existingDialog) existingDialog.remove();
    if (existingOverlay) existingOverlay.remove();

    // オーバーレイ
    const overlay = document.createElement('div');
    overlay.id = this.overlayId;
    overlay.className = 'settings-overlay';
    document.body.appendChild(overlay);

    // ダイアログ
    const dialog = document.createElement('div');
    dialog.id = this.dialogId;
    dialog.className = 'settings-dialog';

    dialog.innerHTML = `
      <div class="settings-dialog-header">
        <h2>システム設定</h2>
        <button class="settings-close-btn" aria-label="閉じる">
          <span class="material-icons">close</span>
        </button>
      </div>
      <div class="settings-dialog-body">
        <div class="settings-section">
          <h3>ウィンドウ設定</h3>
          <div class="settings-item">
            <label class="settings-label">
              <span class="material-icons">push_pin</span>
              <span>常に最前面に表示</span>
            </label>
            <label class="toggle-switch">
              <input type="checkbox" id="alwaysOnTop">
              <span class="toggle-slider"></span>
            </label>
          </div>
          <div class="settings-item">
            <label class="settings-label">
              <span class="material-icons">opacity</span>
              <span>ウィンドウの透明度</span>
            </label>
            <div class="settings-slider-container">
              <input type="range" id="windowOpacity" min="50" max="100" value="100" class="settings-slider">
              <span class="settings-value" id="opacityValue">100%</span>
            </div>
          </div>
        </div>
        <div class="settings-section">
          <h3>開発者向け</h3>
          <div class="settings-item">
            <label class="settings-label">
              <span class="material-icons">bug_report</span>
              <span>開発者ツールを開く</span>
            </label>
            <button class="settings-button" id="openDevTools">開く</button>
          </div>
        </div>
      </div>
      <div class="settings-dialog-footer">
        <button class="settings-button settings-button-primary" id="saveSettings">保存</button>
        <button class="settings-button" id="cancelSettings">キャンセル</button>
      </div>
    `;

    document.body.appendChild(dialog);
    this.attachSettingsHandlers();
  }

  /**
   * 設定のハンドラーをアタッチ
   */
  attachSettingsHandlers() {
    const dialog = document.getElementById(this.dialogId);
    if (!dialog) return;

    // 最前面固定のトグル
    const alwaysOnTop = dialog.querySelector('#alwaysOnTop');
    if (alwaysOnTop) {
      // 現在の設定を読み込む（実装時にIPCで取得）
      alwaysOnTop.addEventListener('change', (e) => {
        console.log('Always on top:', e.target.checked);
        // IPCでメインプロセスに通知
        // const { ipcRenderer } = require('electron');
        // ipcRenderer.send('set-always-on-top', e.target.checked);
      });
    }

    // 透明度スライダー
    const opacitySlider = dialog.querySelector('#windowOpacity');
    const opacityValue = dialog.querySelector('#opacityValue');
    if (opacitySlider && opacityValue) {
      opacitySlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        opacityValue.textContent = `${value}%`;
        console.log('Window opacity:', value);
        // IPCでメインプロセスに通知
        // const { ipcRenderer } = require('electron');
        // ipcRenderer.send('set-window-opacity', value / 100);
      });
    }

    // 開発者ツールを開く
    const openDevTools = dialog.querySelector('#openDevTools');
    if (openDevTools) {
      openDevTools.addEventListener('click', () => {
        // IPCでメインプロセスに通知
        // const { ipcRenderer } = require('electron');
        // ipcRenderer.send('open-dev-tools');
        console.log('Open DevTools');
      });
    }

    // 保存ボタン
    const saveBtn = dialog.querySelector('#saveSettings');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this.saveSettings();
        this.close();
      });
    }

    // キャンセルボタン
    const cancelBtn = dialog.querySelector('#cancelSettings');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.close();
      });
    }
  }

  /**
   * 設定を保存
   */
  saveSettings() {
    const dialog = document.getElementById(this.dialogId);
    if (!dialog) return;

    const alwaysOnTop = dialog.querySelector('#alwaysOnTop')?.checked || false;
    const opacity = parseInt(dialog.querySelector('#windowOpacity')?.value || 100);

    console.log('Saving settings:', { alwaysOnTop, opacity });

    // ここで設定を保存（実装時にIPCでメインプロセスに送信）
    // const { ipcRenderer } = require('electron');
    // ipcRenderer.send('save-settings', { alwaysOnTop, opacity });
  }

  /**
   * ダイアログを表示
   */
  show() {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);

    if (dialog && overlay) {
      // アニメーションのために少し遅延
      setTimeout(() => {
        dialog.classList.add('show');
        overlay.classList.add('show');
        this.isOpen = true;
      }, 10);
    }
  }

  /**
   * イベントをアタッチ
   */
  attachEvents() {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);
    const closeBtn = dialog?.querySelector('.settings-close-btn');

    // 閉じるボタン
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.close();
      });
    }

    // オーバーレイをクリックで閉じる
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          this.close();
        }
      });
    }

    // Escキーで閉じる
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
        document.removeEventListener('keydown', handleKeyDown);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
  }
}

module.exports = SettingsDialog;

