/**
 * アプリ専用のヘルパー関数
 * アプリ固有のユーティリティ関数をここに実装
 */

/**
 * 例: 日付をフォーマットする関数
 */
function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('ja-JP');
}

/**
 * 例: 数値を3桁区切りでフォーマット
 */
function formatNumber(num) {
  return num.toLocaleString('ja-JP');
}

module.exports = {
  formatDate,
  formatNumber
};

