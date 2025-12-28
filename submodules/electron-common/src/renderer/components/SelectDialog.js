/**
 * SelectDialog（選択ダイアログ）
 * 複数の選択肢から1つを選ぶダイアログ
 */
class SelectDialog {
  constructor() {
    this.dialogId = 'selectDialog';
    this.overlayId = 'selectOverlay';
    this.isOpen = false;
    this.currentResolve = null;
  }

  /**
   * 選択ダイアログを表示
   * @param {Object} options - ダイアログのオプション
   * @param {string} options.title - ダイアログのタイトル
   * @param {string} options.message - 表示するメッセージ
   * @param {Array<string|Object>} options.options - 選択肢の配列
   *   - 文字列の場合: ['選択肢1', '選択肢2']
   *   - オブジェクトの場合: [{ value: 'val1', label: 'ラベル1' }, ...]
   * @param {string} [options.cancelText='キャンセル'] - キャンセルボタンのテキスト
   * @param {boolean} [options.closeOnOverlayClick=true] - オーバーレイクリックで閉じるか
   * @returns {Promise<string|null>} - 選択された値（value）、キャンセルされた場合はnull
   */
  show(options = {}) {
    return new Promise((resolve) => {
      if (this.isOpen) {
        this.close();
      }

      const {
        title = '選択',
        message = '選択してください',
        options: selectOptions = [],
        cancelText = 'キャンセル',
        closeOnOverlayClick = true
      } = options;

      if (!Array.isArray(selectOptions) || selectOptions.length === 0) {
        console.error('SelectDialog: options must be a non-empty array');
        resolve(null);
        return;
      }

      this.currentResolve = resolve;
      this.createDialog({ title, message, options: selectOptions, cancelText, closeOnOverlayClick });
      this.showDialog();
      this.attachEvents(closeOnOverlayClick);
    });
  }

  /**
   * 選択ダイアログを閉じる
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
  createDialog({ title, message, options, cancelText, closeOnOverlayClick }) {
    // 既に存在する場合は削除
    const existingDialog = document.getElementById(this.dialogId);
    const existingOverlay = document.getElementById(this.overlayId);
    if (existingDialog) existingDialog.remove();
    if (existingOverlay) existingOverlay.remove();

    // オーバーレイ
    const overlay = document.createElement('div');
    overlay.id = this.overlayId;
    overlay.className = 'select-overlay';
    if (!closeOnOverlayClick) {
      overlay.style.pointerEvents = 'none';
    }
    document.body.appendChild(overlay);

    // 選択肢を正規化（文字列配列をオブジェクト配列に変換）
    const normalizedOptions = this.normalizeOptions(options);

    // ダイアログ
    const dialog = document.createElement('div');
    dialog.id = this.dialogId;
    dialog.className = 'select-dialog';
    dialog.innerHTML = `
      <div class="select-dialog-header">
        <h3 class="select-dialog-title">${this.escapeHtml(title)}</h3>
        <button class="select-dialog-close" aria-label="閉じる">
          <span class="material-icons">close</span>
        </button>
      </div>
      <div class="select-dialog-content">
        <p class="select-dialog-message">${this.escapeHtml(message)}</p>
        <div class="select-dialog-options">
          ${normalizedOptions.map((option, index) => `
            <button 
              class="select-dialog-option" 
              data-value="${this.escapeHtml(option.value)}"
              data-index="${index}"
              ${option.disabled ? 'disabled' : ''}
            >
              ${this.escapeHtml(option.label)}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="select-dialog-footer">
        <button class="select-dialog-cancel">${this.escapeHtml(cancelText)}</button>
      </div>
    `;
    document.body.appendChild(dialog);
  }

  /**
   * 選択肢を正規化（文字列配列をオブジェクト配列に変換）
   * @param {Array<string|Object>} options - 選択肢の配列
   * @returns {Array<Object>} - 正規化された選択肢の配列
   */
  normalizeOptions(options) {
    return options.map((option, index) => {
      if (typeof option === 'string') {
        // 文字列の場合は、valueとlabelを同じ値にする
        return {
          value: option,
          label: option,
          disabled: false
        };
      } else if (typeof option === 'object' && option !== null) {
        // オブジェクトの場合は、valueとlabelを使用
        return {
          value: option.value !== undefined ? String(option.value) : `option_${index}`,
          label: option.label !== undefined ? String(option.label) : String(option.value || `選択肢${index + 1}`),
          disabled: option.disabled === true
        };
      } else {
        // 不正な形式の場合はデフォルト値
        return {
          value: `option_${index}`,
          label: `選択肢${index + 1}`,
          disabled: false
        };
      }
    });
  }

  /**
   * ダイアログを表示
   */
  showDialog() {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);

    if (dialog && overlay) {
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
  attachEvents(closeOnOverlayClick) {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);
    const closeBtn = dialog?.querySelector('.select-dialog-close');
    const cancelBtn = dialog?.querySelector('.select-dialog-cancel');
    const optionButtons = dialog?.querySelectorAll('.select-dialog-option');

    // 閉じるボタン
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.resolve(null);
      });
    }

    // キャンセルボタン
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.resolve(null);
      });
    }

    // 選択肢ボタン
    if (optionButtons) {
      optionButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
          const value = e.currentTarget.getAttribute('data-value');
          if (value && !e.currentTarget.disabled) {
            this.resolve(value);
          }
        });
      });
    }

    // オーバーレイクリック
    if (overlay && closeOnOverlayClick) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          this.resolve(null);
        }
      });
    }

    // ESCキーで閉じる
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.resolve(null);
        document.removeEventListener('keydown', handleKeyDown);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
  }

  /**
   * Promiseを解決
   */
  resolve(value) {
    if (this.currentResolve) {
      this.currentResolve(value);
      this.currentResolve = null;
    }
    this.close();
  }

  /**
   * HTMLエスケープ
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

module.exports = SelectDialog;

