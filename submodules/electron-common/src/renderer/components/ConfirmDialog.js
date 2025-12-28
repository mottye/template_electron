/**
 * 確認ダイアログコンポーネント
 * 削除確認など、重要な操作の確認に使用
 */
class ConfirmDialog {
  constructor() {
    this.dialogId = 'confirmDialog';
    this.overlayId = 'confirmOverlay';
    this.isOpen = false;
    this.currentResolve = null;
  }

  /**
   * 確認ダイアログを表示
   * @param {Object} options - ダイアログのオプション
   * @param {string} options.title - ダイアログのタイトル
   * @param {string} options.message - 表示するメッセージ
   * @param {string} [options.confirmText='確認'] - 確認ボタンのテキスト
   * @param {string} [options.cancelText='キャンセル'] - キャンセルボタンのテキスト
   * @param {string} [options.type='danger'] - ダイアログのタイプ（danger, warning, info）
   * @param {boolean} [options.closeOnOverlayClick=true] - オーバーレイクリックで閉じるか
   * @returns {Promise<boolean>} - 確認された場合はtrue、キャンセルされた場合はfalse
   */
  show(options = {}) {
    return new Promise((resolve) => {
      console.log('ConfirmDialog.show() called with options:', options);
      
      if (this.isOpen) {
        console.log('Dialog already open, closing first');
        this.close();
      }

      const {
        title = '確認',
        message = 'この操作を実行してもよろしいですか？',
        confirmText = '確認',
        cancelText = 'キャンセル',
        type = 'danger',
        closeOnOverlayClick = true
      } = options;

      this.currentResolve = resolve;
      console.log('Creating dialog...');
      this.createDialog({ title, message, confirmText, cancelText, type, closeOnOverlayClick });
      console.log('Calling show() method...');
      this.showDialog();
      this.attachEvents(closeOnOverlayClick);
    });
  }

  /**
   * 確認ダイアログを閉じる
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
      this.currentResolve = null;
    }, 200);
  }

  /**
   * ダイアログを作成
   */
  createDialog({ title, message, confirmText, cancelText, type, closeOnOverlayClick }) {
    // 既に存在する場合は削除
    const existingDialog = document.getElementById(this.dialogId);
    const existingOverlay = document.getElementById(this.overlayId);
    if (existingDialog) existingDialog.remove();
    if (existingOverlay) existingOverlay.remove();

    // オーバーレイ
    const overlay = document.createElement('div');
    overlay.id = this.overlayId;
    overlay.className = 'confirm-overlay';
    if (!closeOnOverlayClick) {
      overlay.style.pointerEvents = 'none';
    }
    document.body.appendChild(overlay);

    // アイコンの決定
    let icon = 'help_outline';
    if (type === 'danger') {
      icon = 'warning';
    } else if (type === 'warning') {
      icon = 'warning';
    } else if (type === 'info') {
      icon = 'info';
    }

    // ダイアログ
    const dialog = document.createElement('div');
    dialog.id = this.dialogId;
    dialog.className = `confirm-dialog confirm-dialog-${type}`;

    dialog.innerHTML = `
      <div class="confirm-dialog-header">
        <div class="confirm-dialog-icon">
          <span class="material-icons">${icon}</span>
        </div>
        <h2>${this.escapeHtml(title)}</h2>
      </div>
      <div class="confirm-dialog-body">
        <p>${this.escapeHtml(message)}</p>
      </div>
      <div class="confirm-dialog-footer">
        <button class="confirm-button confirm-button-cancel" id="confirmCancelBtn">
          ${this.escapeHtml(cancelText)}
        </button>
        <button class="confirm-button confirm-button-primary" id="confirmOkBtn">
          ${this.escapeHtml(confirmText)}
        </button>
      </div>
    `;

    document.body.appendChild(dialog);
    this.attachButtonHandlers();
  }

  /**
   * HTMLエスケープ
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * ボタンのハンドラーをアタッチ
   */
  attachButtonHandlers() {
    const dialog = document.getElementById(this.dialogId);
    if (!dialog) return;

    const okBtn = dialog.querySelector('#confirmOkBtn');
    const cancelBtn = dialog.querySelector('#confirmCancelBtn');

    if (okBtn) {
      okBtn.addEventListener('click', () => {
        if (this.currentResolve) {
          this.currentResolve(true);
        }
        this.close();
      });
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        if (this.currentResolve) {
          this.currentResolve(false);
        }
        this.close();
      });
    }
  }

  /**
   * ダイアログを表示
   */
  showDialog() {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);

    console.log('ConfirmDialog.show() called');
    console.log('Dialog element:', dialog);
    console.log('Overlay element:', overlay);

    if (!dialog) {
      console.error('Dialog element not found!');
      return;
    }
    if (!overlay) {
      console.error('Overlay element not found!');
      return;
    }

    // アニメーションのために少し遅延
    setTimeout(() => {
      dialog.classList.add('show');
      overlay.classList.add('show');
      this.isOpen = true;
      console.log('Dialog shown, isOpen:', this.isOpen);
      
      // スタイルを確認
      const dialogStyle = window.getComputedStyle(dialog);
      console.log('Dialog styles:', {
        display: dialogStyle.display,
        opacity: dialogStyle.opacity,
        visibility: dialogStyle.visibility,
        zIndex: dialogStyle.zIndex
      });
    }, 10);
  }

  /**
   * イベントをアタッチ
   */
  attachEvents(closeOnOverlayClick) {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);

    // オーバーレイをクリックで閉じる
    if (overlay && closeOnOverlayClick) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (this.currentResolve) {
            this.currentResolve(false);
          }
          this.close();
        }
      });
    }

    // Escキーで閉じる
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        if (this.currentResolve) {
          this.currentResolve(false);
        }
        this.close();
        document.removeEventListener('keydown', handleKeyDown);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
  }
}

module.exports = ConfirmDialog;

