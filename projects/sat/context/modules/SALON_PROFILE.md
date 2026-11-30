# Module: Salon Profile · tag `@mod-salon-profile`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s04-module-2-salon-profile.md](../../spec/sections/s04-module-2-salon-profile.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.

## Mục đích
Mọi thông tin về một salon ở một chỗ — cả team xem ở đây thay vì hỏi nhau. Mọi thay đổi đều được lưu nên luôn xem lại được phiên bản cũ (`Spec V2.35 §4 Goal`).

## Phạm vi test (desktop)
| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| P7 | Salons · look up — tìm salon và mở profile | AE · Social (spec); sidebar Salons có ở AE, Social, Manager · Admin | `Spec V2.35 §4 Screens`, `§17 Sidebar per role`, `spec/screens.md` mục 2 |
| P6 | Salon profile · internal: header, tab Profile / History / Notes / Requests, Needs action | AE · Social · Manager | `Spec V2.35 §4 Screens` |
| P5 | History (nằm trong P6): bảng mọi phiên bản | AE · Social · Manager | `Spec V2.35 §4 Screens` |

**Ngoài phạm vi (Customer · Social App):** P1, P2, P3, P4 — và các quy tắc chỉ thuộc app: BR-14, EC-01, EC-02, EC-04, EC-06, EC-14, AC-01, AC-12.

## Vai trò & quyền (desktop)
| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| AE · Support | Duyệt thay đổi business facts **sau cuộc gọi**; sửa Services và Account links; revert thay đổi sai; viết internal notes | Sửa locked system fields (chỉ đổi trong CRM); bật/tắt "Use my photos in new posts" (chỉ khách) | `Spec V2.35 §4 Roles`, `§4 Data and states`, `§4 BR-02`, `§4 BR-08`, `§4 BR-16` |
| Social | Đề xuất (propose) Style và Don't post; chuẩn bị Brand; cập nhật trạng thái Channels sau setup call; sửa Account links; viết internal notes | Ghi đè giá trị khách đã xác nhận (đề xuất của Social ở trạng thái pending); sửa locked fields; bật/tắt consent ảnh | `Spec V2.35 §4 Roles`, `§4 Data and states`, `§4 BR-05`, `§4 BR-16` |
| Manager | Xem mọi thứ, có thể override | — | `Spec V2.35 §4 Roles` |
| Admin | Spec Module 2 không nêu riêng (s17: Manager · Admin có mục Salons trên sidebar) | — | `Spec V2.35 §17 Sidebar per role` |
| AI (hệ thống) | Chỉ đề xuất | Không bao giờ ghi vào profile; không tạo style mới sau onboarding | `Spec V2.35 §4 BR-04`, `§4 BR-13` |

## Dữ liệu & trạng thái
**Nhóm trường**

| Nhóm | Nguồn · ai sửa · quy tắc | Nguồn spec |
|---|---|---|
| Business facts | Name, address, phone. Từ CRM. Khách xin đổi; AE/Support duyệt sau cuộc gọi | `Spec V2.35 §4 Data and states` |
| Account links | Website, Instagram handle. Từ khách. Khách, AE và Social sửa được. Dùng cho setup và SEO | `Spec V2.35 §4 Data and states` |
| Locked system | Package, start date, add-ons, booking URL. Từ CRM hoặc GoBooking. Chỉ xem; chỉ đổi trong CRM | `Spec V2.35 §4 Data and states` |
| Services | Categories, nail services, "Other" tự nhập, main service. Từ GoBooking, khách xác nhận. Khách và AE sửa | `Spec V2.35 §4 Data and states` |
| Target | Age. Khách sửa | `Spec V2.35 §4 Data and states` |
| Capability | Lengths, complexity, techniques. Khách sửa; AI hoặc Social có thể gợi ý, khách xác nhận | `Spec V2.35 §4 Data and states` |
| Style | Style words, style board (3–12 looks), status. Khách sửa, Social đề xuất. AI không làm lại | `Spec V2.35 §4 Data and states` |
| Don't post | Từ dislikes ở 04 và từ request. AE hoặc Social đề xuất. Hỏi "Remember this?" trước khi lưu | `Spec V2.35 §4 Data and states` |
| Media & consent | "Use my photos in new posts", terms version, time, user. **Chỉ khách** | `Spec V2.35 §4 Data and states` |
| Brand | Logo, colors, cover, frame, QR. Social làm; khách duyệt | `Spec V2.35 §4 Data and states` |
| Channels | Trạng thái từng kênh. Từ hệ thống, Social Setup cập nhật sau cuộc gọi | `Spec V2.35 §4 Data and states` |
| Internal notes | Chỉ AE và Social. Không bao giờ hiện cho khách | `Spec V2.35 §4 Data and states` |
| Status | Setup status, style status. Hệ thống đặt | `Spec V2.35 §4 Data and states` |

| Nhãn trên board | Ý nghĩa | Nguồn |
|---|---|---|
| REF | Ảnh tham khảo (vd. screenshot trên mạng). Không bao giờ được đăng | `Spec V2.35 §4 Data and states` |
| YOURS | Ảnh của salon. Được đăng nếu có consent | `Spec V2.35 §4 Data and states` |

| Style status | Ý nghĩa | Nguồn |
|---|---|---|
| auto | Tạo từ đủ thông tin onboarding | `Spec V2.35 §4 Data and states` |
| default | Chưa đủ thông tin, cần follow-up | `Spec V2.35 §4 Data and states` |
| confirmed | Khách đã xác nhận | `Spec V2.35 §4 Data and states` |

- **Mỗi phiên bản lưu:** Date, Field, Before → after, By (owner, staff name, AE, Social), Source, Version number (`Spec V2.35 §4 Data and states` — xem điểm cần xác nhận số 4).
- Giữ tách riêng: business facts ≠ package rules ≠ sở thích của khách ≠ yêu cầu một lần (`Spec V2.35 §4 Data and states`).
- Module khác đọc profile sạch, không đọc câu trả lời thô (`Spec V2.35 §4 Data and states`).
- Giới hạn style board: 3 – 12 looks (`Spec V2.35 §4 BR-11`).

## Quy tắc nghiệp vụ (desktop)
| ID | Quy tắc | Nguồn |
|---|---|---|
| SP-BR-01 | Business facts chỉ đổi qua change request được xác nhận bằng cuộc gọi | `Spec V2.35 §4 BR-01` |
| SP-BR-02 | Locked system fields chỉ xem trong app; chỉ đổi trong CRM | `Spec V2.35 §4 BR-02` |
| SP-BR-03 | Internal notes không bao giờ hiện cho khách | `Spec V2.35 §4 BR-03` |
| SP-BR-04 | AI không bao giờ ghi vào profile; AI đề xuất, khách hoặc nhân viên được phép xác nhận | `Spec V2.35 §4 BR-04` |
| SP-BR-05 | Social và khách cùng sửa một trường → giá trị khách đã xác nhận thắng; đề xuất của Social giữ pending | `Spec V2.35 §4 BR-05` |
| SP-BR-06 | Mọi thay đổi tạo một phiên bản profile mới: ai, khi nào, nguồn, before → after | `Spec V2.35 §4 BR-06` |
| SP-BR-07 | Change log là nội bộ; khách chỉ thấy các mục pending | `Spec V2.35 §4 BR-07` |
| SP-BR-08 | Support có thể revert một thay đổi | `Spec V2.35 §4 BR-08` |
| SP-BR-09 | Request mặc định là một lần (one-time) | `Spec V2.35 §4 BR-09` |
| SP-BR-10 | Request chỉ đổi profile khi khách xác nhận "Remember this?" (YES, ALWAYS AVOID) — thao tác ở P3 trên app; kết quả xem ở P6 / History | `Spec V2.35 §4 BR-10` |
| SP-BR-11 | Style board có 3 đến 12 looks | `Spec V2.35 §4 BR-11` |
| SP-BR-12 | REF không bao giờ được đăng. Chỉ YOURS (ảnh salon + consent) được đăng | `Spec V2.35 §4 BR-12` |
| SP-BR-13 | Không có AI làm lại style sau onboarding | `Spec V2.35 §4 BR-13` |
| SP-BR-15 | Mục Don't post trùng với looks trên board → hiện cảnh báo; khách quyết định | `Spec V2.35 §4 BR-15` |
| SP-BR-16 | Chỉ khách bật/tắt "Use my photos in new posts" | `Spec V2.35 §4 BR-16` |
| SP-BR-17 | Tắt chỉ dừng việc dùng về sau. Bài đã đăng giữ nguyên, trừ khi khách yêu cầu gỡ (Module 4) | `Spec V2.35 §4 BR-17` |
| SP-BR-18 | Bản ghi consent được giữ để audit. Bật lại = đồng ý terms lại | `Spec V2.35 §4 BR-18` |
| SP-BR-19 | Thay đổi profile áp dụng cho post mới | `Spec V2.35 §4 BR-19` |
| SP-BR-20 | Post đã lên lịch, chưa đăng, bị thay đổi ảnh hưởng → bị giữ (held) và kiểm tra lại (Module 6). Post không bị ảnh hưởng giữ nguyên lịch | `Spec V2.35 §4 BR-20` |
| SP-BR-21 | AI chỉ sửa text dựa trên profile. Thay ảnh cần Social | `Spec V2.35 §4 BR-21` |
| SP-BR-22 | CRM sở hữu business facts và locked fields. Aisocial hiện chúng dạng chỉ đọc và gửi change request | `Spec V2.35 §4 BR-22` |
| SP-BR-23 | Thay đổi business đã duyệt được gửi về CRM kèm ai và khi nào | `Spec V2.35 §4 BR-23` |
| SP-BR-24 | Chỉ gửi sự kiện thật (change requested, approved, rejected), không gửi mọi lần sửa | `Spec V2.35 §4 BR-24` |

## Ngoại lệ cần test
| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| SP-EC-03 | Thêm một screenshot từ internet | Gắn tag REF. Chỉ để tham khảo, không bao giờ đăng | `Spec V2.35 §4 EC-03` |
| SP-EC-05 | Thêm nhầm mục Don't post | ✕ để gỡ. Có phiên bản. Support có thể revert | `Spec V2.35 §4 EC-05` |
| SP-EC-07 | Sửa style khi đang có post đã lên lịch | Các post bị ảnh hưởng được kiểm tra lại (Module 6). Đa số pass và giữ nguyên | `Spec V2.35 §4 EC-07` |
| SP-EC-08 | Khách ngừng cho dùng ảnh (thao tác trên app) | Dừng dùng về sau. Bài đã đăng giữ nguyên. Giữ bản ghi consent. Bật lại = đồng ý lại | `Spec V2.35 §4 EC-08` |
| SP-EC-09 | Khách muốn gỡ một ảnh đã đăng | Send Request "remove post" (Module 4). Social gỡ theo từng kênh | `Spec V2.35 §4 EC-09` |
| SP-EC-10 | Salon được bán, chủ mới | Business change request + cuộc gọi của AE. Chủ mới đồng ý media terms lại. Consent cũ vẫn trong log | `Spec V2.35 §4 EC-10` |
| SP-EC-11 | Nhân viên salon sửa, chủ không đồng ý | History hiện tên nhân viên. Chủ nhờ Support revert | `Spec V2.35 §4 EC-11` |
| SP-EC-12 | Business change bị từ chối | Khách thấy "Not changed · Support will contact you" (trên app). Thông tin cũ giữ nguyên. Lý do được log | `Spec V2.35 §4 EC-12` |
| SP-EC-13 | Khách không bao giờ nghe máy | Thay đổi giữ pending. Dùng thông tin cũ. AE nhận CRM reminder | `Spec V2.35 §4 EC-13` |
| SP-EC-15 | Social và khách cùng sửa một trường | Giá trị khách đã xác nhận thắng. Đề xuất của Social giữ pending | `Spec V2.35 §4 EC-15` |
| SP-EC-16 | Giá, dịch vụ hoặc giờ mở cửa đổi khi đang có post đã lên lịch | Post bị ảnh hưởng bị giữ. Text tự sửa, quay lại lịch nếu AI QC pass. Thay ảnh → Social | `Spec V2.35 §4 EC-16` |

## Tiêu chí chấp nhận
| ID | Tiêu chí | Nguồn |
|---|---|---|
| SP-AC-02 | Business facts chỉ đổi qua change request đã được xác nhận | `Spec V2.35 §4 AC-02` |
| SP-AC-03 | Locked system fields chỉ xem trong app | `Spec V2.35 §4 AC-03` |
| SP-AC-04 | Mọi thay đổi có phiên bản với ai, khi nào, nguồn, before → after. Log là nội bộ; khách thấy mục pending | `Spec V2.35 §4 AC-04` |
| SP-AC-05 | Sở thích lấy từ request chỉ lưu sau khi "Remember this?" được xác nhận | `Spec V2.35 §4 AC-05` |
| SP-AC-06 | Thay đổi profile không bao giờ đổi post đã lên lịch mà không kiểm tra lại: post bị ảnh hưởng bị giữ, AI chỉ sửa text theo profile, thay ảnh cần Social, post khác giữ nguyên | `Spec V2.35 §4 AC-06` |
| SP-AC-07 | Việc bật/tắt ảnh salon được log. Bật lại phải đồng ý terms lại | `Spec V2.35 §4 AC-07` |
| SP-AC-08 | Internal notes không bao giờ hiện cho khách | `Spec V2.35 §4 AC-08` |
| SP-AC-09 | Đề xuất của AI không bao giờ ghi trực tiếp vào profile | `Spec V2.35 §4 AC-09` |
| SP-AC-10 | CRM chỉ nhận sự kiện thay đổi thật | `Spec V2.35 §4 AC-10` |
| SP-AC-11 | Không có AI làm lại style sau onboarding. Style board 3–12 looks. REF không bao giờ được đăng | `Spec V2.35 §4 AC-11` |

## Liên quan tới module khác
- **Onboarding (`@mod-onboarding`)**: tạo ra profile ban đầu (style status auto/default/confirmed, Avoid → Don't post) (`Spec V2.35 §3 AC-18`, `§4 Data and states`).
- **Content Plan (Module 6)**: thay đổi profile làm post đã lên lịch bị giữ và kiểm tra lại (`Spec V2.35 §4 BR-20`, `§4 EC-07`, `§4 What the AI does` AI-04).
- **Asset Library (Module 5)**: nhãn Don't post làm ảnh khớp không còn dùng được (dont_post_check v1); consent ảnh quyết định ảnh salon có được dùng (`Spec V2.35 §4 What the AI does` AI-02, `§4 BR-16`–`BR-18`).
- **Create (Module 7)**: caption đọc style words, age, menu, Don't post từ profile (chỉ đọc) (`Spec V2.35 §4 What the AI does` AI-03).
- **Request / Ticket (Module 4)**: gỡ bài đã đăng qua request "remove post"; P6 có tab Requests (`Spec V2.35 §4 EC-09`, `§4 Screens`).
- **Work Queue (`@mod-work-queue`)**: item 30 Business info change · call (AE, CALL DONE + approve / reject); item 23 Profile change · N posts (Social) (`Spec V2.35 §10 Data and states`).
- **Package Rules (`@mod-package-rules`)**: R2 "Plan & usage" là một tab trong salon profile (`Spec V2.35 §5 Screens`).
- Change Log liên quan desktop (Change Log không có mục nào ghi "M2 V…"):
  - V2.20: ai phụ trách salon (Team card, Settings › Team), quyền truy cập salon của AE (`Spec V2.35 Change Log V2.20`).
  - V2.35: trong Brand setup, mỗi phần (frame, logo, QR) có danh sách kênh riêng; tắt trên kênh nào thì vẽ không có phần đó ở kênh đó (`Spec V2.35 Change Log V2.35`).
  - V2.33: BrandKit có thể liên kết với salon (logo + colors) (`Spec V2.35 Change Log V2.33`).
  - V2.15: style board + photo style guide là thước đo cho AI; profile groups G1–G7 có quy định riêng về mặt / da / claims (`Spec V2.35 Change Log V2.15`).

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. `spec/screens.md` ghi P7 là "Salons · look up (not in spec)", nhưng mục spec có liệt kê P7 "AE · Social · Salons: find a salon and open its profile" (`§4 Screens`).
2. Vai trò của P6: `spec/screens.md` ghi "AE · DESKTOP", spec ghi "AE · Social · Manager". Admin không được nêu trong Module 2 (s17 cho Manager · Admin mục Salons) → quyền của Admin trên P6/P7?
3. Danh sách tab của P6 trong spec là Profile / History / Notes / Requests, nhưng Module 3 có tab "Plan & usage" (R2) và Module 6 có "Salon › Content plan tab" (CP1) → danh sách tab đầy đủ là gì?
4. Danh sách "Each version keeps" trong spec bị tách vụn từng dòng (Date / Field / Before → after / By / owner, staff name, AE, Social / Source / Version number) → xác nhận cách hiểu: "By" gồm owner, staff name, AE, Social.
5. "Support can revert" (BR-08, EC-05, EC-11): trên desktop là vai trò nào (AE · Support?), revert ở đâu (History P5?). "Manager … can override" cụ thể override được gì?
6. Spec không mô tả giao diện Social "propose" Style / Don't post trên P6 và cách hiển thị đề xuất pending.
7. Duyệt / từ chối business change trên desktop làm ở Work queue item 30 (CALL DONE + approve / reject, `§10`) hay ở P6 Needs action, hay cả hai?
8. EC-13 "AE gets a CRM reminder" — reminder nằm trong CRM hay trong Work queue của Aisocial?
9. Mục red "DON'T POST THESE" (BR-14, AC-12) chỉ mô tả cho P2 (app). P6 nội bộ có hiển thị Don't post giống vậy không?
10. Change Log không có mục nào cho M2 (header `DETAILED V1.9`, Status V1.9 khớp), nhưng V2.20 / V2.33 / V2.35 có thay đổi liên quan salon (quyền AE theo salon, Brand theo kênh, BrandKit) → các thay đổi này đã phản ánh vào P6/P7 chưa?

## Task đã test (Done)
| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
