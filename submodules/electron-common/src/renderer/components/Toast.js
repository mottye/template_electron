/**
 * Toast通知コンポーネント
 * 操作の成功/失敗通知、一時的なメッセージ表示に使用
 * Seleniumで操作可能なカスタム通知
 */
class Toast {
  constructor() {
    this.containerId = 'toastContainer';
    this.toastIdPrefix = 'toast-';
    this.toastCounter = 0;
    this.defaultDuration = 3000; // 3秒
  }

  /**
   * コンテナを初期化
   */
  init() {
    if (!document.getElementById(this.containerId)) {
      const container = document.createElement('div');
      container.id = this.containerId;
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
  }

  /**
   * 成功通知を表示
   * @param {string} message - 表示するメッセージ
   * @param {number} [duration] - 表示時間（ミリ秒）
   */
  success(message, duration = this.defaultDuration) {
    this.show(message, 'success', duration);
  }

  /**
   * エラー通知を表示
   * @param {string} message - 表示するメッセージ
   * @param {number} [duration] - 表示時間（ミリ秒）
   */
  error(message, duration = this.defaultDuration) {
    this.show(message, 'error', duration);
  }

  /**
   * 警告通知を表示
   * @param {string} message - 表示するメッセージ
   * @param {number} [duration] - 表示時間（ミリ秒）
   */
  warning(message, duration = this.defaultDuration) {
    this.show(message, 'warning', duration);
  }

  /**
   * 情報通知を表示
   * @param {string} message - 表示するメッセージ
   * @param {number} [duration] - 表示時間（ミリ秒）
   */
  info(message, duration = this.defaultDuration) {
    this.show(message, 'info', duration);
  }

  /**
   * Toast通知を表示
   * @param {string} message - 表示するメッセージ
   * @param {string} [type='info'] - 通知のタイプ（success, error, warning, info）
   * @param {number} [duration] - 表示時間（ミリ秒、0の場合は自動で閉じない）
   * @returns {string} - ToastのID（手動で閉じる場合に使用）
   */
  show(message, type = 'info', duration = this.defaultDuration) {
    this.init();

    const container = document.getElementById(this.containerId);
    if (!container) {
      console.error('Toast container not found');
      return null;
    }

    const toastId = `${this.toastIdPrefix}${this.toastCounter++}`;
    const toast = document.createElement('div');
    toast.id = toastId;
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'polite');

    // アイコンの決定
    let icon = 'info';
    if (type === 'success') {
      icon = 'check_circle';
    } else if (type === 'error') {
      icon = 'error';
    } else if (type === 'warning') {
      icon = 'warning';
    } else if (type === 'info') {
      icon = 'info';
    }

    toast.innerHTML = `
      <span class="material-icons toast-icon">${icon}</span>
      <span class="toast-message">${this.escapeHtml(message)}</span>
      <button class="toast-close" aria-label="閉じる">
        <span class="material-icons">close</span>
      </button>
    `;

    container.appendChild(toast);

    // アニメーションのために少し遅延
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);

    // 閉じるボタンのイベント
    const closeBtn = toast.querySelector('.toast-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.hide(toastId);
      });
    }

    // 自動で閉じる
    if (duration > 0) {
      setTimeout(() => {
        this.hide(toastId);
      }, duration);
    }

    return toastId;
  }

  /**
   * Toast通知を閉じる
   * @param {string} toastId - 閉じるToastのID
   */
  hide(toastId) {
    const toast = document.getElementById(toastId);
    if (!toast) return;

    toast.classList.remove('show');
    toast.classList.add('hide');

    // アニメーション後に削除
    setTimeout(() => {
      toast.remove();
    }, 300);
  }

  /**
   * すべてのToast通知を閉じる
   */
  hideAll() {
    const container = document.getElementById(this.containerId);
    if (!container) return;

    const toasts = container.querySelectorAll('.toast');
    toasts.forEach(toast => {
      const toastId = toast.id;
      this.hide(toastId);
    });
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

module.exports = Toast;

