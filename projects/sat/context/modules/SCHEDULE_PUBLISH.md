# Module: Schedule + Publish (M10) · tag `@mod-schedule-publish`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s12-module-10-schedule-publish.md](../../spec/sections/s12-module-10-schedule-publish.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> ⚠️ **Spec chi tiết chưa có.** Trang mục 12 ghi "This module is still being built. Please check back later." (Phiên bản mục: DETAILED V1.2).
> ⚠️ **Toàn bộ nội dung bên dưới chưa có spec chi tiết, cần QA xác nhận trước khi dùng làm Expected.** Phần Change Log chỉ là tóm tắt lịch sử thay đổi, có thể đã bị bản sau thay thế.

## Mục đích
- Thuộc nhóm "Get them out": Module 8 → Module 9 → **Module 10 (Schedule + Publish)**. — `Spec V2.35 §1 The main path`
- "Schedule, check against platform rules, publish, then confirm it went live (Module 10)." — `Spec V2.35 §18 The steps`
- Liên quan M9: Approve chuyển bài sang Ready, việc đăng thuộc Module 10. — `Spec V2.35 §11 BR-04`
- Trang Status: Module 10 · Schedule + Publish = V1.1 · detailed. — `Spec V2.35 Status`

## Phạm vi test (desktop)
- `screens.md` chưa có màn hình nào cho Module 10.

## Tóm tắt Change Log liên quan M10 (desktop) — chưa có spec chi tiết, cần QA xác nhận

| Bản | Nội dung (tóm tắt) | Nguồn |
|---|---|---|
| V2.30 (M10 V1.4) | Làm mọi channel kết nối được: Instagram đăng (ảnh 4:5, video dạng Reel) bằng đăng nhập Facebook. YouTube (đăng nhập Google) và TikTok đăng nhập riêng, đăng video theo package (YouTube Short; TikTok để private cho tới khi TikTok audit xong). Google Business chờ Google cấp quyền API. Nút Connect của mỗi channel có "Sign in here" hoặc "Copy link for the owner" (1 link / salon, 7 ngày). | `Spec V2.35 Change Log V2.30` |
| V2.29 (M10 V1.3) | Mỗi channel theo quy tắc riêng (1 caption, mỗi channel có bản riêng: IG / TikTok / YouTube giữ 5 hashtag đầu, link không mở được → "link in bio" / YouTube "link on our channel"; Facebook, Google giữ nguyên). QC thêm Channel rules check. Preview video giống từng app. (Mục Change Log ghi chung cho M7 V1.4 · M9 V2.8 · M10 V1.3, không tách phần riêng của M10.) | `Spec V2.35 Change Log V2.29` |
| V2.22 (M10 V1.2) | Bài lỡ giờ (theo bản đã làm): bài thường dời sang ngày trống kế tiếp (tới hết tháng sau, tính vào tháng của nó); bài có ngày cố định → AE item 27 "Missed its day", AE có thể dời hoặc xóa; chuông báo AE khi code đã dời bài. | `Spec V2.35 Change Log V2.22` |
| V2.20 (M10 V1.1) | Hiện có 1 worker có heartbeat; thanh đỏ "worker stopped" sau 5 phút. Worker thứ 2 và cảnh báo on-call để sau ("still to build"). | `Spec V2.35 Change Log V2.20` |
| V2.16 (M10 V1.0) | 1 job / bài × channel, mỗi channel có trạng thái riêng; trạng thái tổng suy ra (vd. "Posted 3 of 4"). Cổng đăng tại mốc khóa 1h (chưa duyệt / chưa thanh toán / tạm dừng / tắt consent → Held, không phải Failed) + preflight kỹ thuật tại T−60 và T−30 có tự sửa an toàn. Cửa sổ trễ 2h cho bài thường, sau đó slot trống kế tiếp. Promo có ngày không bao giờ đăng trễ; notice thử lại tới hết ngày của nó. Google special hours lấy từ notice Closed / Hours change đã duyệt. Thao tác: Stop · Publish now · Retry · Take down · Edit after posting. Verify tại +1h / +24h, đối soát hằng ngày. Work queue item 32–36 (Module 8). | `Spec V2.35 Change Log V2.16` |

**Ngoài phạm vi (Customer · Social App):** Change Log V2.16 — khách chỉ thấy Delayed sau 1h; push "Posted" = 1 bản tổng hợp hằng ngày, promo / notice push khi đã đăng.

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Spec chi tiết chưa có** — mọi dòng ở trên chỉ từ Change Log; cần spec M10 hoặc task Linear trước khi viết Expected. — `Spec V2.35 §12`
2. **Phiên bản lệch:** "Phiên bản mục" = DETAILED V1.2; Change Log mới nhất ghi M10 V1.4 (V2.30); trang Status ghi Module 10 = V1.1. — `§12 header`; `Spec V2.35 Status`; `Change Log V2.30`
3. **Bài thường lỡ giờ:** V2.16 "cửa sổ trễ 2h rồi sang slot trống kế tiếp" vs V2.22 "dời sang ngày trống kế tiếp (tới hết tháng sau)" — áp dụng thế nào? — `Change Log V2.16`, `V2.22`
4. **Google:** V2.30 ghi Google Business chờ quyền API, nhưng V2.16 có "Google special hours" từ notice đã duyệt — hiện có test được trên DEV không? — `Change Log V2.16`, `V2.30`
5. **Instagram / YouTube / TikTok:** V2.28 ghi đăng lên các channel này "để sau, not built yet", V2.30 ghi đã làm. — `Change Log V2.28`, `V2.30`
6. **Worker:** chỉ 1 worker + thanh "worker stopped" (V2.20); "2 workers + on-call" spec đi trước app — không dùng làm Expected cho tới khi xác nhận. — `Change Log V2.20`

## Task đã test (Done)

| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
