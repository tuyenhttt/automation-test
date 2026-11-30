# Phân quyền

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## Vai trò

| ID | Vai trò | Nền tảng | Đường làm việc chính | Nguồn |
|---|---|---|---|---|
| PM-01 | **AE** (Account Executive / Support) | Desktop | Salon Overview → Requests → Needs My Approval → Status / History. AE không cần biết bài được làm thế nào. | Spec V2.35 §17 |
| PM-02 | **Social** (Social Team) | Desktop | Work Queue → Create → QC → Exceptions → Salon Detail. | Spec V2.35 §17 |
| PM-03 | **Designer** | Desktop | Là thành viên Social có cờ designer; nhận item Design job. | Spec V2.35 §10 Roles |
| PM-04 | **Manager** | Desktop | Dashboard → Problems → Team / System Performance → bấm vào xem chi tiết. Không có queue riêng; mở được queue bất kỳ, giao lại việc, đặt AE dự phòng. | Spec V2.35 §17, §10 Roles |
| PM-05 | **Admin** | Desktop | Thêm tài khoản team, reset mật khẩu; cùng Manager đặt người phụ trách salon. | Spec V2.35 §10 Roles |
| PM-06 | Customer (chủ salon) | Mobile app | **Ngoài phạm vi test.** Không bao giờ thấy Work queue, loại item hay chữ "AE" — chỉ nhãn đơn giản; tin nhắn gửi khách luôn đứng tên "Support". | Spec V2.35 §10 Roles, EC-20 |

## Menu bên trái (sidebar) theo vai trò

| ID | Vai trò | Sidebar | Nguồn |
|---|---|---|---|
| PM-07 | AE | Work queue · Salons · Requests | Spec V2.35 §17 |
| PM-08 | Social | Work queue · Salons · Posts · Assets | Spec V2.35 §17 |
| PM-09 | Manager · Admin | Dashboard · Salons · Requests · Posts · Assets · Reports · Settings | Spec V2.35 §17 |

| ID | Quy tắc sidebar | Nguồn |
|---|---|---|
| PM-10 | Nhóm TO DO đứng đầu: Work queue (AE, Social), Dashboard (Manager). | Spec V2.35 §17 |
| PM-11 | Chỉ mục TO DO có số đếm; một số đếm không bao giờ hiện 2 lần. | Spec V2.35 §17; §10 BR-06 |
| PM-12 | Nhóm LOOK UP đứng sau; Manager và Admin thấy tất cả. | Spec V2.35 §17 |
| PM-13 | Item công việc mở thẳng màn hình chi tiết (vd. ảnh bị gắn cờ → A2, request thiếu thông tin → R3, thay ảnh → A9). | Spec V2.35 §17 |

## Quyền theo salon (Work Queue)

| ID | Quy tắc | Nguồn |
|---|---|---|
| PM-14 | AE chỉ **thay đổi** (ghi chú, upload, đăng nhập kênh, người giữ item) ở salon mình phụ trách hoặc làm dự phòng. Social, Designer, Manager, Admin thao tác được ở mọi salon. | Spec V2.35 §10 BR-28 |
| PM-15 | Ai cũng **tra cứu** được mọi salon; không có quyền → nút thao tác bị làm mờ (greyed out). | Spec V2.35 §10 BR-29 |
| PM-16 | Chỉ Admin: Add member (tên, vai trò, cờ designer, username, email); mật khẩu tạm hiện 1 lần để copy. | Spec V2.35 §10 BR-30 |
| PM-17 | Thành viên mới ở trạng thái Invited, phải tự đặt mật khẩu (≥ 8 ký tự) ở lần đăng nhập đầu trước khi vào được desk. | Spec V2.35 §10 BR-31 |
| PM-18 | Reset password → đăng xuất mọi nơi và được mời lại. Đăng nhập bằng email hoặc username. | Spec V2.35 §10 BR-32 |
| PM-19 | Manager hoặc Admin đặt người phụ trách salon: 1 AE, 1 AE dự phòng (tùy chọn), nhiều Social; lấy salon của AE khác → hỏi xác nhận trước. | Spec V2.35 §10 BR-26 |

## Tài khoản test theo vai trò
Xem [TEST_DATA.md](TEST_DATA.md) mục 2 — hiện **chưa có** tài khoản DEV theo từng vai trò `[CẦN XÁC NHẬN]`.

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. Tài khoản DEV cho từng vai trò (AE, Social, Designer, Manager, Admin) — cần để test phân quyền.
2. Manager có Work queue không? §10 Roles ghi "No own queue", nhưng màn hình ST (Settings) thuộc nhóm "MANAGER · DESKTOP" và BR-15 nói queue mở ở All cho Manager/Admin.

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
