// Ngưỡng an toàn khi cập nhật spec (C8, CLAUDE.md 5.4) — hàm thuần, dùng bởi scripts/fetch-spec.mjs và bộ kiểm thử.
// Đọc thiếu một phần (trang lỗi giữa chừng, timeout) trông như "mục bị xóa" → không được ghi đè / xóa file spec.

/**
 * @param {object} prevManifest  manifest.json lần trước ({ files: { "<rel>": {...} } }) hoặc {}
 * @param {string[]} newFiles    đường dẫn tương đối các file vừa đọc được
 * @param {{ acceptRemoval?: boolean }} opt   QA đã xác nhận spec thật sự bỏ mục → cho phép
 * @returns {{ ok: boolean, prevSections: number, readSections: number, removedSections: string[], limit: number }}
 */
export function removalGuard(prevManifest, newFiles, { acceptRemoval = false } = {}) {
  const isSection = (r) => r.startsWith('sections/');
  const prev = Object.keys(prevManifest?.files ?? {}).filter(isSection);
  const now = new Set(newFiles.filter(isSection));
  const removedSections = prev.filter((r) => !now.has(r));
  const limit = Math.max(2, Math.floor(prev.length * 0.1));
  const ok = acceptRemoval || !prev.length || removedSections.length <= limit;
  return { ok, prevSections: prev.length, readSections: now.size, removedSections, limit };
}
