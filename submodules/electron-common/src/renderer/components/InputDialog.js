/**
 * 入力ダイアログコンポーネント
 * テキスト入力、数値入力などに使用
 */
class InputDialog {
  constructor() {
    this.dialogId = 'inputDialog';
    this.overlayId = 'inputOverlay';
    this.isOpen = false;
    this.currentResolve = null;
  }

  /**
   * 入力ダイアログを表示
   * @param {Object} options - ダイアログのオプション
   * @param {string} options.title - ダイアログのタイトル
   * @param {string} options.message - 表示するメッセージ
   * @param {string} [options.placeholder=''] - 入力フィールドのプレースホルダー
   * @param {string} [options.defaultValue=''] - デフォルト値
   * @param {string} [options.type='text'] - 入力タイプ（text, number, password, email, url）
   * @param {string} [options.confirmText='OK'] - 確認ボタンのテキスト
   * @param {string} [options.cancelText='キャンセル'] - キャンセルボタンのテキスト
   * @param {Function} [options.validator] - バリデーション関数（value => boolean | string）
   * @param {boolean} [options.closeOnOverlayClick=true] - オーバーレイクリックで閉じるか
   * @returns {Promise<string|null>} - 入力された値、キャンセルされた場合はnull
   */
  show(options = {}) {
    return new Promise((resolve) => {
      if (this.isOpen) {
        this.close();
      }

      const {
        title = '入力',
        message = '値を入力してください',
        placeholder = '',
        defaultValue = '',
        type = 'text',
        confirmText = 'OK',
        cancelText = 'キャンセル',
        validator = null,
        closeOnOverlayClick = true
      } = options;

      this.currentResolve = resolve;
      this.createDialog({ title, message, placeholder, defaultValue, type, confirmText, cancelText, validator, closeOnOverlayClick });
      this.showDialog();
      this.attachEvents(validator, closeOnOverlayClick);
    });
  }

  /**
   * 入力ダイアログを閉じる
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
  createDialog({ title, message, placeholder, defaultValue, type, confirmText, cancelText, validator, closeOnOverlayClick }) {
    // 既に存在する場合は削除
    const existingDialog = document.getElementById(this.dialogId);
    const existingOverlay = document.getElementById(this.overlayId);
    if (existingDialog) existingDialog.remove();
    if (existingOverlay) existingOverlay.remove();

    // オーバーレイ
    const overlay = document.createElement('div');
    overlay.id = this.overlayId;
    overlay.className = 'input-overlay';
    if (!closeOnOverlayClick) {
      overlay.style.pointerEvents = 'none';
    }
    document.body.appendChild(overlay);

    // ダイアログ
    const dialog = document.createElement('div');
    dialog.id = this.dialogId;
    dialog.className = 'input-dialog';

    dialog.innerHTML = `
      <div class="input-dialog-header">
        <h2>${this.escapeHtml(title)}</h2>
      </div>
      <div class="input-dialog-body">
        <p class="input-dialog-message">${this.escapeHtml(message)}</p>
        <input 
          type="${type}" 
          id="inputDialogField" 
          class="input-dialog-field" 
          placeholder="${this.escapeHtml(placeholder)}"
          value="${this.escapeHtml(defaultValue)}"
          autofocus
        />
        <div class="input-dialog-error" id="inputDialogError" style="display: none;"></div>
      </div>
      <div class="input-dialog-footer">
        <button class="input-button input-button-cancel" id="inputCancelBtn">
          ${this.escapeHtml(cancelText)}
        </button>
        <button class="input-button input-button-primary" id="inputOkBtn">
          ${this.escapeHtml(confirmText)}
        </button>
      </div>
    `;

    document.body.appendChild(dialog);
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
   * ダイアログを表示
   */
  showDialog() {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);

    if (!dialog || !overlay) {
      console.error('Dialog or overlay not found');
      return;
    }

    // アニメーションのために少し遅延
    setTimeout(() => {
      dialog.classList.add('show');
      overlay.classList.add('show');
      this.isOpen = true;
      
      // 入力フィールドにフォーカス
      const input = dialog.querySelector('#inputDialogField');
      if (input) {
        input.focus();
        input.select();
      }
    }, 10);
  }

  /**
   * イベントをアタッチ
   */
  attachEvents(validator, closeOnOverlayClick) {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);
    const input = dialog?.querySelector('#inputDialogField');
    const okBtn = dialog?.querySelector('#inputOkBtn');
    const cancelBtn = dialog?.querySelector('#inputCancelBtn');
    const errorDiv = dialog?.querySelector('#inputDialogError');

    // バリデーション関数
    const validate = () => {
      if (!validator) return true;
      
      const value = input.value;
      const result = validator(value);
      
      if (result === true) {
        if (errorDiv) {
          errorDiv.style.display = 'none';
          errorDiv.textContent = '';
        }
        return true;
      } else if (result === false) {
        if (errorDiv) {
          errorDiv.style.display = 'block';
          errorDiv.textContent = '入力値が無効です';
        }
        return false;
      } else if (typeof result === 'string') {
        if (errorDiv) {
          errorDiv.style.display = 'block';
          errorDiv.textContent = result;
        }
        return false;
      }
      
      return true;
    };

    // OKボタン
    if (okBtn) {
      okBtn.addEventListener('click', () => {
        if (validate()) {
          if (this.currentResolve) {
            this.currentResolve(input.value);
          }
          this.close();
        }
      });
    }

    // キャンセルボタン
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        if (this.currentResolve) {
          this.currentResolve(null);
        }
        this.close();
      });
    }

    // Enterキーで確定
    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (validate()) {
            if (this.currentResolve) {
              this.currentResolve(input.value);
            }
            this.close();
          }
        }
      });

      // 入力時のバリデーション
      if (validator) {
        input.addEventListener('input', validate);
      }
    }

    // オーバーレイをクリックで閉じる
    if (overlay && closeOnOverlayClick) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (this.currentResolve) {
            this.currentResolve(null);
          }
          this.close();
        }
      });
    }

    // Escキーで閉じる
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        if (this.currentResolve) {
          this.currentResolve(null);
        }
        this.close();
        document.removeEventListener('keydown', handleKeyDown);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
  }
}

module.exports = InputDialog;

