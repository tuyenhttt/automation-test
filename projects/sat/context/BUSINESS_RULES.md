# Business Rules — quy tắc nghiệp vụ chung

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## Thời gian

| ID | Quy tắc | Module | Nguồn |
|---|---|---|---|
| BR-001 | Giờ làm việc / ngày làm việc: **Thứ 2 – Thứ 6, 9:00–18:00 giờ CT** (Central Time). SLA chỉ chạy trong giờ làm việc. | Work Queue (và mọi SLA) | Spec V2.35 §10 BR-38 |
| BR-002 | "Today" / "Done today" tính theo giờ CT (từ 0:00 CT). | Work Queue | Spec V2.35 §10 Data and states |
| BR-003 | Giờ đăng bài hiển thị theo giờ salon trước. | Work Queue | Spec V2.35 §10 BR-16 |

## Gói dịch vụ (Package Baseline)

| ID | Gói | Giá · kênh | Bao gồm | Nguồn |
|---|---|---|---|---|
| BR-010 | Starter | $49/tháng · Google Business Profile, Facebook, Instagram, Website | 8 bài ảnh/tháng × 4 kênh = 32 lượt đăng; không làm video (đăng được video khách đã dựng) | Spec V2.35 §19 |
| BR-011 | Growth | $199/tháng · cùng 4 kênh | 12 bài ảnh × 4 kênh = 48 + 4 video trên FB & IG = 8 → **56 lượt đăng**; tối đa 20 ảnh AI chỉnh; trong 12 bài có ≥ 1 review và ≥ 1 Nail Inspiration / Creative | Spec V2.35 §19 |
| BR-012 | Ultra | $399/tháng · 4 kênh + YouTube Shorts, TikTok (video) | 48 lượt đăng ảnh + 8 video × 4 kênh = 32 → **80 lượt đăng**; tối đa 30 ảnh chỉnh; custom logo do designer (đã gồm) | Spec V2.35 §19 |

| ID | Phí / quy tắc | Nguồn |
|---|---|---|
| BR-013 | Setup $499 · Rush (dưới 48h) $15 khi áp dụng · Extra video $30 thường / $50 đặc biệt · Custom logo cho Starter/Growth $150. | Spec V2.35 §19 |
| BR-014 | Phí thêm trả bằng Credit trả trước (gói $50 / $100 / $150) hoặc thanh toán thẻ 1 lần (chi tiết Module 3). | Spec V2.35 §19 |
| BR-015 | Tối đa **1 bài / ngày / kênh**, tùy số ảnh khách có. | Spec V2.35 §19 |
| BR-016 | Kỳ hạn trả tiền ngắn nhất 3 tháng; trả trước 12 tháng → miễn phí setup + tặng tháng. | Spec V2.35 §19 |

## Dữ liệu & trạng thái

| ID | Quy tắc | Nguồn |
|---|---|---|
| BR-020 | ID chính: Salon ID, Request ID, CRM Ticket ID, Asset ID, Content / Post ID, Platform Destination ID (mỗi kênh của một bài một ID). | Spec V2.35 §22 |
| BR-021 | **Phân biệt rõ:** Scheduled ≠ Published · trạng thái chung của bài ≠ trạng thái trên từng kênh · câu trả lời của khách ≠ thông tin lâu dài trong profile · quy tắc gói ≠ sở thích khách · request 1 lần ≠ sở thích lâu dài · gợi ý AI ≠ thông tin đã xác nhận · AI QC ≠ duyệt cuối bởi người · khách upload ≠ được phép đăng (phải có consent trước). | Spec V2.35 §22 |
| BR-022 | Thao tác quan trọng lưu: ai làm, lúc nào, trạng thái & lịch sử, consent và phiên bản consent (khi liên quan). | Spec V2.35 §22; §10 BR-37 |
| BR-023 | Ảnh mỗi salon được tách riêng; ảnh chưa có consent bị chặn. | Spec V2.35 §2 |

## Đồng bộ CRM

| ID | Quy tắc | Nguồn |
|---|---|---|
| BR-030 | Ticket CRM chuyển thành request Aisocial cùng số (vd. ticket #5821 → request #5821). | Spec V2.35 §16 |
| BR-031 | Chỉ gửi về CRM các mốc: Request Created, Work Started, Waiting AE, Waiting Customer, Approved, Scheduled, Published, Failed, Resolved — kèm salon ID, request ID, CRM ticket ID, trạng thái, thời gian, người làm, tóm tắt ngắn. Không gửi từng thao tác. | Spec V2.35 §16 |
| BR-032 | Item Work queue nằm ở Aisocial; CRM chỉ nhận sự kiện của module nguồn (M3, M4), không đồng bộ từng item. | Spec V2.35 §10 BR-49 |
| BR-033 | Chỉ thông báo khi cần hành động (không spam); thông báo có link thẳng tới đúng item. | Spec V2.35 §16 |

## Ghi chú cho test
- Đồng bộ CRM, gói/giá thường không kiểm tra trực tiếp trên giao diện desktop được hết — khi viết case, ghi rõ quan sát ở màn hình nào (vd. R2 Plan & usage, R1 Package config) hoặc `[CẦN XÁC NHẬN]` cách kiểm tra.

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. "Extra image edit: $30 / 30 (unit to confirm)" — chính spec ghi đơn vị chưa chốt (§19).
2. Giờ CT áp dụng cho mọi salon (kể cả salon ở múi giờ khác) hay chỉ cho SLA nội bộ? Spec ghi CT cho SLA và "Today"; giờ đăng bài theo giờ salon.

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
