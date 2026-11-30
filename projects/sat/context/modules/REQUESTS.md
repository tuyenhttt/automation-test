# Module: Request / Ticket · tag `@mod-requests`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s06-module-4-request-ticket.md](../../spec/sections/s06-module-4-request-ticket.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> **Lưu ý phiên bản:** mục spec ghi `DETAILED V1.5`, nhưng Change Log đã nhắc **M4 V1.6** (V2.23) và **M4 V1.7** (V2.31) → nội dung chi tiết dưới đây có thể chưa cập nhật. Xem "Điểm cần QA xác nhận" mục 1–2.

## Mục đích
- Khi salon cần thêm việc (promo, đổi giờ nghỉ lễ, poster…), họ gửi request. Hệ thống hỏi thông tin còn thiếu, báo giá trước, rồi chuyển cho team làm. — `Spec V2.35 §6 Goal`
- Một request là một ticket cha; mỗi item là một sub-task; một AE (Assignee) theo đến khi xong. — `Spec V2.35 §6 BR-16`

## Phạm vi test (desktop)
| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| T9 | Requests · look up — mở sẵn My salons · open (All cách 1 lần bấm), filter (status, type, source, result, salon, date), Urgent / High cạnh ID, bảng, + New request, menu không hiện số đếm | AE (Manager/Admin xem All) | `Spec V2.35 §6 Screens T9`, `screens.md §4` |
| T8 | Request detail (AE / Social) — bản gốc + English summary · items (facts, result, status) · log · "Why this result?" · Details: Assignee, Priority, Team due, Customer needs it · Sub-tasks · Comments (@mention) · Needs you (Check AI read, Stuck → Route again) · Log call / Cancel | AE, Social | `Spec V2.35 §6 Screens T8`, `screens.md §4` |
| T7 | New request (AE, on behalf) — salon · on behalf · contact method · chips · live AI check (✓ / ! / ✕, Got it) · result + price · Rush fee switch · "customer agreed by phone" · SUBMIT tắt khi còn ✕ · Save draft | AE | `Spec V2.35 §6 Screens T7`, `screens.md §4` |
| T10 | Work queue · request follow-ups (AE) — Contact customer (day x of 3), Cancel request (work started), Cancel plan, Complaint, CRM sync failed, Many requests, After-hours notice failed (URGENT) | AE | `Spec V2.35 §6 Screens T10`, `screens.md §4` |

**Ngoài phạm vi (Customer · Social App):** R7, T1, T2, T3, T4 (+T5), T12, T11, T6 — và các quy tắc chỉ thuộc app: BR-06, BR-22, BR-23, BR-24, BR-25, BR-35, BR-39, BR-43, BR-44; EC-01, EC-05, EC-08, EC-11, EC-13, EC-14, EC-20, EC-21, EC-32, EC-34, EC-35, EC-43, EC-44, EC-55, EC-57, EC-60; AC-07; AI-04; Customer labels (§6 Data and states).

## Vai trò & quyền (desktop)
| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| AE | Tạo request thay khách (on behalf) · sửa facts (có phiên bản) · theo dõi thông tin thiếu · xác nhận hủy khi work đã bắt đầu · cancel plan · complaint · sửa lỗi CRM sync · hoàn tiền vào credit khi lỗi do mình · log cuộc gọi | — | `Spec V2.35 §6 Roles`, `§6 BR-36` |
| AE (salon's AE) | Chuyển Assignee cho người khác (có log) · chọn Choose a day (cả backup AE) | — | `Spec V2.35 §6 Data and states (Assignee)`, `§6 BR-14` |
| Social | Làm việc · xem · thêm internal note · đánh dấu work status · Choose a day | Không phân loại (class), không định giá. Requests **không** có trong sidebar của Social: Social mở request từ post đang làm (Q2 › From request), chỉ xem | `Spec V2.35 §6 Roles`, `§6 BR-37`, `§6 BR-14` |
| Designer | Làm design job (sub-task) · Choose a day | — | `Spec V2.35 §6 Data and states (Sub-tasks)`, `§6 BR-14` |
| Manager | Mọi thứ, cộng thêm: case không rule nào khớp, discount, goodwill refund, dispute, override · chuyển Assignee · Choose a day | — | `Spec V2.35 §6 Roles`, `§6 BR-38`, `§6 Data and states (Assignee)` |
| Admin | Chuyển Assignee (có log) · Choose a day · Requests list xem All | (spec không mô tả thêm) | `Spec V2.35 §6 Data and states (Assignee)`, `§6 BR-14`, `§6 BR-19` |
| Code (hệ thống) | Chips + required facts, class + price (Module 3), status, SLA timer, merge theo ID, CRM sync, refund vào credit, log | — | `Spec V2.35 §6 Roles` |
| AI | Đọc free text mọi ngôn ngữ ra facts + ngày chính xác; tách item, đoán trùng, gợi ý check, English summary | **Không bao giờ** đặt class hay price | `Spec V2.35 §6 Roles`, `§6 What the AI does` |

## Dữ liệu & trạng thái

**Nguồn request** — `Spec V2.35 §6 Data and states`
| Nguồn | Vào hệ thống thế nào |
|---|---|
| AE form | New request on behalf (T7). Kết quả check hiện trên form, trước Submit. |
| CRM ticket | Event API thành request. Không sạch → AE task kèm link. |
| Phone call | AE log ở T7 (ưu tiên) hoặc CRM. |
| Customer app | Gửi từ app (T1/T2) — ngoài phạm vi, nhưng request vẫn hiện trên T9/T8. |
| Chat with Support · ChatGPT / MCP | Later (chưa làm). |

**Chip & loại (13 chip)** — `Spec V2.35 §6 Data and states`
| Chip (type code) | Required facts | Thường là · ai làm · ai duyệt |
|---|---|---|
| Promo / Sale (`promo`) | Offer, from, to (tùy chọn: services, photo, only these days) | Included, poster cap · AI · Social + customer (48h → Manager) |
| Poster / Flyer (`poster`) | Purpose, text, needed by (tùy chọn: online/print, photo) | Included, poster cap · Designer (Design job, item 37) · customer |
| Closed / Hours change (`closed_hours`) | Date, closed all day hoặc new hours (tùy chọn: reopen, reason) | Free extra · Social fast lane (4 business hours); ngoài giờ = fixed template · Social hoặc customer |
| Holiday hours (`holiday_hours`) | Holiday, date, hours | Included (dưới 48h → Free extra) · AI, 3 ngày trước · Social |
| Event (`event`) | Name, date and time | Included · AI, ngày trước khi bắt đầu · Social |
| Hiring (`hiring`) | Position, how to apply | Included · AI · Social |
| New service / price (`new_service_price`) | Service, price, starts on | Included · AI, hỏi "update profile?" · Social |
| Change upcoming post (`change_upcoming`) | Pick post, what to change | Free (dưới 24h → Support) · Social · Social |
| Fix a posted post (`fix_posted`) | Pick post, what is wrong | Free extra · Social · Social |
| Take down a post (`take_down`) | Pick post, channels | Removal (Module 10) · Social · không cần duyệt |
| Post my photos (`post_photos`) | Photos | Included · AI · Social. Consent trước (E4) |
| Logo / Cover (`logo_cover`) | Logo hoặc cover, what to change | Theo package · Designer (Design job, item 37) · customer. New logo: Growth / Ultra 1 lần khi chưa có; Starter = lấy từ biển hiệu, hoặc Upgrade |
| Something else (`other`) | Free text | AI đọc thành 1 loại ở trên. Không chắc → Check AI read (AE) |

Mỗi chip có thêm ô "Anything else?" và Add photos. Cancel plan **không** phải chip. — `Spec V2.35 §6 Data and states`

**Trạng thái request** — `Spec V2.35 §6 Data and states`
| State | Nghĩa |
|---|---|
| New | Vừa nhận |
| Checking | Đang đọc và kiểm tra |
| Waiting customer | Chờ info, payment hoặc approval |
| In work | Social đang làm |
| In QC | Đang kiểm tra (Module 9) |
| Scheduled | Chờ giờ đăng |
| Done | Mọi item done hoặc cancelled |
| Side exits | Cancelled · Declined · Closed (no answer) · Routed |

**Các phần của ticket** — `Spec V2.35 §6 Data and states`
| Phần | Quy tắc |
|---|---|
| Assignee | AE phụ trách tới khi xong. Mặc định: AE của salon. CRM ticket có ghi tên người → người đó. AE của salon, Manager, Admin chuyển được (có log). |
| Priority | Urgent / High / Normal / Low. Code đặt trước: closure → Urgent; rush hoặc dưới 48h → High; còn lại Normal. Đổi Priority → các Work queue item đang mở đổi theo. |
| Customer needs it | Ngày khách yêu cầu. Code dùng cho rush, priority, ngày đăng. Team không đổi. |
| Team due | Deadline nội bộ, không bao giờ hiện cho khách. Mặc định = ngày của khách; Reset đưa về mặc định. Kéo theo design job và Request work đang mở. |
| Comments | Chỉ team. Sửa/xóa comment của mình. @name rung chuông người đó. Thay cho internal note. |
| Sub-tasks | Mỗi item một sub-task: design job (designer) · post (Social của salon, tiến độ) · việc khác (ai giữ). Mỗi sub-task liệt kê bước còn mở và ai giữ. |
| Stuck | In work 30+ phút mà không có post, design job hoặc item mở → "Stuck · nobody has it". ROUTE AGAIN khi ngày của khách chưa qua. |
| Following | Dưới Work queue của AE: request đang mở của họ và ai giữ từng bước (Module 8). |

**Check khi Send / Submit** — `Spec V2.35 §6 Data and states`
| Check | Không đạt thì |
|---|---|
| Type rõ | Hỏi khách, hoặc AE |
| Required facts đủ | Hỏi trên màn hình |
| Ngày hợp lệ, ngày tương đối → ngày chính xác | Xác nhận trước khi gửi |
| Timing | Dưới 48h → rush +$15. Dưới 2h → hiện giờ thực |
| Class + price (Module 3 code) | Hiện kết quả và giá |
| Trùng request gần đây | Đề nghị merge (xem Điểm cần QA xác nhận #1) |
| Promo price khác GoBooking / POS price | Cảnh báo |
| Nội dung rủi ro (health claims, brand khác, nhạy cảm) | Social review |
| Slot đã có, salon paused, plan hết hạn, không phải social request | Hiện và chuyển hướng |

**Kết quả → chuyển tới** — `Spec V2.35 §6 Data and states`
| Result | Chuyển tới |
|---|---|
| Included | Social queue |
| Free extra, lần 1–2 trong tháng | Social. Urgent notice → fast lane |
| Free extra, lần 3+ | AE thêm lý do (R11) |
| Add-on | Khách trả bằng credit/card (R5, R8) hoặc "AE · by phone", rồi Social |
| Upgrade | Message + AE lead |
| Not supported | Message |
| No rule fits | Manager (R12) |
| Included, không còn plan post để nhường | Social item 17 "Choose a day" (Module 6) |
| Pause, Take down | Module 10 |
| Name, address, phone · "Never …" | E2 · P3 (Module 2) |
| Booking / POS issue | CRM ticket sang team đó |
| Cancel plan, Complaint | AE Work queue |

**Hủy theo giai đoạn** — `Spec V2.35 §6 Data and states`
| Giai đoạn | Cách · tiền |
|---|---|
| Not started | Khách 1 tap, không tính quota · Credit hoàn 100% tự động |
| Work started | Lý do + note hoặc call, tạm dừng việc, AE xác nhận (T10) · Mặc định không hoàn. Lỗi do mình → hoàn. Goodwill → Manager |
| Waiting approval | Don't post = cancelled, không tính · Không hoàn |
| Scheduled | Đến 24h trước giờ đăng. Sau đó → Support · Không hoàn |
| Posted | Không phải cancel → Take down · Vẫn tính là delivered |

**Thiếu thông tin (phía AE)** — `Spec V2.35 §6 Data and states`
| Mốc | AE |
|---|---|
| Day 0 | Item "Contact customer · info missing": gọi hoặc nhắn |
| Day 1 (24h) | Reminder. OVERDUE nếu chưa log liên hệ |
| Day 2 (48h) | Alert "closes in 24h" |
| Day 3 (72h) | Được báo đã đóng (auto-closed, không tính tiền). CRM event Closed |

**SLA** — `Spec V2.35 §6 Data and states`
| Trường hợp | Mục tiêu |
|---|---|
| Business hours | Mon–Fri 9:00–18:00 Houston time (CT). "To confirm" |
| Urgent notice trong giờ | Social fast lane, đăng trong 4 business hours |
| Rush dưới 48h | Theo ngày cần |
| Normal | Theo plan |
| Needs Manager · cancel plan call | 1 business day |
| Extra unpaid | Vào tab AE sau 24h. Auto-closed sau 7 ngày, báo khách |

## Quy tắc nghiệp vụ (desktop)
| ID | Quy tắc | Nguồn |
|---|---|---|
| REQ-BR-01 | App, AE form, CRM và chat dùng chung 1 pipeline và 1 request object. | `Spec V2.35 §6 BR-01` |
| REQ-BR-02 | Luôn log Source, "on behalf of" và contact method. | `Spec V2.35 §6 BR-02` |
| REQ-BR-03 | Field của chip chỉ được code kiểm tra, không tốn AI. | `Spec V2.35 §6 BR-03` |
| REQ-BR-04 | Việc Social tự khởi tạo (thay ảnh, sửa lỗi) là Work queue task (Module 8), không phải request. | `Spec V2.35 §6 BR-04` |
| REQ-BR-05 | Nhiều yêu cầu trong 1 tin → tách thành nhiều item, mỗi item route riêng. Khách thấy 1 card. | `Spec V2.35 §6 BR-05` |
| REQ-BR-07 | Thiếu required fact → chặn gửi. Không đoán. | `Spec V2.35 §6 BR-07` |
| REQ-BR-08 | Khách bấm "Send as is" → AE nhận item "Check AI read" (Module 3 R3). (Kích hoạt từ app; kết quả thấy trên desktop.) | `Spec V2.35 §6 BR-08` |
| REQ-BR-09 | AE form không Submit được khi còn ✕. Được Save draft. | `Spec V2.35 §6 BR-09` |
| REQ-BR-10 | AE form: dòng "AI isn't sure" có nút GOT IT (AE đã đọc, sửa facts hoặc đã hỏi). Dòng chuyển sang checked và được log. | `Spec V2.35 §6 BR-10` |
| REQ-BR-11 | Rush dưới 48h: trên AE form, RUSH FEE $15 là switch, mặc định bật. Tắt → phải chọn lý do: Customer doesn't need it fast (không phí, ngày thường) hoặc Our delay (không phí, vẫn đúng hạn, bắt buộc nhập lý do). Giá vẫn do code đặt. | `Spec V2.35 §6 BR-11` |
| REQ-BR-12 | Social chỉ nhận item đủ facts, có class và đã thanh toán. | `Spec V2.35 §6 BR-12` |
| REQ-BR-13 | Post từ request luôn được người duyệt. QC Passed vẫn tới Social dạng item 18, kể cả khi bật auto-approve (Module 9). | `Spec V2.35 §6 BR-13` |
| REQ-BR-14 | Choose a day: Replace this post · hoặc Add as free extra (kèm lý do). Người chọn được: Social · Designer · Manager · Admin hoặc AE / backup AE của salon. | `Spec V2.35 §6 BR-14` |
| REQ-BR-15 | Request sạch không bao giờ tạo AE task. | `Spec V2.35 §6 BR-15` |
| REQ-BR-16 | Request là ticket cha; mỗi item là sub-task. Một AE (Assignee) theo tới khi xong. | `Spec V2.35 §6 BR-16` |
| REQ-BR-17 | Hai ngày: Customer needs it (ngày của khách) và Team due (deadline team). Đổi Team due **không bao giờ** dời ngày đăng hay thời gian chờ khách. | `Spec V2.35 §6 BR-17` |
| REQ-BR-18 | Item stuck được tính khi mở trang (không có job quét). Route again chỉ khi ngày của khách chưa qua; sau đó chỉ Cancel. | `Spec V2.35 §6 BR-18` |
| REQ-BR-19 | Requests list mở sẵn My salons · open với AE hoặc Social; All cách 1 lần bấm. Manager và Admin thấy All. | `Spec V2.35 §6 BR-19` |
| REQ-BR-20 | Facts chỉ đổi bằng phiên bản mới (ai, khi nào, nguồn, trước → sau). | `Spec V2.35 §6 BR-20` |
| REQ-BR-21 | Code tính lại class và price mỗi khi facts đổi, có "Why this result?" hiển thị. | `Spec V2.35 §6 BR-21` |
| REQ-BR-26 | Urgent notice tự đăng ngoài giờ: Social kiểm tra lại ngày làm việc kế tiếp. Sai → sửa miễn phí, báo khách. | `Spec V2.35 §6 BR-26` |
| REQ-BR-27 | Urgent notice không qua AI check → không đăng, không hứa giờ. URGENT item cho AE + Social, đứng đầu danh sách khi bắt đầu ngày. | `Spec V2.35 §6 BR-27` |
| REQ-BR-28 | Tối đa 2 auto notice / salon / ngày. Mỗi cái tính là 1 Free extra. | `Spec V2.35 §6 BR-28` |
| REQ-BR-29 | Request hủy theo giai đoạn (bảng hủy). Tiền hoàn về credit và được log. | `Spec V2.35 §6 BR-29` |
| REQ-BR-30 | Cancel my plan: lý do + note hoặc call. AE luôn gọi trong 1 business day. Có đề nghị Pause. | `Spec V2.35 §6 BR-30` |
| REQ-BR-31 | Khi hủy plan: Hold all, asset ẩn theo điều khoản (Module 5). Refund/credit theo chính sách tài chính ("open"). | `Spec V2.35 §6 BR-31` |
| REQ-BR-32 | Mọi request có 1 CRM ticket. CRM ticket giữ ID trên request; request từ app hoặc AE tạo ticket. | `Spec V2.35 §6 BR-32` |
| REQ-BR-33 | Chỉ sync event có ý nghĩa: created · items split · waiting customer · paid · work started · waiting approval · scheduled · posted · cancel asked · cancelled (refund) · closed · needs Manager · cancel plan asked. | `Spec V2.35 §6 BR-33` |
| REQ-BR-34 | Mỗi event mang Salon ID, Request ID, CRM Ticket ID, Item ID, status, time, actor, summary. | `Spec V2.35 §6 BR-34` |
| REQ-BR-36 | AE: tạo on behalf, sửa facts (có phiên bản), xác nhận hủy, hoàn credit (lỗi do mình), log call. | `Spec V2.35 §6 BR-36` |
| REQ-BR-37 | Social: xem · internal notes · work status. Không đổi được class/price. Requests không có trong sidebar Social; Social mở request từ post đang làm (Q2 › From request) · chỉ xem. | `Spec V2.35 §6 BR-37` |
| REQ-BR-38 | Manager: mọi thứ, thêm goodwill refund và override. | `Spec V2.35 §6 BR-38` |
| REQ-BR-40 | AE chỉ được báo exception (4 tab Module 3) và follow-up T10. | `Spec V2.35 §6 BR-40` |
| REQ-BR-41 | Social: báo việc mới trong Work queue; urgent notice báo dạng urgent. Manager: Needs Manager, goodwill refund. | `Spec V2.35 §6 BR-41` |
| REQ-BR-42 | Request được cập nhật → chuông cho Assignee (AE) và Social của salon, **không** cho người vừa sửa. @mention trong comment → chuông người đó. | `Spec V2.35 §6 BR-42` |
| REQ-BR-45 | Không hỏi, đọc hay lưu chủng tộc, sắc tộc, màu da. | `Spec V2.35 §6 BR-45` |

## Ngoại lệ cần test
| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| REQ-EC-02 | Nhiều yêu cầu trong 1 tin | Tách item. 1 card. | `Spec V2.35 §6 EC-02` |
| REQ-EC-03 | Cùng request 2 lần trong 24h | Merge. Giữ log. | `Spec V2.35 §6 EC-03` |
| REQ-EC-04 | Khách gửi AE qua Messenger, SMS, email | AE log ở T7 hoặc CRM. Giữ Source. | `Spec V2.35 §6 EC-04` |
| REQ-EC-06 | Gõ sai, tiếng lóng, trộn ngôn ngữ | AI đọc. Không chắc → "Check AI read". | `Spec V2.35 §6 EC-06` |
| REQ-EC-07 | Không phải social (booking, POS) | CRM ticket sang team đó. | `Spec V2.35 §6 EC-07` |
| REQ-EC-09 | Ngày tương đối | Đổi thành ngày chính xác, xác nhận trước khi gửi. | `Spec V2.35 §6 EC-09` |
| REQ-EC-10 | Ngày quá khứ hoặc không hợp lệ | Chặn. Hỏi lại. | `Spec V2.35 §6 EC-10` |
| REQ-EC-12 | Promo price khác POS price | Cảnh báo. QC kiểm tra. | `Spec V2.35 §6 EC-12` |
| REQ-EC-15 | Nội dung rủi ro | Social review. Có thể bị Declined. | `Spec V2.35 §6 EC-15` |
| REQ-EC-16 | Logo/hình của brand khác | Mặc định không dùng. | `Spec V2.35 §6 EC-16` |
| REQ-EC-17 | Hết quota | Tháng sau, trả thêm, hoặc upgrade. | `Spec V2.35 §6 EC-17` |
| REQ-EC-18 | Cần trong dưới 48h | +$15 rush (switch trên AE form). Tắt: khách không cần gấp, hoặc lỗi do mình (kèm lý do). | `Spec V2.35 §6 EC-18` |
| REQ-EC-19 | Item In work mà không ai giữ | "Stuck · nobody has it" trên request; đứng đầu Following của AE. Route again, hoặc Cancel khi ngày đã qua. | `Spec V2.35 §6 EC-19` |
| REQ-EC-22 | Extra chưa trả quá 24h | Vào tab AE. | `Spec V2.35 §6 EC-22` |
| REQ-EC-23 | Extra chưa trả 7 ngày | Auto-closed. Báo khách. | `Spec V2.35 §6 EC-23` |
| REQ-EC-24 | Card bị từ chối | R10 và 1 AE task. | `Spec V2.35 §6 EC-24` |
| REQ-EC-25 | Free extra lần 3+ trong tháng | AE thêm lý do (R11). | `Spec V2.35 §6 EC-25` |
| REQ-EC-26 | Chỉ package cao hơn mới có | Upgrade lead. | `Spec V2.35 §6 EC-26` |
| REQ-EC-27 | Không rule nào khớp | Manager (R12). | `Spec V2.35 §6 EC-27` |
| REQ-EC-28 | Khách xin giảm giá hoặc làm miễn phí | Manager. | `Spec V2.35 §6 EC-28` |
| REQ-EC-29 | Plan hết hạn | Nhận và giữ. AE task. | `Spec V2.35 §6 EC-29` |
| REQ-EC-30 | Salon paused | Nhận. Đăng sau khi resume. Notice vẫn đăng. | `Spec V2.35 §6 EC-30` |
| REQ-EC-31 | Slot hôm nay đã dùng | Urgent đi trước. Plan post dời đi. | `Spec V2.35 §6 EC-31` |
| REQ-EC-33 | Yêu cầu giờ chính xác | Giữ nếu slot còn trống. | `Spec V2.35 §6 EC-33` |
| REQ-EC-36 | Sửa trong lúc đang làm | Phiên bản mới. Tính lại giá nếu class đổi. | `Spec V2.35 §6 EC-36` |
| REQ-EC-37 | Poster không được duyệt trong 48h | Manager (Module 9). | `Spec V2.35 §6 EC-37` |
| REQ-EC-38 | Sửa poster | 2 lần miễn phí. Lần 3+ → AE. | `Spec V2.35 §6 EC-38` |
| REQ-EC-39 | Khách từ chối extra | Không rush, hoặc đóng. | `Spec V2.35 §6 EC-39` |
| REQ-EC-40 | Khách hủy request | Theo giai đoạn (bảng hủy). | `Spec V2.35 §6 EC-40` |
| REQ-EC-41 | Khách hủy plan | T6, sau đó AE gọi (item Cancel plan ở T10). | `Spec V2.35 §6 EC-41`, `§6 Screens T10` |
| REQ-EC-42 | Complaint | Luôn tới AE. | `Spec V2.35 §6 EC-42` |
| REQ-EC-45 | Ảnh Internet hoặc của salon khác | Chỉ làm tham khảo. | `Spec V2.35 §6 EC-45` |
| REQ-EC-46 | PDF menu, link Canva hoặc Drive | Chấp nhận. Link private → xin quyền truy cập. | `Spec V2.35 §6 EC-46` |
| REQ-EC-47 | Video quá dài hoặc sai định dạng | Tự chuyển đổi. Social cắt. | `Spec V2.35 §6 EC-47` |
| REQ-EC-48 | CRM ticket trùng request từ app | Khớp và merge. | `Spec V2.35 §6 EC-48` |
| REQ-EC-49 | CRM ticket không có Salon ID | Không tạo request. AE đặt salon. | `Spec V2.35 §6 EC-49` |
| REQ-EC-50 | CRM down | Xếp hàng và thử lại. | `Spec V2.35 §6 EC-50` |
| REQ-EC-51 | AE đóng CRM ticket sớm | Cảnh báo. | `Spec V2.35 §6 EC-51` |
| REQ-EC-52 | Multi-location | Chọn 1 location hoặc tất cả. Mỗi nơi tính riêng. | `Spec V2.35 §6 EC-52` |
| REQ-EC-53 | Salon bị bán | Theo rule Module 2 (M2-10). | `Spec V2.35 §6 EC-53` |
| REQ-EC-54 | 20+ request trong 1 ngày | Trùng chắc chắn thì merge. AE review. | `Spec V2.35 §6 EC-54` |
| REQ-EC-56 | Thiếu info, khách không trả lời | Hỏi trong app, AE liên hệ trực tiếp. Alert day 0–2 cho cả hai. Auto-closed day 3. Send again điền sẵn. | `Spec V2.35 §6 EC-56` |
| REQ-EC-58 | Notice ngoài giờ không qua AI check | Chờ team. Không hứa giờ. AE + Social kiểm tra đầu ngày. | `Spec V2.35 §6 EC-58` |
| REQ-EC-59 | Phát hiện lỗi trong notice đã tự đăng | Social sửa miễn phí. Báo khách. | `Spec V2.35 §6 EC-59` |

## Tiêu chí chấp nhận
| ID | Tiêu chí | Nguồn |
|---|---|---|
| REQ-AC-01 | Customer app, AE form, CRM và chat dùng 1 pipeline, 1 request object. | `Spec V2.35 §6 AC-01` |
| REQ-AC-02 | Field chip chỉ do code. AI chạy 1 lần mỗi lần Send để check. | `Spec V2.35 §6 AC-02` |
| REQ-AC-03 | Facts thiếu/không rõ được hỏi trước khi submit (khách trên màn hình, AE trên form). Không đoán. | `Spec V2.35 §6 AC-03` |
| REQ-AC-04 | Social chỉ nhận request đủ facts, có class và đã thanh toán (nếu có). | `Spec V2.35 §6 AC-04` |
| REQ-AC-05 | Class và price luôn từ code Module 3, có trace hiển thị. | `Spec V2.35 §6 AC-05` |
| REQ-AC-06 | 1 tin nhiều yêu cầu → nhiều item. Trùng → merge có log. | `Spec V2.35 §6 AC-06` |
| REQ-AC-08 | Hủy theo bảng giai đoạn. Hoàn về credit và có log. | `Spec V2.35 §6 AC-08` |
| REQ-AC-09 | Cancel plan luôn dẫn tới AE call. Có đề nghị Pause. | `Spec V2.35 §6 AC-09` |
| REQ-AC-10 | AE chỉ được báo exception và follow-up. Request sạch không tạo AE task. | `Spec V2.35 §6 AC-10` |
| REQ-AC-11 | Mọi request có CRM ticket. Chỉ sync event có ý nghĩa. | `Spec V2.35 §6 AC-11` |
| REQ-AC-12 | Mọi thay đổi có phiên bản: actor, time, source, trước → sau. | `Spec V2.35 §6 AC-12` |
| REQ-AC-13 | Không hỏi, đọc, lưu chủng tộc, sắc tộc, màu da. | `Spec V2.35 §6 AC-13` |
| REQ-AC-14 | Mọi request có 1 Assignee (AE), Priority do code đặt trước, và Team due tách khỏi ngày của khách. | `Spec V2.35 §6 AC-14` |
| REQ-AC-15 | Mỗi item hiện dạng sub-task kèm người giữ. Item stuck hiện Route again. | `Spec V2.35 §6 AC-15` |
| REQ-AC-16 | Cập nhật request tới Assignee và Social của salon. Comment chỉ team thấy. | `Spec V2.35 §6 AC-16` |

## Liên quan tới module khác
- **M3 Package / Service Rules:** class + price do code Module 3 tính; các màn R3 (Work queue › Requests), R11 (Free extra reason), R12 (Needs Manager); "Check AI read" theo M3 R3. — `Spec V2.35 §6 Roles`, `§6 BR-08`, `§6 BR-21`, `§6 Data and states (Result)`
- **M5 Asset Library:** check ảnh đính kèm (consent, quality, child, internet photo) theo tag_asset; khi hủy plan, asset ẩn theo điều khoản. — `Spec V2.35 §6 AI-03`, `§6 BR-31`
- **M6 Content Plan:** item 17 "Choose a day" khi không còn plan post để nhường. — `Spec V2.35 §6 Data and states (Result)`, `§6 BR-14`
- **M8 Work Queue (`@mod-work-queue`):** follow-up AE (T10), Following, task do Social tự tạo. — `Spec V2.35 §6 BR-04`, `§6 Data and states (Following)`, `§6 Screens T10`
- **M9 QC + Approval:** In QC, item 18 (người duyệt post request), Q2 › From request, change dưới 24h, poster 48h → Manager. — `Spec V2.35 §6 BR-13`, `§6 BR-37`, `§6 EC-37`
- **M10 Schedule + Publish:** Pause, Take down, Removal. — `Spec V2.35 §6 Data and states (Result, Chip Take down)`
- **M2 Salon Profile (`@mod-salon-profile`):** Name/address/phone → E2; "Never …" → P3; salon bán → M2-10. — `Spec V2.35 §6 Data and states (Result)`, `§6 EC-53`
- **M7 Create:** design job (item 37) cho Poster / Logo / Cover. — `Spec V2.35 §6 Data and states (Type)`

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Phiên bản mục cũ hơn Change Log:** mục spec ghi `DETAILED V1.5`, Change Log nhắc **M4 V1.6** và **M4 V1.7** → nội dung chi tiết có thể chưa cập nhật. Các thay đổi liên quan desktop:
   - Post on (ngày tùy chọn) cho Post my photos và Hiring = Customer needs it, post đăng đúng ngày đó · Add photos nằm cùng lời khách, mọi item tạo post mới dùng các ảnh đó · AE form ghi Sub-request 1, 2 …, "A post we made" gọn sau 1 dòng. — `Spec V2.35 Change Log V2.23`
   - Check 6 thay cho "duplicate → offer merge": ảnh đã nằm trong post chưa đăng → thay vào chỗ đó · ảnh đã đăng trong 60 ngày → hiện · post cùng loại của request khác → Use that post (mặc định) / Make a new one · request mở cùng loại (14 ngày) → hiện kèm link · dưới 24h chỉ hiện. **Mâu thuẫn** với bảng Check ("Duplicate → Offer to merge") và EC-03 / AC-06 ("merged"). — `Spec V2.35 Change Log V2.23`
   - Poster / Flyer là design job: Social của salon làm từ poster template (hoặc upload), hoặc giao designer; AE cho khách xem; khách OK → thành poster của salon và 1 post trong plan đúng ngày. Mọi sub-task mở ra được một thứ gì đó. **Khác** bảng Type ("made by Designer"). — `Spec V2.35 Change Log V2.31`
   - Mọi Work queue item mới rung chuông người giữ (1 lần/item, không rung người tạo). — `Spec V2.35 Change Log V2.31`
   - Poster khó chỉ cần assign cho designer. — `Spec V2.35 Change Log V2.32`
2. **CRM ticket "Still to build":** Change Log V2.20 ghi "every request as a CRM ticket (M4)" là spec đi trước app → REQ-BR-32..34, REQ-AC-11, REQ-EC-48..51, T10 "CRM sync failed" có test được trên DEV chưa? — `Spec V2.35 Change Log V2.20`
3. AI-02 (check hints: duplicate, Don't post, permanent, promo price, risky) ghi "Not built yet" → REQ-EC-12, REQ-EC-15 và các dòng check tương ứng có nằm trong phạm vi test không? — `Spec V2.35 §6 AI-02`
4. Luồng urgent notice ngoài giờ (AI-04 "Not built yet") → REQ-BR-26..28, REQ-EC-58, REQ-EC-59, T10 "After-hours notice failed" có test được không? — `Spec V2.35 §6 AI-04`
5. Business hours "Mon–Fri 9:00–18:00 Houston time (CT)" còn ghi "To confirm". — `Spec V2.35 §6 Data and states (SLA)`
6. Social: REQ-BR-37 nói "view only" và Requests không có trong sidebar, nhưng REQ-BR-19 nói Requests list mở sẵn My salons · open "for an AE or Social"; đồng thời Social được thêm internal note / work status, còn Comments "Replaces the internal note". Social có vào T9 không, và được làm gì trên T8?
7. Vai trò Admin không có trong bảng Roles; ngoài chuyển Assignee, Choose a day, xem All — Admin có quyền như Manager (override, goodwill refund…) không?
8. Designer: không có trong bảng Roles / sidebar (s17). Designer xem T8 / sub-task design job bằng màn hình nào?
9. Ai được sửa Priority và Team due (AE, Manager, Admin?) — spec chỉ nói code đặt Priority trước và "Reset" Team due.
10. Danh sách "A request keeps" / "An item keeps" bị cắt vụn (vd. "Created by" / "name, role"; "Cancel info" / "stage, reason, refund") → cần xác nhận đúng danh sách field.
11. Promo / Sale: "approved by Social + customer (48h → Manager)" — 48h tính từ lúc nào, và ai làm gì?
12. REQ-BR-31: refund/credit khi hủy plan theo chính sách tài chính còn "open".
13. Màn hình T9/T8/T10: s17 nói "request missing facts → R3" (M3) trong khi T10 có "Contact customer (day x of 3)" và M8 có W3 "Request review · info missing" — item thiếu info mở màn hình nào?

## Task đã test (Done)
| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
