/**
 * Logger（ログユーティリティ）
 * 統一されたログ出力を提供
 */
class Logger {
  constructor(options = {}) {
    this.prefix = options.prefix || '';
    this.enableDebug = options.enableDebug !== false; // デフォルトで有効
    this.enableInfo = options.enableInfo !== false; // デフォルトで有効
    this.enableWarn = options.enableWarn !== false; // デフォルトで有効
    this.enableError = options.enableError !== false; // デフォルトで有効
    
    // 開発モードの判定（NODE_ENVがdevelopmentの場合はデバッグログも有効）
    this.isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
  }

  /**
   * ログレベルを設定
   * @param {Object} levels - ログレベルの有効/無効
   */
  setLevels(levels) {
    if (levels.debug !== undefined) this.enableDebug = levels.debug;
    if (levels.info !== undefined) this.enableInfo = levels.info;
    if (levels.warn !== undefined) this.enableWarn = levels.warn;
    if (levels.error !== undefined) this.enableError = levels.error;
  }

  /**
   * プレフィックスを設定
   * @param {string} prefix - ログに付けるプレフィックス
   */
  setPrefix(prefix) {
    this.prefix = prefix;
  }

  /**
   * ログメッセージをフォーマット
   * @param {string} level - ログレベル
   * @param {string} message - メッセージ
   * @param {*} [data] - 追加データ
   * @returns {string} - フォーマットされたメッセージ
   */
  formatMessage(level, message, data) {
    const timestamp = new Date().toISOString();
    const prefix = this.prefix ? `[${this.prefix}]` : '';
    const levelUpper = level.toUpperCase().padEnd(5);
    
    if (data !== undefined) {
      return `${timestamp} ${prefix} [${levelUpper}] ${message}`;
    }
    return `${timestamp} ${prefix} [${levelUpper}] ${message}`;
  }

  /**
   * デバッグログを出力
   * @param {string} message - メッセージ
   * @param {*} [data] - 追加データ
   */
  debug(message, data) {
    if (!this.enableDebug || !this.isDev) {
      return;
    }
    
    const formatted = this.formatMessage('debug', message, data);
    if (data !== undefined) {
      console.debug(formatted, data);
    } else {
      console.debug(formatted);
    }
  }

  /**
   * 情報ログを出力
   * @param {string} message - メッセージ
   * @param {*} [data] - 追加データ
   */
  info(message, data) {
    if (!this.enableInfo) {
      return;
    }
    
    const formatted = this.formatMessage('info', message, data);
    if (data !== undefined) {
      console.info(formatted, data);
    } else {
      console.info(formatted);
    }
  }

  /**
   * 警告ログを出力
   * @param {string} message - メッセージ
   * @param {*} [data] - 追加データ
   */
  warn(message, data) {
    if (!this.enableWarn) {
      return;
    }
    
    const formatted = this.formatMessage('warn', message, data);
    if (data !== undefined) {
      console.warn(formatted, data);
    } else {
      console.warn(formatted);
    }
  }

  /**
   * エラーログを出力
   * @param {string} message - メッセージ
   * @param {Error|*} [error] - エラーオブジェクトまたは追加データ
   */
  error(message, error) {
    if (!this.enableError) {
      return;
    }
    
    const formatted = this.formatMessage('error', message, error);
    if (error instanceof Error) {
      console.error(formatted, error);
      if (error.stack) {
        console.error('Stack:', error.stack);
      }
    } else if (error !== undefined) {
      console.error(formatted, error);
    } else {
      console.error(formatted);
    }
  }

  /**
   * グループログを開始
   * @param {string} label - グループラベル
   */
  group(label) {
    console.group(label);
  }

  /**
   * グループログを終了
   */
  groupEnd() {
    console.groupEnd();
  }

  /**
   * テーブル形式でログを出力
   * @param {*} data - テーブルデータ
   */
  table(data) {
    if (this.isDev) {
      console.table(data);
    }
  }

  /**
   * 時間計測を開始
   * @param {string} label - 計測ラベル
   */
  time(label) {
    console.time(label);
  }

  /**
   * 時間計測を終了
   * @param {string} label - 計測ラベル
   */
  timeEnd(label) {
    console.timeEnd(label);
  }
}

// シングルトンインスタンスをエクスポート
const logger = new Logger();

module.exports = logger;
// クラスもエクスポート（複数インスタンスが必要な場合）
module.exports.Logger = Logger;

