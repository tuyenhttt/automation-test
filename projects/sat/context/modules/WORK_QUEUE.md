# Module: Work Queue · tag `@mod-work-queue`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s10-module-8-work-queue.md](../../spec/sections/s10-module-8-work-queue.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> Phiên bản mục spec: DETAILED V1.4 — **cũ hơn** Change Log (M8 V1.6), xem "Điểm cần QA xác nhận" #1.

## Mục đích
Danh sách việc của từng thành viên team, chỉ gồm việc cần người làm. Item tự xuất hiện, được sắp theo độ gấp và tự đóng khi xong. — `Spec V2.35 §10 Goal`
Code tạo, sắp xếp, giao và đóng item; AI chỉ giải thích và gợi ý bên trong item; người quyết định. — `Spec V2.35 §10 What the AI does`

## Phạm vi test (desktop)
| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| W2 | Work queue · Social: item của cả team · chọn assignee trên từng dòng · All / Mine / Unassigned · 1 dòng / post · dòng Spot check · item frozen và notice ở trên cùng | Social (+ Designer) | `screens.md §8`, `Spec V2.35 §10 Screens` |
| W1 | Work queue · AE: tiles · Mine · menu salon · 1 hành động / dòng; FOLLOWING dưới queue: request đang mở của AE với các bước người khác giữ (ai, hạn), cái bị kẹt lên trước; chỉ đọc, không đếm | AE | `screens.md §8`, `Spec V2.35 §10 Screens` |
| W3 | Request review · info missing: thiếu gì, ngày x / 3 · bản nháp đánh dấu chỗ thiếu · ADD FACTS / No answer · log / Close case | AE | `screens.md §8`, `Spec V2.35 §10 Screens` |
| ST | Settings: Team & roles (tài khoản, ai phụ trách salon nào) và công tắc Auto-approve (M9) | Manager · Admin | `screens.md §8`, `Spec V2.35 §10 Screens` (xem điểm #7) |

Các màn hình chi tiết mở từ item (thuộc module khác, vẫn là đích của nút OPEN): R3, R11, R2, R12, T8, T9, CP1, CP3, CP5, P6, A2, A9, Q1, Q2, Q6 — `Spec V2.35 §10 Data and states`. R3 tabs (M3) và T10 (M4) nay là filter / saved view trong Work queue — `§10 Data and states`, `§10 AC-01`.

**Ngoài phạm vi (Customer · Social App):** M8 không có màn hình Customer — và các quy tắc chỉ thuộc app: AC-09, EC-20, dòng "Customer" ở §10 Roles.

## Vai trò & quyền (desktop)
| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| AE | Item tài khoản, tiền, liên hệ khách của salon mình sở hữu hoặc backup + item shared · thay đổi (notes, uploads, channel logins, ai giữ item) cho salon mình sở hữu / backup · tra cứu mọi salon · bulk CONFIRM (Check AI read), DISMISS (upgrade lead) · queue mở ở Mine · có FOLLOWING | Thay đổi ở salon không sở hữu / backup (nút bị mờ) · không thấy dòng AI QC · không bulk approve post | `Spec V2.35 §10 Roles`, `§10 BR-14, BR-15, BR-28, BR-29, BR-45`, `§10 AC-05` |
| Social | Item post và ảnh của cả team · thao tác trên mọi salon · thấy dòng AI QC · queue mở ở Mine | Chỉ xem, không thao tác item tiền, huỷ, khiếu nại · không bulk approve post | `Spec V2.35 §10 Roles`, `§10 BR-14, BR-15, BR-28, BR-45` |
| Designer | Thành viên Social có cờ designer · nhận item Design job (37) · thao tác trên mọi salon · queue mở ở Mine | — | `Spec V2.35 §10 Roles`, `§10 BR-15, BR-18, BR-28` |
| Manager | Không có queue riêng · xem escalation trên Dashboard (M13) · mở mọi queue · giao lại · đặt backup AE · cùng Admin đặt người phụ trách salon · queue mở ở All · thấy dòng AI QC · Settings ST | — | `Spec V2.35 §10 Roles`, `§10 BR-14, BR-15, BR-26`, `§10 Screens` |
| Admin | Thêm tài khoản team, reset mật khẩu (chỉ Admin) · cùng Manager đặt người phụ trách salon · queue mở ở All · thấy dòng AI QC · Settings ST | — | `Spec V2.35 §10 Roles`, `§10 BR-14, BR-15, BR-26, BR-30` |
| Mọi người trong team | Đổi assignee của 1 item (từ dòng hoặc màn hình item; có log) | Không có Take it / Release · URGENT không chuyển Waiting · item có outcome không đóng bằng Done trơn | `Spec V2.35 §10 BR-21, BR-22, BR-34, BR-35` (xem điểm #6) |
| AI (hệ thống) | Dòng "why" và gợi ý bên trong item | Không giao việc, không đóng item quyết định | `Spec V2.35 §10 Roles` |

## Dữ liệu & trạng thái

**Loại item** (U = URGENT · H = High · N = Normal · L = Low, không đếm) — `Spec V2.35 §10 Data and states`
| # | Loại item | Ai | Priority | Hạn | Đóng khi |
|---|---|---|---|---|---|
| 1 | Check AI read | AE | N | 4 business hours | AE xác nhận facts (từng cái hoặc bulk) |
| 2 | Free extra reason (lần 3+ trong tháng) | AE | H | 4 business hours | Lưu lý do |
| 3 | Extra unpaid >24h | AE | N | 1 business day, tự đóng ngày 7 | paid / no rush / cancel |
| 4 | Upgrade lead | AE | L | không | Log cuộc gọi / dismissed |
| 5 | Contact customer · info missing | AE | H | liên hệ ngày 0, tự đóng ngày 3 | khách trả lời / ADD FACTS / CLOSE CASE |
| 6 | Cancel request · work started | AE | H | 1 business day | refund / no refund / Manager |
| 7 | Cancel plan | AE | H | gọi trong 1 business day | Log cuộc gọi + kết quả |
| 8 | Complaint | AE | H | 1 business day | Đã giải quyết + note |
| 9 | CRM sync failed | AE | N | 1 business day | synced |
| 10 | Many requests (20+/ngày) | AE | N | trong ngày | reviewed / merged |
| 11 | Payment failed (card declined) | AE | N | 1 business day | paid / no rush / closed |
| 12 | Plan ends soon / expired | AE | N | nhắc lúc 30 + 7 ngày | renewed / hold confirmed |
| 13 | Needs Manager | Manager | H | 1 business day | Lưu quyết định (trên Dashboard, không phải queue) |
| 14 | After-hours notice · check failed | AE + Social | U | đầu danh sách 9:00 business day kế tiếp | fixed + posted (Social), facts confirmed (AE) |
| 15 | Urgent notice · fast lane | Social | U | đăng trong 4 business hours | posted |
| 16 | Frozen post · decide | Social + AE | U | trước slot mới; Manager sau 1 business day | Duyệt option AI (ghi người duyệt) |
| 17 | Request work · make it | Social | H (rush) / N | theo needed-by | Gửi QC / giao designer |
| 18 | Post review · N problems | Social | H (U nếu MUST FIX còn ≤4 business hours) | post time − 24h | Mọi MUST FIX đã sửa + duyệt / xoá |
| 20 | Spot check · 5 posts | Social | N | hằng ngày trước 18:00 | 5 × Looks good / Hold |
| 21 | Promo / poster · waiting approval | AE | H | 48h, rồi Manager | khách OK / AE qua điện thoại / huỷ |
| 22 | Change request · promo / poster | Social | H | post time − 24h | Sửa + gửi lại |
| 23 | Profile change · N posts | Social | H | post sớm nhất − 24h (sau đó frozen) | Mọi post đã quyết |
| 24 | Don't post · replace | Social | H | trước slot | replaced / dropped |
| 25 | No photo | Social | H | post time − 24h | Chọn ảnh / đổi type / dropped |
| 26 | Missing timezone | AE + Social | H | trước post kế tiếp | Đã set timezone (từ zipcode, AE xác nhận) |
| 27 | Publish failed · channel | AE (login) / Social (content) | H (U nếu notice) | late window 2h | posted / moved / dropped |
| 28 | Flagged photo · Check | Social | N | trước khi dùng | accepted / rejected |
| 29 | Replace photos (off / rejected) | Social | H | post sớm nhất − 24h | Thay hết |
| 30 | Business info change · call | AE | N | 1 business day | CALL DONE + approve / reject |
| 31 | Style follow-up / setup call | AE (+ Social) | N | 3 business days | Log cuộc gọi / style confirmed |
| 32 | Channel login expiring / disconnected | AE | N → H | trước post kế tiếp | reconnected |
| 33 | Expired during pause | AE | N | 2 business days | Ngày mới gửi QC / huỷ |
| 34 | Removed by platform | Social | H | 1 business day | repost / take down / accept |
| 35 | Re-check after pause · N posts | Social | H | post sớm nhất − 24h | Từng post kept / swapped / dropped |
| 36 | Reconcile mismatch | Social | N | 1 business day | explained / fixed |
| 37 | Design job | Designer | H / N | needed-by − 1 business day | Upload file + checked |
| 38 | AI video · check | Social | N | post time − 48h | used / remade / slideshow |

Ghi chú: item 19 đã gộp vào 18; item 32–36 đến từ M10, 37–38 từ M7. Business hours / days: Mon–Fri 9:00–18:00 CT. — `Spec V2.35 §10 Data and states`

**Trạng thái item** — `Spec V2.35 §10 Data and states`
| State | Nghĩa |
|---|---|
| Open | Cần người xử lý. Được đếm nếu có SLA |
| Waiting | Chờ khách, Manager hoặc vai trò khác, có giờ "check again". Không đếm |
| Done | Người đóng, có outcome |
| Auto-closed | Nguồn đã được giải quyết (paid, answered, approved, posted, timezone set). Log "closed by system" |
| Cancelled | Nguồn không còn (request huỷ, post bị bỏ). Không đếm |

**Nhóm trên màn hình** — `Spec V2.35 §10 Data and states`
| Nhóm | Gồm |
|---|---|
| All | Mọi item đang mở theo filter |
| Do now | URGENT (item urgent, post có MUST FIX hạn ≤4 business hours) + OVERDUE (quá SLA). Chip hạn màu đỏ |
| Today | Hạn trước cuối ngày hôm nay (CT). Chip hạn màu vàng (amber) |
| This week | Hạn trong 7 ngày tới |
| Later | Hạn sau đó. Item Low nằm ở đây, không đếm |
| Done today | Đóng từ 0:00 CT, bởi người hoặc code |
| Waiting | Thu gọn. Không đếm |

**Filter** — `Spec V2.35 §10 Data and states`
| Filter | Lựa chọn |
|---|---|
| Owner | Mine (mặc định cho AE, Social, designer) · Unassigned · All (mặc định cho Manager, Admin) |
| Problem / kind | Menu nhỏ dưới thẻ tối (dark card) |
| Type · Salon · Package | Type chọn nhiều; Salon và Package chọn một |
| Salon | Tìm salon: xử lý xong một salon một lượt |
| Post chips | All · Caption · Photo · Spot check (có số trong chip) + tìm theo salon, ID, city, problem |
| Saved views | "Requests · need you" = item 1–4 (R3 cũ) · "Request follow-ups" = item 5–10 và 14 (T10 cũ) |

Filter được lưu theo từng người dùng. — `Spec V2.35 §10 Data and states`

## Quy tắc nghiệp vụ (desktop)
| ID | Quy tắc | Nguồn |
|---|---|---|
| WQ-BR-01 | Luồng sạch không tạo item: request đầy đủ, post PASSED, khách tự trả lời hoặc tự trả tiền. | `Spec V2.35 §10 BR-01` |
| WQ-BR-02 | Post PASSED không tạo item. Khi công tắc auto-approve tắt, chúng chờ trong Posts cho Social (M9). | `Spec V2.35 §10 BR-02` |
| WQ-BR-03 | Cùng nguồn + cùng loại → một item, được cập nhật, không nhân đôi. Vd. profile change trên 6 post = 1 item "6 posts". | `Spec V2.35 §10 BR-03` |
| WQ-BR-04 | Post review = 1 item / post, chứa mọi MUST FIX và CHECK của post đó. Spot check = 1 item / ngày. | `Spec V2.35 §10 BR-04` |
| WQ-BR-05 | 20+ request / ngày từ một salon → một item "Many requests". | `Spec V2.35 §10 BR-05` |
| WQ-BR-06 | Chỉ menu Work queue (AE, Social) có số. Không bao giờ có số ở menu hay tab khác. | `Spec V2.35 §10 BR-06` |
| WQ-BR-07 | Số đếm = item đang mở có SLA và không Waiting. AE: salon của tôi + shared. Social: item của team (xem điểm #5). | `Spec V2.35 §10 BR-07` |
| WQ-BR-08 | Item Low và Waiting có trong danh sách nhưng không đếm. | `Spec V2.35 §10 BR-08` |
| WQ-BR-09 | Badge màu đỏ khi có item URGENT đang mở. | `Spec V2.35 §10 BR-09` |
| WQ-BR-10 | Thứ tự của code: URGENT → OVERDUE → DUE TODAY → LATER → WAITING. Trên màn hình: Do now · Today · This week · Later · Done today. | `Spec V2.35 §10 BR-10` |
| WQ-BR-11 | Trong một nhóm: MUST FIX → CHECK → Spot check, rồi hạn sớm nhất → gói cao hơn → cũ nhất. | `Spec V2.35 §10 BR-11` |
| WQ-BR-12 | Item tạo ngoài giờ nằm đầu danh sách lúc 9:00 business day kế tiếp. | `Spec V2.35 §10 BR-12` |
| WQ-BR-13 | Tiles trên cùng: All · Do now · Today · This week · Later · Done today. Bấm = lọc. Mỗi nhóm một màu (chấm trên tile + tiêu đề). | `Spec V2.35 §10 BR-13` |
| WQ-BR-14 | Thẻ tối: AI QC today ("N of M checked passed & scheduled", thanh Passed / Need a person) chỉ cho Social, Manager, Admin. AE không thấy dòng QC. Thanh cũ Routed / Check AI read / Info missing đã bỏ. | `Spec V2.35 §10 BR-14` |
| WQ-BR-15 | Queue mở ở Mine cho AE · Social · designer; ở All cho Manager, Admin. Headline · tiles · badge menu đếm theo chế độ đang mở. | `Spec V2.35 §10 BR-15` |
| WQ-BR-16 | Dòng: nguồn (Post · Design · Request · Plan) · tiêu đề nói việc cần làm ("Fix: …", "Check and approve", "Add a photo · …") · salon · code · post time (giờ salon trước) · một tag MUST FIX / CHECK (không có tag URGENT) · hạn · người · OPEN. | `Spec V2.35 §10 BR-16` |
| WQ-BR-17 | Mọi item có ít nhất một assignee. Item AE → AE của salon (CRM owner). Item Social → Social của salon. Không có salon → rota hôm nay. | `Spec V2.35 §10 BR-17` |
| WQ-BR-18 | Design job (item 37) → designer có ít job mở nhất. Không có designer → Social của salon. | `Spec V2.35 §10 BR-18` |
| WQ-BR-19 | Request từ CRM ticket có nêu tên người → người đó là Assignee của request (M4). Item của nó vẫn giao theo vai trò. | `Spec V2.35 §10 BR-19` |
| WQ-BR-20 | Salon chưa có AE → Manager cho tới khi có người. | `Spec V2.35 §10 BR-20` |
| WQ-BR-21 | Bất kỳ ai trong team đổi được assignee của một item, từ dòng hoặc màn hình item. Người của salon được liệt kê trước. Log: ai · khi nào · cho ai. | `Spec V2.35 §10 BR-21` |
| WQ-BR-22 | Không có Take it hay Release. Ai đang giữ item là assignee, không phải một trạng thái. | `Spec V2.35 §10 BR-22` |
| WQ-BR-23 | Bỏ hết assignee → Unassigned; hiện dưới filter Unassigned tới khi có người được thêm. | `Spec V2.35 §10 BR-23` |
| WQ-BR-24 | AE đánh dấu Away → backup AE do Manager đặt. Không có backup → Manager giao lại. Đồng hồ SLA vẫn chạy. | `Spec V2.35 §10 BR-24` |
| WQ-BR-25 | Item shared (AE + Social): cả hai thấy và làm phần của mình. Người đầu tiên hoàn tất hành động đóng sẽ đóng item. Log ghi ai. | `Spec V2.35 §10 BR-25` |
| WQ-BR-26 | Manager hoặc Admin đặt người phụ trách salon: một AE, backup AE (tuỳ chọn), số Social bất kỳ; ở Team card của salon hoặc Settings › Team theo người. Lấy salon từ AE khác → hỏi trước. | `Spec V2.35 §10 BR-26` |
| WQ-BR-27 | Item đang mở theo người mới ngay, trừ item đã được đổi người bằng tay. | `Spec V2.35 §10 BR-27` |
| WQ-BR-28 | AE chỉ thay đổi (notes, uploads, channel logins, ai giữ item) cho salon mình sở hữu hoặc backup. Social, Designer, Manager, Admin thao tác trên mọi salon. | `Spec V2.35 §10 BR-28` |
| WQ-BR-29 | Mọi người tra cứu được mọi salon. Không có quyền → hành động bị mờ (greyed out). | `Spec V2.35 §10 BR-29` |
| WQ-BR-30 | Chỉ Admin: Add member (name, role, designer flag, username, email). Mật khẩu tạm hiện một lần để copy. | `Spec V2.35 §10 BR-30` |
| WQ-BR-31 | Thành viên ở trạng thái Invited, phải tự đặt mật khẩu (8+ ký tự) ở lần đăng nhập đầu trước khi vào desk. | `Spec V2.35 §10 BR-31` |
| WQ-BR-32 | Reset password → đăng xuất mọi nơi và được mời lại. Đăng nhập bằng email hoặc username. | `Spec V2.35 §10 BR-32` |
| WQ-BR-33 | Code tự đóng item khi nguồn đã giải quyết, log "closed by system". | `Spec V2.35 §10 BR-33` |
| WQ-BR-34 | Item có outcome không đóng được bằng Done trơn; người dùng phải chọn outcome (vd. REFUND / NO REFUND). | `Spec V2.35 §10 BR-34` |
| WQ-BR-35 | Item URGENT không chuyển sang Waiting được. | `Spec V2.35 §10 BR-35` |
| WQ-BR-36 | Item Waiting quay về DUE TODAY lúc tới giờ "check again" và được đếm lại. | `Spec V2.35 §10 BR-36` |
| WQ-BR-37 | Mọi hành động log ai, khi nào, outcome, lý do. | `Spec V2.35 §10 BR-37` |
| WQ-BR-38 | Đồng hồ SLA chỉ chạy trong business hours (Mon–Fri 9:00–18:00 CT). | `Spec V2.35 §10 BR-38` |
| WQ-BR-39 | Quá SLA → tag OVERDUE. Overdue hơn 1 business day → "At risk" trên Manager Dashboard. | `Spec V2.35 §10 BR-39` |
| WQ-BR-40 | Escalation từ module khác giữ nguyên: frozen post >1 business day → Manager (M6), promo / poster 48h → Manager, Needs Manager 1 business day (M3). | `Spec V2.35 §10 BR-40` |
| WQ-BR-41 | URGENT còn mở 30 phút sau khi xuất hiện trong business hours → cảnh báo lần 2 cho cả team Social hoặc backup AE. | `Spec V2.35 §10 BR-41` |
| WQ-BR-42 | Mọi dòng: tag priority · salon (package) · loại item · một dòng "what + why" · hạn / tuổi · assignees · MỘT nút chính. | `Spec V2.35 §10 BR-42` |
| WQ-BR-43 | Dòng post: ảnh thu nhỏ · tag · lỗi đầu tiên + "+N more" · lý do ngắn · Due in… · salon · ID · city · package · "N issues". | `Spec V2.35 §10 BR-43` |
| WQ-BR-44 | Nút chính mở màn hình chi tiết, hoặc làm một quick action an toàn (R3 CONFIRM, upgrade DISMISS). | `Spec V2.35 §10 BR-44` |
| WQ-BR-45 | Bulk chỉ có cho CONFIRM ở Check AI read và DISMISS ở upgrade lead. Không bulk approve post. | `Spec V2.35 §10 BR-45` |
| WQ-BR-46 | Problem bar: MUST FIX (đỏ) · WAITING (vàng/amber) · SOLVED (xanh), nêu lỗi và hạn. | `Spec V2.35 §10 BR-46` |
| WQ-BR-47 | Các bước Problem → Fix → Done · preview kênh · danh sách check có cách sửa từng dòng · một nút chính. Item tự đóng. | `Spec V2.35 §10 BR-47` |
| WQ-BR-48 | Mẫu review dùng cho Q2, Q6, W3, sau này CP3 và CP5. | `Spec V2.35 §10 BR-48` |
| WQ-BR-49 | Item nằm trong Aisocial. CRM chỉ nhận event của module nguồn (M3, M4), không đồng bộ từng item. | `Spec V2.35 §10 BR-49` |
| WQ-BR-50 | Task CRM nêu ở M1, M2 (style follow-up, setup call, business change call) là item Work queue. CRM nhận một task có deep link; đóng ở đây thì đóng ở CRM. | `Spec V2.35 §10 BR-50` |
| WQ-BR-51 | URGENT → desktop push tới assignees ngay trong business hours, hoặc 9:00 business day kế tiếp. | `Spec V2.35 §10 BR-51` |
| WQ-BR-52 | High → có trong danh sách, không push. Normal và Low → không push. | `Spec V2.35 §10 BR-52` |
| WQ-BR-53 | Tóm tắt 9:00 hằng ngày cho từng người: "N items · X urgent · Y overdue". Không có cảnh báo nào khác (xem điểm #2). | `Spec V2.35 §10 BR-53` |

## Ngoại lệ cần test
| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| WQ-EC-01 | Cùng nguồn tạo item 2 lần (vd. 2 profile change) | Một item; cập nhật số và "what"; giữ log | `Spec V2.35 §10 EC-01` |
| WQ-EC-02 | Khách giải quyết trước (trả lời, trả tiền, duyệt) | Auto-closed "by system"; lịch sử dòng báo cho assignee | `Spec V2.35 §10 EC-02` |
| WQ-EC-03 | AE đi nghỉ | Backup AE nhận item; không có backup → Manager giao lại; SLA vẫn chạy | `Spec V2.35 §10 EC-03` |
| WQ-EC-04 | Salon không có AE trong CRM | Item về Manager tới khi có người | `Spec V2.35 §10 EC-04` |
| WQ-EC-05 | Hai Social mở cùng item | Cả hai được làm; người hoàn tất hành động đóng trước sẽ đóng; log ghi ai | `Spec V2.35 §10 EC-05` |
| WQ-EC-06 | Social được giao đang nghỉ | Item vẫn giao người đó, team vẫn thấy; đồng đội hoặc Manager đổi assignee (log) | `Spec V2.35 §10 EC-06` |
| WQ-EC-07 | URGENT vẫn mở | Sau 30 phút → cảnh báo lần 2; sau 1 business day → Manager At risk | `Spec V2.35 §10 EC-07` |
| WQ-EC-08 | Notice ngoài giờ fail lúc 21:00 Chủ nhật | Item và frozen post cùng ở đầu lúc 9:00 thứ Hai, gom trên một thẻ salon | `Spec V2.35 §10 EC-08` |
| WQ-EC-09 | Frozen post và profile change trên cùng post | Một item (Frozen post) với lý do "profile change"; CP5 hiện cả hai | `Spec V2.35 §10 EC-09` |
| WQ-EC-10 | Nguồn bị huỷ (request huỷ, post bị bỏ) | Item Cancelled, không đếm | `Spec V2.35 §10 EC-10` |
| WQ-EC-11 | Item shared: Social đã sửa notice, AE còn phải xác nhận facts | Vẫn mở cho phần AE; dòng hiện "Social done" | `Spec V2.35 §10 EC-11` |
| WQ-EC-12 | Đóng item tiền / huỷ bằng Done trơn | Bị chặn; cần outcome | `Spec V2.35 §10 EC-12` |
| WQ-EC-13 | Chuyển item URGENT sang Waiting | Không cho phép | `Spec V2.35 §10 EC-13` |
| WQ-EC-14 | Item Waiting tới giờ "check again" | Về DUE TODAY, được đếm lại | `Spec V2.35 §10 EC-14` |
| WQ-EC-15 | 400 post PASSED | Không có dòng nào; 5 post trong đó tạo một dòng Spot check | `Spec V2.35 §10 EC-15` |
| WQ-EC-16 | Một post có 3 lỗi | Một dòng "… + 2 more" | `Spec V2.35 §10 EC-16` |
| WQ-EC-17 | Manager giao lại | Cả hai người thấy trong lịch sử; đồng hồ SLA không đổi | `Spec V2.35 §10 EC-17` |
| WQ-EC-18 | Item của salon đang pause | Vẫn hiện; item post bị M10 giữ là Waiting (không đếm), trừ URGENT notice | `Spec V2.35 §10 EC-18` |
| WQ-EC-19 | Salon huỷ plan | Item post và ảnh đang mở → Cancelled; item tiền và cancel-plan vẫn còn cho AE | `Spec V2.35 §10 EC-19` |

## Tiêu chí chấp nhận
| ID | Tiêu chí | Nguồn |
|---|---|---|
| WQ-AC-01 | Mỗi vai trò (AE, Social) có một Work queue chứa mọi loại item từ M1–7, 9 và 10. R3 tabs và T10 là filter bên trong. | `Spec V2.35 §10 AC-01` |
| WQ-AC-02 | Chỉ một số đếm trên menu. Một item / post, Spot check = 1. PASSED, Low, Waiting không đếm. | `Spec V2.35 §10 AC-02` |
| WQ-AC-03 | Luồng sạch không tạo item. Code tạo và đóng item từ nguồn. | `Spec V2.35 §10 AC-03` |
| WQ-AC-04 | Code chia nhóm URGENT → OVERDUE → DUE TODAY → LATER → WAITING, hiển thị Do now · Today · This week · Later · Done today, sắp theo hạn, gói, tuổi. | `Spec V2.35 §10 AC-04` |
| WQ-AC-05 | Queue mở ở Mine (AE, Social, designer). AE không thấy dòng AI QC và có Following dưới queue. | `Spec V2.35 §10 AC-05` |
| WQ-AC-06 | Mọi item luôn có assignee. Item shared đóng một lần. | `Spec V2.35 §10 AC-06` |
| WQ-AC-07 | Item quyết định cần outcome. Mọi hành động log ai, khi nào, outcome, lý do. | `Spec V2.35 §10 AC-07` |
| WQ-AC-08 | Escalation theo module nguồn (frozen 1 business day, promo 48h, Needs Manager 1 business day) + overdue >1 business day → Manager. | `Spec V2.35 §10 AC-08` |
| WQ-AC-10 | Included request sạch không tạo item cho AE, chỉ "Request work" cho Social. | `Spec V2.35 §10 AC-10` |
| WQ-AC-11 | Ví dụ đếm: 350 PASSED + 4 post có MUST FIX + 9 post có CHECK → badge Social = 14 (13 post + 1 Spot check). | `Spec V2.35 §10 AC-11` |

## Liên quan tới module khác
- **M1 Onboarding (§3) / M2 Salon Profile (§4):** item 30, 31; task CRM style follow-up / setup call / business change call; P6 — `Spec V2.35 §10 Data and states`, `§10 BR-50`.
- **M3 Package / Service Rules (§5):** item 2, 3, 4, 11, 12, 13; màn hình R3, R11, R2, R12; R3 tabs thành filter — `§10 Data and states`, `§10 AC-01`.
- **M4 Request / Ticket (§6):** item 1, 5–10, 14, 15; T8, T9, W3; T10 thành filter; Assignee từ CRM ticket — `§10 Data and states`, `§10 BR-19`.
- **M5 Asset Library (§7):** item 28, 29; A2, A9 — `§10 Data and states`.
- **M6 Content Plan (§8):** item 16, 23, 24, 25, 26; CP1, CP3, CP5; escalation frozen post — `§10 Data and states`, `§10 BR-40`, `§10 EC-09`.
- **M7 Create (§9):** item 17, 37, 38 — `§10 Data and states`.
- **M9 QC + Approval (§11):** item 18, 20, 21, 22; Q1, Q2, Q6; công tắc Auto-approve (ST) — `§10 Data and states`, `§10 BR-02`, `§10 Screens`.
- **M10 Schedule + Publish (§12):** item 27, 32–36; item post bị held khi pause — `§10 Data and states`, `§10 EC-18`.
- **M13 Management Dashboard (§15):** escalation, At risk, item 13 Needs Manager — `§10 Roles`, `§10 BR-39`.
- **CRM sync:** item 9, event module nguồn, task có deep link — `§10 BR-49, BR-50`.

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Phiên bản cũ hơn Change Log:** mục spec ghi DETAILED V1.4, trang Status ghi M8 V1.3, nhưng Change Log đã tới M8 V1.6. Nội dung chi tiết có thể chưa cập nhật. Thay đổi liên quan desktop chưa có trong §10:
   - Mỗi item Work queue mới rung chuông (bell) của người giữ item (người được chọn tay, nếu không thì Social hoặc AE của salon, Managers, designer), một lần mỗi item, không rung cho người tạo; item giao tay cũng rung; dòng đầu của bell là tóm tắt queue (items · urgent · overdue) — `Spec V2.35 Change Log V2.31` (M8 V1.5).
   - Poster / Flyer request là design job: Social của salon làm từ poster template (hoặc upload), hoặc giao cho designer — `Change Log V2.31`; "Hand to Designer" chỉ đơn giản là Assign cho Designer — `Change Log V2.32`.
   - Dòng bell ngắn nhưng giữ phần quan trọng (what, which, main words, day, salon) — `Change Log V2.32` (M8 V1.6).
2. **Bell vs quy tắc thông báo:** Change Log V2.31 (mọi item mới đều rung bell) mâu thuẫn với WQ-BR-52 (High / Normal / Low không push) và WQ-BR-53 ("No other alerts"). Test theo bên nào? Bell khác "desktop push" không?
3. **Item 17:** §10 item 17 = "Request work · make it"; còn M6 (`Spec V2.35 §8 BR-17, EC-11`) và M4 gọi item 17 là "Choose a day". Item "Choose a day" có số nào, ai nhận?
4. **Item 27:** §10 item 27 = "Publish failed · channel"; `Change Log V2.22` (M10) ghi post có ngày bị lỡ → AE item 27 "Missed its day". Một item hay hai?
5. **Số đếm của Social:** WQ-BR-07 nói Social đếm "item của team", WQ-BR-15 nói badge đếm theo chế độ đang mở (Social mở ở Mine). Badge Social đếm Mine hay cả team? (WQ-AC-11 ví dụ 14.)
6. **Đổi assignee:** WQ-BR-21 "bất kỳ ai trong team" đổi được assignee, nhưng WQ-BR-28 nói AE chỉ đổi "ai giữ item" ở salon mình sở hữu / backup. Xác nhận AE bị giới hạn.
7. **Màn hình ST:** `screens.md` ghi "(not in spec)" nhưng §10 Screens có ST. ST (Team & roles, Auto-approve) có thuộc tag `@mod-work-queue` không?
8. **AI trong item:** `§10 AI-03` ghi "Not built yet outside items 1 and 18" → dòng "why" / gợi ý chỉ có ở item 1 và 18. CP3, CP5 dùng mẫu review "sau này" (WQ-BR-48). Có test các phần này không?
9. **Item 38 AI video · check:** `Change Log V2.28` nói video gói hiện là slideshow từ ảnh, chưa có AI video. Item 38 còn xuất hiện không?
10. **Item 32 "N → H":** spec không nói khi nào chuyển từ Normal sang High.
11. **Item 21 "48h"** và **item 20 "18:00"**: spec không nói là business hours / giờ CT hay giờ thường.
12. **"Problem / kind: A small menu under the dark card"**: spec không liệt kê các lựa chọn; WQ-BR-14 chỉ nói AE không thấy dòng AI QC trên thẻ tối, không nói AE có thẻ tối hay không. Với AE, filter này nằm ở đâu?

## Task đã test (Done)
| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
