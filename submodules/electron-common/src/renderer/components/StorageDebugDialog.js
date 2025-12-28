/**
 * StorageDebugDialog（localStorageデバッグダイアログ）
 * デバッグ用にlocalStorageの中身を確認・操作できるダイアログ
 */
class StorageDebugDialog {
  constructor(options = {}) {
    this.dialogId = 'storageDebugDialog';
    this.overlayId = 'storageDebugOverlay';
    this.isOpen = false;
    // ConfirmDialogとToastのインスタンスを受け取る（オプション）
    this.confirmDialog = options.confirmDialog || null;
    this.toast = options.toast || null;
  }

  /**
   * ダイアログを開く
   */
  open() {
    if (this.isOpen) {
      return;
    }

    this.createDialog();
    this.showDialog();
    this.attachEvents();
    this.refreshData();
  }

  /**
   * ダイアログを閉じる
   */
  close() {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);

    if (dialog && overlay) {
      dialog.classList.remove('show');
      overlay.classList.remove('show');
      
      setTimeout(() => {
        if (dialog && dialog.parentNode) {
          dialog.parentNode.removeChild(dialog);
        }
        if (overlay && overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
        this.isOpen = false;
      }, 300);
    }
  }

  /**
   * ダイアログを作成
   */
  createDialog() {
    // オーバーレイ
    const overlay = document.createElement('div');
    overlay.id = this.overlayId;
    overlay.className = 'storage-debug-overlay';
    document.body.appendChild(overlay);

    // ダイアログ
    const dialog = document.createElement('div');
    dialog.id = this.dialogId;
    dialog.className = 'storage-debug-dialog';
    dialog.innerHTML = `
      <div class="storage-debug-header">
        <h2 class="storage-debug-title">
          <span class="material-icons">storage</span>
          localStorage デバッグ
        </h2>
        <button class="storage-debug-close" aria-label="閉じる">
          <span class="material-icons">close</span>
        </button>
      </div>
      <div class="storage-debug-content">
        <div class="storage-debug-toolbar">
          <button class="storage-debug-btn storage-debug-refresh" title="更新">
            <span class="material-icons">refresh</span>
            更新
          </button>
          <button class="storage-debug-btn storage-debug-copy" title="JSONをコピー">
            <span class="material-icons">content_copy</span>
            コピー
          </button>
          <button class="storage-debug-btn storage-debug-clear" title="すべてクリア">
            <span class="material-icons">delete_sweep</span>
            すべてクリア
          </button>
        </div>
        <div class="storage-debug-info">
          <div class="storage-debug-count">
            項目数: <span id="storageDebugCount">0</span>
          </div>
          <div class="storage-debug-size">
            サイズ: <span id="storageDebugSize">0 KB</span>
          </div>
        </div>
        <div class="storage-debug-table-container">
          <table class="storage-debug-table">
            <thead>
              <tr>
                <th>キー</th>
                <th>値</th>
                <th>型</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody id="storageDebugTableBody">
              <tr>
                <td colspan="4" class="storage-debug-empty">データがありません</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="storage-debug-json">
          <div class="storage-debug-json-header">
            <span class="material-icons">code</span>
            JSON形式
          </div>
          <pre class="storage-debug-json-content" id="storageDebugJson"></pre>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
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
  attachEvents() {
    const dialog = document.getElementById(this.dialogId);
    const overlay = document.getElementById(this.overlayId);
    const closeBtn = dialog?.querySelector('.storage-debug-close');
    const refreshBtn = dialog?.querySelector('.storage-debug-refresh');
    const copyBtn = dialog?.querySelector('.storage-debug-copy');
    const clearBtn = dialog?.querySelector('.storage-debug-clear');

    // 閉じるボタン
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    // オーバーレイクリック
    if (overlay) {
      overlay.addEventListener('click', () => this.close());
    }

    // 更新ボタン
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => this.refreshData());
    }

    // コピーボタン
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyToClipboard());
    }

    // クリアボタン
    if (clearBtn) {
      clearBtn.addEventListener('click', () => this.clearAll());
    }

    // ESCキーで閉じる
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
        document.removeEventListener('keydown', handleKeyDown);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
  }

  /**
   * データを更新
   */
  refreshData() {
    const allData = {};
    const keys = Object.keys(localStorage);
    
    keys.forEach(key => {
      const value = localStorage.getItem(key);
      allData[key] = value;
    });

    this.updateTable(allData);
    this.updateJson(allData);
    this.updateInfo(keys.length);
  }

  /**
   * テーブルを更新
   */
  updateTable(data) {
    const tbody = document.getElementById('storageDebugTableBody');
    if (!tbody) return;

    const keys = Object.keys(data);
    
    if (keys.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="storage-debug-empty">データがありません</td></tr>';
      return;
    }

    tbody.innerHTML = keys.map(key => {
      const value = data[key];
      const type = this.getType(value);
      const displayValue = this.formatValue(value);
      
      return `
        <tr>
          <td class="storage-debug-key">${this.escapeHtml(key)}</td>
          <td class="storage-debug-value">${displayValue}</td>
          <td class="storage-debug-type">${type}</td>
          <td class="storage-debug-actions">
            <button class="storage-debug-action-btn" data-key="${this.escapeHtml(key)}" title="この項目を削除">
              <span class="material-icons">delete</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // 削除ボタンのイベント
    tbody.querySelectorAll('.storage-debug-action-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const key = e.currentTarget.getAttribute('data-key');
        const confirmed = await this.showConfirmDialog(
          '削除確認',
          `キー "${key}" を削除してもよろしいですか？`,
          '削除',
          'キャンセル'
        );
        
        if (confirmed) {
          localStorage.removeItem(key);
          this.refreshData();
          this.showToast('success', '項目を削除しました');
        }
      });
    });
  }

  /**
   * JSONを更新
   */
  updateJson(data) {
    const jsonElement = document.getElementById('storageDebugJson');
    if (!jsonElement) return;

    try {
      const formatted = JSON.stringify(data, null, 2);
      jsonElement.textContent = formatted;
    } catch (error) {
      jsonElement.textContent = `エラー: ${error.message}`;
    }
  }

  /**
   * 情報を更新
   */
  updateInfo(count) {
    const countElement = document.getElementById('storageDebugCount');
    const sizeElement = document.getElementById('storageDebugSize');
    
    if (countElement) {
      countElement.textContent = count;
    }

    if (sizeElement) {
      let totalSize = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key);
        totalSize += (key?.length || 0) + (value?.length || 0);
      }
      const sizeKB = (totalSize / 1024).toFixed(2);
      sizeElement.textContent = `${sizeKB} KB`;
    }
  }

  /**
   * 値をフォーマット
   */
  formatValue(value) {
    if (value === null || value === undefined) {
      return '<span class="storage-debug-null">null</span>';
    }

    // JSONとしてパースを試みる
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed === 'object') {
        return `<pre class="storage-debug-json-value">${this.escapeHtml(JSON.stringify(parsed, null, 2))}</pre>`;
      }
    } catch (e) {
      // JSONでない場合はそのまま表示
    }

    // 長い値は切り詰める
    if (value.length > 100) {
      return `<span title="${this.escapeHtml(value)}">${this.escapeHtml(value.substring(0, 100))}...</span>`;
    }

    return this.escapeHtml(value);
  }

  /**
   * 型を取得
   */
  getType(value) {
    if (value === null || value === undefined) {
      return 'null';
    }

    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return 'array';
      }
      if (typeof parsed === 'object') {
        return 'object';
      }
      return typeof parsed;
    } catch (e) {
      return 'string';
    }
  }

  /**
   * クリップボードにコピー
   */
  async copyToClipboard() {
    const jsonElement = document.getElementById('storageDebugJson');
    if (!jsonElement) return;

    try {
      await navigator.clipboard.writeText(jsonElement.textContent);
      this.showToast('success', 'JSONをクリップボードにコピーしました');
    } catch (error) {
      console.error('コピーに失敗しました:', error);
      this.showToast('error', 'コピーに失敗しました');
    }
  }

  /**
   * すべてクリア
   */
  async clearAll() {
    const confirmed = await this.showConfirmDialog(
      '削除確認',
      'localStorageのすべてのデータを削除してもよろしいですか？この操作は取り消せません。',
      'すべて削除',
      'キャンセル',
      'danger'
    );

    if (!confirmed) {
      return;
    }

    localStorage.clear();
    this.refreshData();
    this.showToast('success', 'すべてのデータを削除しました');
  }

  /**
   * 確認ダイアログを表示（ConfirmDialogがあれば使用、なければwindow.confirm）
   */
  async showConfirmDialog(title, message, confirmText, cancelText, type = 'warning') {
    if (this.confirmDialog) {
      return await this.confirmDialog.show({
        title,
        message,
        confirmText,
        cancelText,
        type
      });
    }
    // フォールバック: ConfirmDialogがない場合はwindow.confirmを使用
    return window.confirm(`${title}\n\n${message}`);
  }

  /**
   * Toast通知を表示（Toastがあれば使用、なければconsole.log）
   */
  showToast(type, message) {
    if (this.toast) {
      this.toast[type](message);
    } else if (window.toast) {
      window.toast[type](message);
    } else {
      // フォールバック: Toastがない場合はconsole.log
      console.log(`[${type.toUpperCase()}] ${message}`);
    }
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

module.exports = StorageDebugDialog;

