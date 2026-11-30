# Module: Package / Service Rules · tag `@mod-package-rules`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s05-module-3-package-service-rules.md](../../spec/sections/s05-module-3-package-service-rules.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> Module này **thay cho** module cũ "Plan & Usage" (`@mod-plan-usage`); màn hình R2 vẫn tên "Plan & usage".

## Mục đích
Quy định mỗi package (Starter, Growth, Ultra) được gì mỗi tháng, cái gì miễn phí, cái gì tính thêm tiền. Hệ thống tự tính để không ai phải nhớ, và khách luôn biết giá trước khi đồng ý (`Spec V2.35 §5 Goal`). Class, giá, quota, số ngày và số tính theo tỷ lệ luôn do code tính, AI chỉ đọc request thành dữ kiện (`Spec V2.35 §5 What the AI does`).

## Phạm vi test (desktop)
| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| R3 | Work queue › Requests: 4 tab ngoại lệ, CONFIRM / FIX, bulk confirm, "Why this result?" | AE | `Spec V2.35 §5 Screens`, `spec/screens.md` mục 3 |
| R11 | Free extra reason: MARK FREE EXTRA, CHARGE AS ADD-ON, SEND TO MANAGER | AE | `Spec V2.35 §5 Screens` |
| R2 | Plan & usage (tab trong salon profile): dates, usage bars, ledgers, credit, Needs action, CHANGE, KEEP, GIFT A POST | AE · Social · Manager | `Spec V2.35 §5 Screens` |
| R12 | Needs Manager: FREE (reason), CHARGE (config price), DECLINE, kèm message cho khách | Manager | `Spec V2.35 §5 Screens` |
| R1 | Package config: matrix, add-ons, timing and limits, credit, versions | Admin · Manager | `Spec V2.35 §5 Screens` |

**Ngoài phạm vi (Customer · Social App):** R0a, R4, R7, R5, R8, R6, R9, R10, R0b — và các quy tắc chỉ thuộc app: BR-33, BR-41, BR-42, EC-19, EC-20, EC-33, AC-09.
**Không kiểm tra được qua UI (chính sách / bộ phận khác):** BR-44, BR-45, EC-23.

## Vai trò & quyền (desktop)
| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| AE | Chỉ xử lý ngoại lệ: sửa dữ kiện AI chưa chắc; ghi lý do cho free extra thứ 3+; gọi về extra chưa trả và upgrade lead; nạp credit khi khách đồng ý (log lại); tặng tối đa 2 post/tháng/salon (AE của salon: chính hoặc backup) | Tặng post thứ 3 trong tháng; tặng credit (cần Manager); tính tiền từ R3; sửa config | `Spec V2.35 §5 Roles`, `§5 BR-37`, `§5 BR-46`, `§5 BR-56`, `§5 EC-39` |
| Social | Đọc quota trong plan, Create và QC | Không bao giờ đặt class hay giá | `Spec V2.35 §5 Roles` |
| Manager | Needs Manager; free extra không phải force majeure; pause quá 14 ngày; đổi package (cho tới khi CRM gửi sang); tặng post không giới hạn; tặng credit; sửa config (R1) | — | `Spec V2.35 §5 Roles`, `§5 BR-03`, `§5 BR-48` |
| Admin | Sửa package config cùng Manager (R1); đổi package; tặng post (không giới hạn) | — | `Spec V2.35 §5 Roles`, `§5 BR-03`, `§5 BR-48` |
| AI (hệ thống) | Đọc request thành dữ kiện (type, ngày cần, offer, rush) và nói mình có chắc không | Không bao giờ đặt class hay giá | `Spec V2.35 §5 Roles` |

## Dữ liệu & trạng thái
**Package** (`Spec V2.35 §5 Data and states`)

| Package | Mỗi tháng |
|---|---|
| Starter $49 | GBP · FB · IG · Web. 8 unique posts = 32 publications. Không có video của package (video khách tự edit thì được). Không có AI photo edits. Custom logo add-on $150. Basic reporting |
| Growth $199 | 4 kênh như trên. 12 unique posts = 48 publications + 8 video publications (4 videos × FB/IG) = 56. 20 AI photo edits. Custom logo add-on $150. Advanced reporting |
| Ultra $399 | + YouTube Shorts và TikTok cho video. 12 unique posts = 48 publications + 32 video publications (8 videos × 4 kênh) = 80. 30 AI photo edits. 1 custom logo included. Full reporting |

**Add-on** (`Spec V2.35 §5 Data and states`): Rush (<48h) +$15 trên class, miễn phí nếu chậm do mình · Extra photo edit $30 (unit not final) · Extra video $30 normal / $50 hybrid · Custom logo $150 cho Starter và Growth, Ultra 1 included/account · Setup $499, miễn phí khi trả trước 12 tháng.

**Class của request** — kiểm tra theo thứ tự, khớp cái đầu tiên thì dừng (`Spec V2.35 §5 Data and states`, `§5 BR-26`)

| # | Class | Khi nào |
|---|---|---|
| 1 | Not supported | Dịch vụ không cung cấp (ads, trả lời DM…) |
| 2 | Included | Có trong package và còn quota |
| 3 | Free extra | Thông báo bất ngờ hoặc sửa bài đã đăng. Miễn phí, không tính quota (khách thấy "Included") |
| 4 | Add-on | Có giá trong config. Trả bằng credit (hoặc card once) sau khi khách đồng ý |
| 5 | Upgrade | Chỉ có ở package cao hơn. Lead chuyển AE |
| 6 | Needs Manager | Không có quy tắc nào khớp |

**Giới hạn** (`Spec V2.35 §5 Data and states`)

| Giới hạn | Giá trị |
|---|---|
| Posts a day | Tối đa 1/kênh. Urgent notice và frozen post được duyệt đặt lại: tối đa 2 |
| Free extra | Không giới hạn cứng. Từ cái thứ 3 trong tháng, AE ghi lý do |
| Don't post replacements | Tối đa 2 miễn phí/tháng. Quá 2: không bù |
| Gifted posts | AE: tối đa 2/tháng/salon (tính mọi người tặng, không tính post đã gỡ). Manager / Admin: không giới hạn |
| Pause | Tối đa 14 ngày không cần Manager |
| Renewal reminders | 30 và 7 ngày trước khi hết kỳ |
| Credit | Gói $50 / $100 / $150. Cảnh báo dưới $30. Auto top-up $50 (opt-in, mặc định off). Auto-use tới $15 (opt-in). Không hết hạn |

**Bản ghi** (`Spec V2.35 §5 Data and states`)

| Record | Lưu gì |
|---|---|
| PackageConfig | Theo package: price, channels, posts, publications, videos, edit cap, review/inspiration post, logo, reporting, max posts a day. Version + effective from |
| SalonEntitlement | Ảnh chụp theo salon theo tháng: package, add-ons, config version, quotas, catch-up items |
| UsageLedger | Chỉ ghi thêm (append-only): date, post, type, channel, cách tính (unique / publication / edit / free extra / gift / early start / 0), reason |
| CreditLedger | Append-only: date, item hoặc post, amount (+/−), balance, method (credit / card once / top-up), who |
| PackageChange | From → to, up/down, date, tháng áp dụng, status (applied / scheduled / cancelled), posts added, posts with no free day, reason, who |
| GiftedPost | Salon, plan slot, month, given by + role, reason. Khi gỡ: when, by whom, why |

## Quy tắc nghiệp vụ (desktop)
| ID | Quy tắc | Nguồn |
|---|---|---|
| PR-BR-01 | Quy tắc package chỉ nằm trong config có phiên bản. Không hard-code số trên màn hình | `Spec V2.35 §5 BR-01` |
| PR-BR-02 | Đổi config = phiên bản mới, áp dụng từ tháng sau. Tháng đang chạy giữ snapshot | `Spec V2.35 §5 BR-02` |
| PR-BR-03 | Chỉ Admin và Manager sửa config (R1) | `Spec V2.35 §5 BR-03` |
| PR-BR-04 | Join (paid) date và official start date lấy từ CRM. Start thường là ngày 1 | `Spec V2.35 §5 BR-04` |
| PR-BR-05 | Hiện tại: join ≤ ngày 15 → ngày 1 tháng sau; sau ngày 15 → ngày 1 của tháng sau nữa (spec ghi "to confirm with Sales/Billing") | `Spec V2.35 §5 BR-05` |
| PR-BR-06 | Một cycle = một tháng dương lịch, tính từ official start | `Spec V2.35 §5 BR-06` |
| PR-BR-07 | Paid term tối thiểu 3 tháng. Trả trước 12 tháng = miễn phí setup + bonus months (mỗi tháng quota bình thường) | `Spec V2.35 §5 BR-07` |
| PR-BR-08 | Nhắc 30 và 7 ngày trước khi hết kỳ, gửi khách và AE | `Spec V2.35 §5 BR-08` |
| PR-BR-09 | Hết kỳ, không gia hạn → Hold all (pause Module 10, reason Renewal) + AE task. Gia hạn thì chạy lại | `Spec V2.35 §5 BR-09` |
| PR-BR-10 | Setup sẵn sàng (channels, logo + cover, info đã xác nhận) trước official start → plan có thể bắt đầu sớm | `Spec V2.35 §5 BR-10` |
| PR-BR-11 | Early start: chỉ post ảnh, không video, theo nhịp tuần (posts/tháng ÷ 4) cho số tuần còn lại. Không tính quota | `Spec V2.35 §5 BR-11` |
| PR-BR-12 | Ảnh khách được edit vào các post early start; ảnh còn lại được lưu (câu báo khách nằm trên app) | `Spec V2.35 §5 BR-12` |
| PR-BR-13 | Urgent hoặc closure post trong thời gian setup = Free extra | `Spec V2.35 §5 BR-13` |
| PR-BR-14 | Một unique post tính 1 lần khi đăng trên ít nhất 1 kênh. Mỗi kênh đăng = 1 publication | `Spec V2.35 §5 BR-14` |
| PR-BR-15 | Scheduled, held, failed, cancelled = chưa giao (not delivered) | `Spec V2.35 §5 BR-15` |
| PR-BR-16 | Promo, poster, ảnh khách, video khách edit là unique posts tính trong quota | `Spec V2.35 §5 BR-16` |
| PR-BR-17 | Gỡ sau khi đăng theo yêu cầu khách = vẫn tính đã giao. Đăng lại do lỗi của mình không tính lại | `Spec V2.35 §5 BR-17` |
| PR-BR-18 | AI photo edits tính vào cap. Auto crop và resize theo nền tảng miễn phí | `Spec V2.35 §5 BR-18` |
| PR-BR-19 | Free extra và post early start được log nhưng không tính | `Spec V2.35 §5 BR-19` |
| PR-BR-20 | Usage ledger chỉ ghi thêm. Sửa sai = dòng mới, không bao giờ sửa dòng cũ | `Spec V2.35 §5 BR-20` |
| PR-BR-21 | Post bị trễ (lỗi, pause ≤14 ngày) vào slot trống kế tiếp trong cùng tháng, vẫn giữ tối đa 1/ngày/kênh | `Spec V2.35 §5 BR-21` |
| PR-BR-22 | Hết slot → những ngày đầu tháng sau, tính cho tháng cũ | `Spec V2.35 §5 BR-22` |
| PR-BR-23 | Khách Don't post một plan post có lý do → tối đa 2 bản thay miễn phí/tháng (Module 6). Quá 2 → không bù | `Spec V2.35 §5 BR-23` |
| PR-BR-24 | Request Included bị hủy sau khi đã vào plan → trả lại quota; catch-up thêm 1 plan post | `Spec V2.35 §5 BR-24` |
| PR-BR-25 | Pause quá 14 ngày → Manager quyết định | `Spec V2.35 §5 BR-25` |
| PR-BR-26 | Class kiểm tra theo thứ tự; khớp cái đầu tiên thắng | `Spec V2.35 §5 BR-26` |
| PR-BR-27 | Free extra = đóng cửa khẩn cấp, đổi giờ gấp, mở lại sau sự cố, hoặc sửa bài đã đăng (typo, sai giờ, sai giá) | `Spec V2.35 §5 BR-27` |
| PR-BR-28 | Không phải free extra: poster promo/discount/event, giờ lễ đã biết trước, tuyển dụng, thông báo thường. Những loại này dùng quota | `Spec V2.35 §5 BR-28` |
| PR-BR-29 | Giờ lễ gửi muộn (<48h) = Free extra, nhưng vẫn tính vào kiểm tra "more than 2" | `Spec V2.35 §5 BR-29` |
| PR-BR-30 | Sửa do khách đưa sai thông tin: miễn phí. Lặp lại → AE review | `Spec V2.35 §5 BR-30` |
| PR-BR-31 | Free extra thứ 3+ trong tháng → AE ghi lý do. Force majeure = vẫn miễn phí. Không thì → Add-on hoặc Needs Manager. Như nhau cho mọi package | `Spec V2.35 §5 BR-31` |
| PR-BR-32 | Rush (<48h) cộng $15 trên class, trừ khi chậm do mình | `Spec V2.35 §5 BR-32` |
| PR-BR-34 | AI chắc → code route, không qua AE: Included → Social · Free extra (thứ 1–2 trong tháng) → Social · Add-on → khách trả trong app (R5) · Upgrade → "Available on [package]" + AE lead · Not supported → message · không quy tắc nào khớp → Manager (R12) | `Spec V2.35 §5 BR-34` |
| PR-BR-35 | AI không chắc → AE tab Check AI read. AE chỉ sửa dữ kiện, rồi CONFIRM (một hoặc nhiều). Code tính lại class và giá | `Spec V2.35 §5 BR-35` |
| PR-BR-36 | AE chỉ thấy 4 tab: Check AI read · Free extra reason · Extra unpaid over 24h · Upgrade leads | `Spec V2.35 §5 BR-36` |
| PR-BR-37 | Không tính tiền nào từ R3 | `Spec V2.35 §5 BR-37` |
| PR-BR-38 | Phương án rollout: lúc đầu AE xác nhận mọi request, bật auto-routing khi AI đã chứng minh (spec ghi "to confirm") | `Spec V2.35 §5 BR-38` |
| PR-BR-39 | Khách trả trước 3–12 tháng, nên extra trả khi dùng, không bao giờ cộng vào hóa đơn sau | `Spec V2.35 §5 BR-39` |
| PR-BR-40 | Không tính tiền khi chưa có "yes" của khách trong app (R5) hoặc "AE · by phone", có log | `Spec V2.35 §5 BR-40` |
| PR-BR-43 | Dưới $30 → cảnh báo cho khách và AE. Auto top-up ($50 khi dưới $30) là opt-in, mặc định off | `Spec V2.35 §5 BR-43` |
| PR-BR-46 | AE có thể nạp credit cho khách khi khách đồng ý (log lại). Tặng credit cần Manager | `Spec V2.35 §5 BR-46` |
| PR-BR-47 | Tiền chỉ di chuyển trong billing. Module này đọc số dư và ghi một dòng credit ledger | `Spec V2.35 §5 BR-47` |
| PR-BR-48 | Cho tới khi CRM gửi thay đổi package, Manager hoặc Admin đổi package trên R2 kèm lý do. Có log. Không tính tiền ở đây | `Spec V2.35 §5 BR-48` |
| PR-BR-49 | Upgrade: áp dụng ngay. Tháng này thêm round(chênh lệch × số ngày còn lại ÷ số ngày trong tháng) post, tính cả hôm nay. Vd. Starter → Growth ngày 16/11: 4 × 15/30 = 2 | `Spec V2.35 §5 BR-49` |
| PR-BR-50 | Upgrade: các tháng đã lên plan nhận đủ chênh lệch. Tháng chưa lên plan dựng theo package mới. Chênh lệch giá qua billing | `Spec V2.35 §5 BR-50` |
| PR-BR-51 | Growth → Ultra không thêm post ảnh (cả hai đều 12). Ultra thêm video | `Spec V2.35 §5 BR-51` |
| PR-BR-52 | Post thêm đặt vào ngày trống chưa có post · từ hôm nay + 2 · rải đều trong tháng · dùng loại mà tháng đang thiếu nhất · vào giờ cao điểm | `Spec V2.35 §5 BR-52` |
| PR-BR-53 | Không còn ngày trống → hiện "no free day", không dời sang tháng sau (tạm thời) | `Spec V2.35 §5 BR-53` |
| PR-BR-54 | Downgrade: từ tháng sau khi paid term kết thúc (không có term end → tháng sau) | `Spec V2.35 §5 BR-54` |
| PR-BR-55 | Chọn lại package hiện tại khi đang có downgrade chờ → hủy downgrade | `Spec V2.35 §5 BR-55` |
| PR-BR-56 | AE của salon (chính hoặc backup), Manager hoặc Admin có thể tặng 1–2 post trong tháng có plan, kèm lý do. Log người tặng | `Spec V2.35 §5 BR-56` |
| PR-BR-57 | Post tặng không phải Free extra, không tính quota hay type mix. Làm, kiểm tra và đăng như plan post | `Spec V2.35 §5 BR-57` |
| PR-BR-58 | Ngày: code chọn ngày trống (quy tắc như upgrade), hoặc người tặng chọn ngày trống từ hôm nay + 2. Loại: theo người tặng, hoặc loại tháng đang thiếu nhất | `Spec V2.35 §5 BR-58` |
| PR-BR-59 | Post tặng giữ nguyên ngày khi plan được dựng lại | `Spec V2.35 §5 BR-59` |
| PR-BR-60 | AE của salon, Manager hoặc Admin có thể gỡ post tặng sau khi xác nhận, cho tới khi nó bắt đầu đăng | `Spec V2.35 §5 BR-60` |
| PR-BR-61 | Khi gỡ: post đã làm bị bỏ · ảnh được trả lại (free) · các Work queue item của nó đóng · ngày trống lại. Post tặng vẫn hiện trong danh sách với trạng thái removed. "An AE gets the gift back" | `Spec V2.35 §5 BR-61` |
| PR-BR-62 | Bán thêm post: làm sau (chưa có) | `Spec V2.35 §5 BR-62` |
| PR-BR-63 | Đọc từ CRM: package, add-ons, join date, official start, paid term + end, bonus months, credit balance | `Spec V2.35 §5 BR-63` |
| PR-BR-64 | Gửi CRM: extra paid, credit added, low balance, renewal due, upgrade lead, Needs Manager decision, monthly usage. Chỉ sự kiện thật | `Spec V2.35 §5 BR-64` |

## Ngoại lệ cần test
| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| PR-EC-01 | Request khi còn quota | Included. Tính khi đã đăng | `Spec V2.35 §5 EC-01` |
| PR-EC-02 | Hết quota, xin cùng loại | Tháng sau hoặc upgrade. Upgrade lead cho AE | `Spec V2.35 §5 EC-02` |
| PR-EC-03 | Starter xin video | Extra video $30 (credit) hoặc Growth. Add-on + lead | `Spec V2.35 §5 EC-03` |
| PR-EC-04 | Cần trong dưới 48h | Rush +$15 từ credit. Không phí nếu chậm do mình | `Spec V2.35 §5 EC-04` |
| PR-EC-05 | Đóng cửa khẩn cấp hoặc đổi giờ gấp | Free extra, không tính | `Spec V2.35 §5 EC-05` |
| PR-EC-06 | Free extra thứ 3 trong tháng | AE ghi lý do. Force majeure = miễn phí. Không thì Add-on hoặc Needs Manager | `Spec V2.35 §5 EC-06` |
| PR-EC-07 | Giờ lễ đã biết trước | Vào plan, tính quota | `Spec V2.35 §5 EC-07` |
| PR-EC-08 | Giờ lễ gửi muộn (<48h) | Free extra. Tính vào kiểm tra "more than 2" | `Spec V2.35 §5 EC-08` |
| PR-EC-09 | Sửa bài đã đăng | Miễn phí. Khách lặp lại thông tin sai → AE review | `Spec V2.35 §5 EC-09` |
| PR-EC-10 | Starter gửi video tự edit | Included. 1 unique post | `Spec V2.35 §5 EC-10` |
| PR-EC-11 | Post lỗi hoặc bị giữ | Catch-up: slot trống kế tiếp trong cùng tháng | `Spec V2.35 §5 EC-11` |
| PR-EC-12 | Hết slot trước cuối tháng | Những ngày đầu tháng sau, tính cho tháng cũ | `Spec V2.35 §5 EC-12` |
| PR-EC-13 | Đăng được 3/4 kênh | 1 unique, 3 publications. Kênh thứ 4 thử lại | `Spec V2.35 §5 EC-13` |
| PR-EC-14 | Khách gỡ bài đã đăng | Vẫn tính đã giao. Đăng lại do lỗi của mình không tính | `Spec V2.35 §5 EC-14` |
| PR-EC-15 | Upgrade giữa kỳ | Plan mới ngay. Quota tính theo tỷ lệ. Chênh lệch giá qua billing | `Spec V2.35 §5 EC-15` |
| PR-EC-16 | Downgrade | Khi gia hạn | `Spec V2.35 §5 EC-16` |
| PR-EC-17 | Sắp hết kỳ | Nhắc 30 + 7 ngày. AE task | `Spec V2.35 §5 EC-17` |
| PR-EC-18 | Hết kỳ, không gia hạn | Hold all + AE task. Gia hạn thì chạy lại | `Spec V2.35 §5 EC-18` |
| PR-EC-21 | Credit dưới $30 | Cảnh báo khách và AE. Auto top-up nếu bật | `Spec V2.35 §5 EC-21` |
| PR-EC-22 | Thẻ bị từ chối | Extra không bắt đầu. AE task (câu "Payment didn't go through" hiện cho khách trên app) | `Spec V2.35 §5 EC-22` |
| PR-EC-24 | AE nạp credit cho khách | Được, khi có đồng ý của khách được log. Tặng credit → Manager | `Spec V2.35 §5 EC-24` |
| PR-EC-25 | Pause ≤14 ngày / >14 ngày | Được catch-up / Manager quyết định | `Spec V2.35 §5 EC-25` |
| PR-EC-26 | Đổi config | Phiên bản mới, từ tháng sau | `Spec V2.35 §5 EC-26` |
| PR-EC-27 | Join sau ngày 15 | CRM start = ngày 1 của tháng sau nữa | `Spec V2.35 §5 EC-27` |
| PR-EC-28 | Setup sẵn sàng trước start | Early start: chỉ ảnh, nhịp tuần, không tính | `Spec V2.35 §5 EC-28` |
| PR-EC-29 | Nhiều ảnh khách trước start | Một ít vào post early start, phần còn lại được lưu | `Spec V2.35 §5 EC-29` |
| PR-EC-30 | Bonus months (gói năm) | Quota như tháng bình thường | `Spec V2.35 §5 EC-30` |
| PR-EC-31 | Custom logo | Starter/Growth $150 (credit hoặc card). Ultra included (1/account) | `Spec V2.35 §5 EC-31` |
| PR-EC-32 | AI không chắc dữ kiện request | AE xác nhận dữ kiện, rồi code phân class | `Spec V2.35 §5 EC-32` |
| PR-EC-34 | Frozen post đặt lại hôm sau thành post thứ 2 | Được khi đã duyệt. Tối đa 2/ngày/kênh. Có log | `Spec V2.35 §5 EC-34` |
| PR-EC-35 | Khách Don't post có lý do | Lần 1–2 trong tháng được thay, giữ quota. Lần 3 → không bù | `Spec V2.35 §5 EC-35` |
| PR-EC-36 | Request Included bị hủy sau khi vào plan | Trả quota. Catch-up thêm 1 plan post | `Spec V2.35 §5 EC-36` |
| PR-EC-37 | Upgrade khi tháng này không còn ngày trống | Post thêm hiện "no free day". Không dời (tạm thời) | `Spec V2.35 §5 EC-37` |
| PR-EC-38 | Đang chờ downgrade, khách ở lại | Manager chọn lại package hiện tại → hủy downgrade, có log | `Spec V2.35 §5 EC-38` |
| PR-EC-39 | AE tặng post thứ 3 trong tháng | Bị từ chối. Manager hoặc Admin thì được (không giới hạn) | `Spec V2.35 §5 EC-39` |
| PR-EC-40 | Dựng lại plan sau khi tặng | Post tặng giữ ngày. Plan lấp quanh chúng | `Spec V2.35 §5 EC-40` |
| PR-EC-41 | Gỡ post tặng khi post đã làm xong | Bỏ post, ảnh trả lại, đóng item. Đang đăng hoặc đã đăng → không gỡ được | `Spec V2.35 §5 EC-41` |

## Tiêu chí chấp nhận
| ID | Tiêu chí | Nguồn |
|---|---|---|
| PR-AC-01 | Quy tắc package chỉ trong config có phiên bản. Không hard-code số trên màn hình | `Spec V2.35 §5 AC-01` |
| PR-AC-02 | Official start và join date lấy từ CRM. Cycle là tháng dương lịch | `Spec V2.35 §5 AC-02` |
| PR-AC-03 | Mọi request nhận class từ code, có step trace xem được. Output của AI chỉ là dữ kiện | `Spec V2.35 §5 AC-03` |
| PR-AC-04 | Usage đếm từ ledger append-only. Chỉ Published được tính. Post early start và Free extra được log, không tính | `Spec V2.35 §5 AC-04` |
| PR-AC-05 | Unique posts và publications theo kênh được theo dõi riêng | `Spec V2.35 §5 AC-05` |
| PR-AC-06 | Post trễ được catch-up trong cùng tháng, tối đa 1 post/ngày/kênh (ngoại lệ: urgent notice và frozen post được duyệt đặt lại, tối đa 2/ngày) | `Spec V2.35 §5 AC-06` |
| PR-AC-07 | Không tính tiền extra khi chưa có "yes" được log của khách hoặc "AE · by phone". Extra trả bằng credit hoặc card once, không vào hóa đơn sau | `Spec V2.35 §5 AC-07` |
| PR-AC-08 | Đổi config áp dụng từ tháng sau. Tháng đang chạy giữ snapshot | `Spec V2.35 §5 AC-08` |
| PR-AC-10 | Post sau khi hết kỳ hoặc vượt entitlement bị chặn ở publish gate (Module 10) | `Spec V2.35 §5 AC-10` |
| PR-AC-11 | CRM chỉ nhận sự kiện thật (extra confirmed, upgrade lead, Needs Manager decision, monthly usage) | `Spec V2.35 §5 AC-11` |
| PR-AC-12 | Số dư credit và mọi biến động credit được hiển thị cho khách (R4 — app) và lưu trong credit ledger append-only. Dưới $30 cảnh báo khách và AE | `Spec V2.35 §5 AC-12` |
| PR-AC-13 | Free extra chỉ cho thông báo bất ngờ và sửa bài. Promo và giờ lễ đã biết luôn dùng quota | `Spec V2.35 §5 AC-13` |
| PR-AC-14 | Đổi package và tặng post chỉ do đúng các vai trò trên, kèm lý do, có log. Quota, ngày, số tính theo tỷ lệ do code tính, không do AI. Post tặng không bao giờ dùng quota | `Spec V2.35 §5 AC-14` |

## Liên quan tới module khác
- Đọc: CRM (salon, package, add-ons, ngày join/start, paid term, bonus months, setup free), billing (credit, card, top-up), config, usage từ Module 9 và Module 10, số ngày pause (Module 10), setup status (Module 1, Module 2), dữ kiện request (Module 4) (`Spec V2.35 §5 Data and states`).
- Cấp: quota → Module 6 · entitlements → Module 5, 7, 9 · class và giá → Module 4 và AE · publish gate → Module 10 · upgrade lead và usage → CRM và reports (`Spec V2.35 §5 Data and states`).
- **Work Queue (`@mod-work-queue`)**: item 1 Check AI read, 2 Free extra reason, 3 Extra unpaid >24h, 4 Upgrade lead, 11 Payment failed, 12 Plan ends soon / expired, 13 Needs Manager (trên Dashboard) (`Spec V2.35 §10 Data and states`).
- **Salon Profile (`@mod-salon-profile`)**: R2 là tab trong salon profile (`Spec V2.35 §5 Screens`).
- **Onboarding (`@mod-onboarding`)**: quyền logo theo package; setup sẵn sàng → early start (`Spec V2.35 §3 BR-33`, `§5 BR-10`).
- Change Log liên quan desktop:
  - V2.18: đổi package trên Plan & usage (Manager / Admin), upgrade tính theo tỷ lệ, downgrade từ tháng sau kỳ trả; gifted posts (AE tối đa 2/tháng/salon, Manager/Admin không giới hạn), data PackageChange + GiftedPost (`Spec V2.35 Change Log V2.18`).
  - V2.20: AE tặng post = AE chính hoặc backup của salon; Included request khi hết plan post → item 17 Choose a day (thay post đã lên lịch, hoặc free extra có lý do) (`Spec V2.35 Change Log V2.20`).
  - V2.21 (M3 V1.6): Packages 2026 — config matrix V4 thêm CRM product codes SMMR-AIM-STAP / GROP / ULTP-2608, 8 photo posts/tháng, Starter ảnh chỉ auto light, posters/tháng 1 / tối đa 2 / tối đa 3, Ultra có 1 review + 1 inspiration post, logo (Growth/Ultra 1 logo mới khi chưa có, Starter dùng logo riêng/lấy lại), caption level; terms: không bắt buộc hợp đồng, hủy bất kỳ lúc nào, hoàn tháng chưa dùng (was: minimum 3 months), gia hạn 12 tháng trả trước = 3 tháng miễn phí; extra photo edit $30 cho 30 ảnh (unit confirmed); custom logo $150 add-on không có trên sheet [default: not offered] (`Spec V2.35 Change Log V2.21`).
  - V2.22: Work queue (M8) — AE không còn thanh "Routed / Check AI read / Info missing"; Request (M4) có rush fee switch (customer doesn't need it fast / our delay); M10 missed posts: post thường dời sang ngày trống kế tiếp (tới hết tháng sau, tính cho tháng của nó) (`Spec V2.35 Change Log V2.22`).
  - V2.28: package videos như M3 (Growth 4 trên FB + IG Reels, Ultra 8 + YouTube Shorts + TikTok), làm từ ảnh salon (slideshow) (`Spec V2.35 Change Log V2.28`).
  - V2.34: publications chỉ tính các kênh post thực sự đã đăng (`Spec V2.35 Change Log V2.34`).

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. Header mục `DETAILED V1.6` khớp Change Log V2.21 (M3 V1.6), nhưng **nội dung mục chưa phản ánh hết V2.21** — xem các điểm 2–5. Trang Status còn ghi "Module 3 · V1.5" (`status-status.md`).
2. Term: BR-07 "Paid term is at least 3 months" và BR-39 "prepay 3–12 months" ↔ Change Log V2.21 "no required contract, cancel any time, unused months refunded (was: minimum 3 months)", "renew 12-month prepaid = 3 free months".
3. Custom logo: §5 Data (Starter/Growth add-on $150, Ultra 1 included) và EC-31 ↔ Change Log V2.21 "$150 add-on is not on the sheet [default: not offered]" và Module 1 BR-33 (Growth/Ultra 1 logo mới, Starter → Upgrade, không có giá).
4. Extra photo edit: §5 ghi "$30 (unit not final)" ↔ Change Log V2.21 "$30 for 30 photos (unit confirmed)".
5. Các mục mới trong config theo V2.21 (CRM product codes, posters/tháng, Starter auto light, caption level, Ultra review + inspiration, ads) không có trong §5 → R1 hiện phải có những mục nào? Các mặc định "Open (to confirm)" của V2.21 (unique count là trần; poster vượt cap → Upgrade / Needs Manager; Starter logo mới → Upgrade) đã chốt chưa?
6. BR-36 / R3: AE có 4 tab gồm "Check AI read" ↔ Change Log V2.22 (M8) "the AE has none (old Routed / Check AI read / Info missing bar removed)", trong khi Work queue §10 vẫn có item 1 Check AI read → R3 hiện có những tab nào?
7. Catch-up: BR-21 / BR-22 / EC-11 / EC-12 (cùng tháng; hết slot → đầu tháng sau, tính cho tháng cũ) ↔ Change Log V2.22 (M10) "regular moves to the next free day (up to the end of next month, counted to its own month)".
8. Spec tự ghi chưa chốt: BR-05 "(to confirm with Sales/Billing)", BR-38 "(to confirm)", BR-53 / EC-37 "(for now)".
9. BR-61 câu cuối "An AE gets the gift back" (không có dấu chấm, có thể bị cắt) — hiểu là AE được trả lại lượt tặng (khớp "removed ones not" counted ở bảng Limit)?
10. Vai trò màn hình: R2 ghi "AE · Social · Manager" nhưng BR-48 / BR-56 / BR-60 cho Admin đổi package và tặng/gỡ post → Admin có vào R2 không? R1: spec ghi "Admin · Manager", `spec/screens.md` chỉ ghi MANAGER.
11. Pause quá 14 ngày "Manager decides" (BR-25, EC-25) — Manager quyết định ở màn hình nào? Không có trong danh sách màn hình.
12. Nhiều luồng cần khách thao tác trên app (đồng ý trả extra R5, nạp credit R6, thẻ bị từ chối R10). Phạm vi desktop chỉ kiểm tra được phần AE/Manager và kết quả → cách tạo dữ liệu tiền đề cho test desktop?
13. Sự kiện gửi CRM (BR-64, AC-11) và "AE task" (BR-09, EC-17, EC-18, EC-22) — kiểm tra ở đâu trên desktop (Work queue item 3/11/12?) hay nằm ngoài Aisocial?

## Task đã test (Done)
| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
