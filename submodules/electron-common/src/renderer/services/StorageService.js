/**
 * StorageService（localStorageラッパー）
 * 型安全な設定の保存/読み込み、デフォルト値の設定を提供
 * JSONの自動シリアライズ/デシリアライズに対応
 */
class StorageService {
  constructor() {
    this.prefix = ''; // 必要に応じてプレフィックスを設定可能
  }

  /**
   * プレフィックスを設定
   * @param {string} prefix - キーに付けるプレフィックス
   */
  setPrefix(prefix) {
    this.prefix = prefix ? `${prefix}_` : '';
  }

  /**
   * プレフィックス付きキーを取得
   * @param {string} key - 元のキー
   * @returns {string} - プレフィックス付きキー
   */
  _getKey(key) {
    return `${this.prefix}${key}`;
  }

  /**
   * 値を保存
   * @param {string} key - キー
   * @param {*} value - 保存する値（オブジェクト、配列、文字列、数値、真偽値）
   * @returns {boolean} - 保存に成功したかどうか
   */
  set(key, value) {
    try {
      const prefixedKey = this._getKey(key);
      let serializedValue;

      // 値の型に応じてシリアライズ
      if (value === null || value === undefined) {
        // null/undefinedの場合は文字列として保存
        serializedValue = String(value);
      } else if (typeof value === 'object' || Array.isArray(value)) {
        // オブジェクトや配列はJSON文字列化
        serializedValue = JSON.stringify(value);
      } else if (typeof value === 'boolean') {
        // 真偽値は文字列として保存（'true'/'false'）
        serializedValue = String(value);
      } else {
        // 文字列、数値はそのまま文字列化
        serializedValue = String(value);
      }

      localStorage.setItem(prefixedKey, serializedValue);
      return true;
    } catch (error) {
      console.error(`StorageService.set error for key "${key}":`, error);
      return false;
    }
  }

  /**
   * 値を取得
   * @param {string} key - キー
   * @param {*} [defaultValue] - デフォルト値（キーが存在しない場合）
   * @returns {*} - 取得した値、またはデフォルト値
   */
  get(key, defaultValue = null) {
    try {
      const prefixedKey = this._getKey(key);
      const value = localStorage.getItem(prefixedKey);

      // キーが存在しない場合はデフォルト値を返す
      if (value === null) {
        return defaultValue;
      }

      // デフォルト値の型を参考にデシリアライズ
      if (defaultValue !== null && defaultValue !== undefined) {
        return this._deserialize(value, typeof defaultValue);
      }

      // デフォルト値がない場合は、可能な限り型を推測
      return this._deserialize(value);
    } catch (error) {
      console.error(`StorageService.get error for key "${key}":`, error);
      return defaultValue;
    }
  }

  /**
   * 値をデシリアライズ
   * @param {string} value - シリアライズされた値
   * @param {string} [expectedType] - 期待される型
   * @returns {*} - デシリアライズされた値
   */
  _deserialize(value, expectedType = null) {
    // 'null'文字列の場合はnullを返す
    if (value === 'null') {
      return null;
    }

    // 'undefined'文字列の場合はundefinedを返す
    if (value === 'undefined') {
      return undefined;
    }

    // 真偽値の処理
    if (value === 'true') {
      return true;
    }
    if (value === 'false') {
      return false;
    }

    // 数値の処理
    if (expectedType === 'number' || (!expectedType && /^-?\d+(\.\d+)?$/.test(value))) {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        return num;
      }
    }

    // 真偽値の処理（期待される型がbooleanの場合）
    if (expectedType === 'boolean') {
      return value === 'true';
    }

    // JSONオブジェクト/配列の処理
    if (value.startsWith('{') || value.startsWith('[')) {
      try {
        return JSON.parse(value);
      } catch (e) {
        // JSONパースに失敗した場合は文字列として返す
        return value;
      }
    }

    // それ以外は文字列として返す
    return value;
  }

  /**
   * キーが存在するかチェック
   * @param {string} key - キー
   * @returns {boolean} - キーが存在するかどうか
   */
  has(key) {
    try {
      const prefixedKey = this._getKey(key);
      return localStorage.getItem(prefixedKey) !== null;
    } catch (error) {
      console.error(`StorageService.has error for key "${key}":`, error);
      return false;
    }
  }

  /**
   * 値を削除
   * @param {string} key - キー
   * @returns {boolean} - 削除に成功したかどうか
   */
  remove(key) {
    try {
      const prefixedKey = this._getKey(key);
      localStorage.removeItem(prefixedKey);
      return true;
    } catch (error) {
      console.error(`StorageService.remove error for key "${key}":`, error);
      return false;
    }
  }

  /**
   * すべての値をクリア
   * @param {boolean} [clearAll=false] - trueの場合、プレフィックスに関係なくすべてクリア
   * @returns {boolean} - クリアに成功したかどうか
   */
  clear(clearAll = false) {
    try {
      if (clearAll) {
        localStorage.clear();
        return true;
      }

      // プレフィックス付きのキーのみクリア
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
      return true;
    } catch (error) {
      console.error('StorageService.clear error:', error);
      return false;
    }
  }

  /**
   * すべてのキーと値を取得
   * @param {boolean} [includePrefix=true] - プレフィックスを含めるかどうか
   * @returns {Object} - すべてのキーと値のオブジェクト
   */
  getAll(includePrefix = true) {
    try {
      const result = {};
      const keys = Object.keys(localStorage);

      keys.forEach(key => {
        // プレフィックスが設定されている場合、プレフィックス付きのキーのみ取得
        if (this.prefix && !key.startsWith(this.prefix)) {
          return;
        }

        const value = localStorage.getItem(key);
        const displayKey = includePrefix ? key : key.replace(this.prefix, '');
        
        // デシリアライズを試みる
        try {
          result[displayKey] = this._deserialize(value);
        } catch (e) {
          result[displayKey] = value;
        }
      });

      return result;
    } catch (error) {
      console.error('StorageService.getAll error:', error);
      return {};
    }
  }

  /**
   * キーの一覧を取得
   * @param {boolean} [includePrefix=true] - プレフィックスを含めるかどうか
   * @returns {string[]} - キーの配列
   */
  keys(includePrefix = true) {
    try {
      const allKeys = Object.keys(localStorage);
      
      if (!this.prefix) {
        return includePrefix ? allKeys : allKeys;
      }

      return allKeys
        .filter(key => key.startsWith(this.prefix))
        .map(key => includePrefix ? key : key.replace(this.prefix, ''));
    } catch (error) {
      console.error('StorageService.keys error:', error);
      return [];
    }
  }
}

// シングルトンインスタンスをエクスポート
const storageService = new StorageService();

module.exports = storageService;
// クラスもエクスポート（複数インスタンスが必要な場合）
module.exports.StorageService = StorageService;

