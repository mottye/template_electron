/**
 * LoadingIndicator（ローディング表示コンポーネント）
 * 長時間処理中の表示に使用
 */
class LoadingIndicator {
  constructor() {
    this.indicatorId = 'loadingIndicator';
    this.overlayId = 'loadingOverlay';
    this.isVisible = false;
  }

  /**
   * ローディング表示を表示
   * @param {string} [message='読み込み中...'] - 表示するメッセージ
   */
  show(message = '読み込み中...') {
    if (this.isVisible) {
      this.updateMessage(message);
      return;
    }

    this.createIndicator(message);
    this.showIndicator();
    this.isVisible = true;
  }

  /**
   * ローディング表示を非表示
   */
  hide() {
    if (!this.isVisible) {
      return;
    }

    const indicator = document.getElementById(this.indicatorId);
    const overlay = document.getElementById(this.overlayId);

    if (indicator) {
      indicator.classList.remove('show');
    }
    if (overlay) {
      overlay.classList.remove('show');
    }

    // アニメーション後に要素を削除
    setTimeout(() => {
      if (indicator) indicator.remove();
      if (overlay) overlay.remove();
      this.isVisible = false;
    }, 200);
  }

  /**
   * メッセージを更新（既に表示されている場合）
   * @param {string} message - 新しいメッセージ
   */
  updateMessage(message) {
    const messageElement = document.querySelector(`#${this.indicatorId} .loading-indicator-message`);
    if (messageElement) {
      messageElement.textContent = message;
    }
  }

  /**
   * ローディング表示を作成
   */
  createIndicator(message) {
    // 既に存在する場合は削除
    const existingIndicator = document.getElementById(this.indicatorId);
    const existingOverlay = document.getElementById(this.overlayId);
    if (existingIndicator) existingIndicator.remove();
    if (existingOverlay) existingOverlay.remove();

    // オーバーレイ
    const overlay = document.createElement('div');
    overlay.id = this.overlayId;
    overlay.className = 'loading-overlay';
    document.body.appendChild(overlay);

    // ローディング表示
    const indicator = document.createElement('div');
    indicator.id = this.indicatorId;
    indicator.className = 'loading-indicator';
    indicator.innerHTML = `
      <div class="loading-indicator-spinner">
        <div class="spinner-circle"></div>
      </div>
      <div class="loading-indicator-message">${this.escapeHtml(message)}</div>
    `;
    document.body.appendChild(indicator);
  }

  /**
   * ローディング表示を表示
   */
  showIndicator() {
    const indicator = document.getElementById(this.indicatorId);
    const overlay = document.getElementById(this.overlayId);

    if (indicator && overlay) {
      setTimeout(() => {
        indicator.classList.add('show');
        overlay.classList.add('show');
      }, 10);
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

module.exports = LoadingIndicator;

