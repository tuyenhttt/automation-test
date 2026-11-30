# Module: Content Plan · tag `@mod-content-plan`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s08-module-6-content-plan.md](../../spec/sections/s08-module-6-content-plan.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> Thay cho module cũ "Auto Schedule" (`@mod-auto-schedule`). Phiên bản mục spec: DETAILED V1.11 (xem "Điểm cần QA xác nhận" #1).

## Mục đích
Lịch đăng bài theo tháng của từng salon. Hệ thống tự chọn ngày và loại post, tự dời bài khi có việc gấp; team chỉ can thiệp khi cần người quyết định. — `Spec V2.35 §8 Goal`
Code giữ ngày, slot, quota và số đếm; AI viết, chọn ảnh, kiểm tra và gợi ý; người duyệt mọi lần dời trong 24h và mọi lần đổi ảnh; AI không tự đăng post đã bị dời. — `Spec V2.35 §8 What the AI does`

## Phạm vi test (desktop)
| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| CP1 | Salon › Content plan tab: lưới tháng (source, type, photo source, status, catch-up, frozen) · số unique / publications / video · location và peak time · move log | Social | `screens.md §6`, `Spec V2.35 §8 Screens` |
| CP2 | Next month skeleton: inputs, type mix, slots, checks, Rebuild (ngày 20–24); tự khoá ngày 25 | Social | `screens.md §6`, `Spec V2.35 §8 Screens` |
| CP5 | Frozen post · decide (URGENT): lý do frozen, AI best option + backup, APPROVE / other option / edit, ghi người duyệt | Social · AE | `screens.md §6`, `Spec V2.35 §8 Screens` |
| CP3 | Profile change re-check: cái gì đổi; từng post AI đã sửa / gợi ý gì, status; ACCEPT ALL SUGGESTIONS | Social | `screens.md §6`, `Spec V2.35 §8 Screens` |
| CP4 | Compare photo: ảnh hiện tại vs gợi ý, lý do, caption diff, USE SUGGESTED / KEEP CURRENT (reason) / pick another | Social | `screens.md §6`, `Spec V2.35 §8 Screens` |

Ngoài ra Admin dùng Settings › Automation (công tắc Auto make, make day) — `Spec V2.35 §8 BR-03, BR-04`; Manager xem cảnh báo trên Dashboard — `§8 BR-29, BR-78`.

**Ngoài phạm vi (Customer · Social App):** CC1, CC2 (+CC4, CC5, CC6), CC3 — và các quy tắc chỉ thuộc app: BR-63, BR-64, BR-65, BR-66, BR-68, BR-69, BR-70, BR-76, EC-36, EC-37, EC-38, AC-12, AC-13, bảng "Customer label" (§8 Data and states), dòng "Customer" ở §8 Roles.

## Vai trò & quyền (desktop)
| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| Social | Chỉnh skeleton (ngày 20–24) · review Check / Must fix từng post (M9) · duyệt option của frozen post · đổi ảnh · thay post bị Don't post · sửa caption (có version) · Move by hand · bấm Make now khi Auto make tắt · override post time theo salon (log) | Duyệt hàng loạt (no bulk approve) | `Spec V2.35 §8 Roles`, `§8 BR-06, BR-19, BR-43, BR-60` |
| AE | Duyệt option của frozen post như Social · dời bài thay khách (có log) · log cuộc gọi · theo dõi khách · duyệt promo / poster thay khách | — (spec không ghi; xem điểm #4 về Move by hand) | `Spec V2.35 §8 Roles`, `§8 BR-28, BR-62` |
| Manager | Xử lý frozen post chưa quyết sau 1 business day · pause quá 14 ngày · override · Move by hand | — | `Spec V2.35 §8 Roles`, `§8 BR-19, BR-29, BR-35` |
| Admin | Bật/tắt Auto make theo vertical, chọn make day · Move by hand | — | `Spec V2.35 §8 Roles`, `§8 BR-03, BR-04, BR-19` |
| AI (hệ thống) | Nội dung theo type, caption, từ địa phương, chọn ảnh trong pool cho phép, AI QC, sửa text từ profile, option cho frozen post | Không quyết quota · giá · luật ngày; không đăng post đã dời khi chưa có người duyệt | `Spec V2.35 §8 Roles`, `§8 AC-10` |
| Designer | Spec M6 không nhắc | — | (xem điểm #11) |

## Dữ liệu & trạng thái

**Lịch tháng** — `Spec V2.35 §8 Data and states`
| Khi | Việc |
|---|---|
| Ngày 20 (tháng trước) | Code dựng skeleton tháng sau: slots, ngày, type, format |
| Ngày 20–24 | Social chỉnh: dời ngày, đổi type |
| Ngày 25 | Skeleton tự khoá; dời sau đó có log |
| Make day (25–28) | Auto make: AI + code tạo toàn bộ post tháng sau (caption, ảnh, render) |
| Mỗi thứ Hai | Catch-up: ngày chưa tạo + thử lại ngày No photo |
| Liên tục | AI QC: Passed → auto-approved; Check / Must fix → Social (M9) |
| Giờ đăng | Scheduler đăng lên mọi kênh của plan (M10) và đếm |

**Thứ tự ưu tiên khi trùng ngày** — `Spec V2.35 §8 Data and states`, `§8 AC-02`
| # | Nguồn | Quota · cùng ngày |
|---|---|---|
| 1 | Urgent notice (Closed / Hours), cả ngoài giờ | Không tính quota (Free extra) · không bao giờ dời; plan post nhường |
| 2 | Paid extra / add-on | Không tính quota · thêm vào; plan post dời |
| 3 | Included request (clean từ M4) | Tính quota · thay plan post linh hoạt gần nhất, ưu tiên post chưa tạo |
| 4 | Plan · ngày cố định (lễ US / bang) | Tính quota · chỉ dời ±1 ngày nếu cần |
| 5 | Plan · linh hoạt | Tính quota · dời trước, sang ngày trống kế tiếp |

**Mix nội dung (Nails)** — `Spec V2.35 §8 Data and states`
| Real Work | Inspiration | Services | Tips | Reviews | Brand / Team | Promotion |
|---|---|---|---|---|---|---|
| 25% | 30% | 15% | 10% | 10% | 10% | Không bao giờ có trong plan, chỉ từ request |

**Lý do Don't post (khách chọn trên app) → team xử lý** — `Spec V2.35 §8 Data and states`
| Lý do | Xử lý |
|---|---|
| Wrong info (price, hours…) | Sửa text. Không giới hạn |
| Don't like the photo / video | Team chọn ảnh khác trong pool (CLIENT SENT → AI MADE → STOCK), không tạo ảnh AI mới, khách không chọn. Có tính |
| Not right for my salon | Đổi content type. Có tính |
| Other (note) | Team quyết. Có tính |

**Trạng thái post** — `Spec V2.35 §8 Data and states`
| State | Nghĩa |
|---|---|
| Planned | Slot trong skeleton |
| Drafted | Đã tạo ảnh + caption |
| In QC | Đang kiểm tra (M9) |
| Scheduled | Chờ giờ đăng |
| Posting | Đang gửi |
| Posted | Đã live |
| Trạng thái phụ | Moved · Replaced (by request) · Frozen (decide) · Held (approval, profile change, no photo) · Don't post (replacing or dropped) · Failed · Paused |

**Plan / slot lưu gì** (danh sách trong spec bị cắt vụn, ghép theo thứ tự — xem điểm #6) — `Spec V2.35 §8 Data and states`
- Plan: Plan ID, Salon ID, Location ID, Month, Package, Quotas (unique images, videos, publications), Channels, Zipcode, City, Timezone, Style mode (default-light / approved), Status (Draft · Locked · Active · Frozen · Closed), Counts, Catch-up in / out, Don't post replacements used (x of 2), Version, Log.
- Slot: Slot ID, Plan ID, Date, Time (salon timezone), Channels, Format (image / video), Content type, Source (Plan, Request item ID, Urgent notice, Catch-up from month X), Priority, Counts quota (Y/N), Counted to month, Asset IDs (locked), Caption, Post IDs, Status, Freeze reason, AI options, Approved by (name, role, time, option, reason), Move log (from → to, reason, actor).
- Mọi thay đổi là một version mới (actor, time, source, before → after).

**Phần AI (để biết cái gì chưa có)** — `Spec V2.35 §8 What the AI does`
| Mã | Khi | Ghi chú |
|---|---|---|
| AI-01 | Make day + catch-up thứ Hai | Ảnh từ pool cho phép + caption có từ địa phương; chỉ tạo khi giờ đăng còn ở phía trước |
| AI-02 | Mọi post đã tạo (AI QC) | Passed / Check / Must fix |
| AI-03 | Profile change ảnh hưởng nội dung/ảnh | **Not built yet** (CP3, CP4) |
| AI-04 | Post bị freeze | **Not built yet** (CP5) |
| AI-05 | Held >7 ngày / dời sang tháng sau | **Not built yet** |

## Quy tắc nghiệp vụ (desktop)
| ID | Quy tắc | Nguồn |
|---|---|---|
| CP-BR-01 | Plan luôn bắt đầu ngày 1 (ngày bắt đầu chính thức từ CRM). | `Spec V2.35 §8 BR-01` |
| CP-BR-02 | Code dựng plan ngày 20; Social chỉnh ngày 20–24; tự khoá ngày 25; dời sau đó có log. | `Spec V2.35 §8 BR-02` |
| CP-BR-03 | Auto make: một công tắc Admin cho mỗi vertical ở Settings › Automation, mặc định tắt, có log. | `Spec V2.35 §8 BR-03` |
| CP-BR-04 | Admin chọn make day 25 / 26 / 27 / 28 (mặc định 25). 08:00 giờ Việt Nam worker tạo toàn bộ post tháng sau cho mọi salon của vertical đó. | `Spec V2.35 §8 BR-04` |
| CP-BR-05 | Chưa có plan → code dựng plan trước (không dùng AI). Salon paused hoặc cancelled bị bỏ qua. | `Spec V2.35 §8 BR-05` |
| CP-BR-06 | Thứ Hai 08:00: tạo các ngày chưa tạo, thử lại ngày No photo. Công tắc tắt → Social bấm Make now. | `Spec V2.35 §8 BR-06` |
| CP-BR-07 | Chỉ tạo post khi giờ đăng còn ở phía trước. | `Spec V2.35 §8 BR-07` |
| CP-BR-08 | Tối đa 1 post / ngày / kênh (M3). | `Spec V2.35 §8 BR-08` |
| CP-BR-09 | Ngoại lệ: urgent notice (tối đa 2/ngày) và frozen post được đặt lại (tối đa 2/ngày, đã duyệt). | `Spec V2.35 §8 BR-09` |
| CP-BR-10 | Chỉ item clean từ M4 vào plan: đủ facts, đã set class, extra đã trả tiền. | `Spec V2.35 §8 BR-10` |
| CP-BR-11 | Request có giờ chính xác giữ giờ đó nếu slot trống. | `Spec V2.35 §8 BR-11` |
| CP-BR-12 | Ngày đóng cửa (từ notice) không có plan post. | `Spec V2.35 §8 BR-12` |
| CP-BR-13 | Không có plan post vào ngày nhạy cảm: Memorial Day, Veterans Day, Patriot Day (9/11), Pearl Harbor Remembrance Day, Election Day. | `Spec V2.35 §8 BR-13` |
| CP-BR-14 | Caption tránh: tưởng niệm · chiến tranh/quân đội · thảm kịch · vũ khí · chính trị · tôn giáo · ma tuý (M9: MUST FIX, locked). Salon muốn post loại này → gửi request, Social viết tay. | `Spec V2.35 §8 BR-14` |
| CP-BR-15 | Còn hơn 24h trước giờ đăng → code dời sang ngày trống kế tiếp (log). | `Spec V2.35 §8 BR-15` |
| CP-BR-16 | Còn ≤24h → FROZEN: không bao giờ đăng nguyên trạng, không tự dời. | `Spec V2.35 §8 BR-16` |
| CP-BR-17 | Included request không còn plan post để nhường (tất cả đã scheduled hoặc trong 24h) → không bao giờ âm thầm thêm chồng; tạo Work queue item 17 "Choose a day" (xem điểm #3). | `Spec V2.35 §8 BR-17` |
| CP-BR-18 | Choose a day: thay 1 plan post scheduled còn hơn 24h (request lấy ngày giờ đó, giữ quota) hoặc free extra vào ngày trống (không tính quota, bắt buộc lý do). Kiểm tra lại khi lưu. | `Spec V2.35 §8 BR-18` |
| CP-BR-19 | Move by hand (Social, Manager, Admin): chỉ post ở In QC · Waiting approval hoặc Scheduled · trước khoá 1h · còn ít nhất 15 phút · trong tháng · tối đa 1/ngày/kênh · bắt buộc lý do. | `Spec V2.35 §8 BR-19` |
| CP-BR-20 | Post bị dời mang theo ảnh. (Khách thấy Moved — trên app.) | `Spec V2.35 §8 BR-20` |
| CP-BR-21 | Post chờ trong scheduler của Aisocial tới giờ đăng. Khoá 1h = không sửa trong giờ cuối. Frozen post chỉ là không gửi; không có chuyện đăng rồi xoá. | `Spec V2.35 §8 BR-21` |
| CP-BR-22 | Notice trong giờ làm việc: Social fast lane. Plan post ngày đó dời hoặc freeze theo quy tắc trên. | `Spec V2.35 §8 BR-22` |
| CP-BR-23 | Notice ngoài giờ: ngày bị giữ ngay khi khách gửi, dù pass hay fail. Plan post ngày đó freeze ngay → không có gì đăng vào ngày đóng cửa. | `Spec V2.35 §8 BR-23` |
| CP-BR-24 | Plan post đã live trước notice cùng ngày → vẫn live và được tính. Khách có thể Take down (M4). | `Spec V2.35 §8 BR-24` |
| CP-BR-25 | Freeze khi: trong 24h trước giờ đăng · có urgent notice · profile change · xung đột request · QC chưa xong · khách Don't post. | `Spec V2.35 §8 BR-25` |
| CP-BR-26 | Frozen → không gửi. Work queue item URGENT "Frozen post · decide" cho Social + AE. | `Spec V2.35 §8 BR-26` |
| CP-BR-27 | Option: muộn hơn cùng ngày (salon mở cửa), hôm sau làm post thứ 2 (nội dung có ngày: promo, event), hoặc ngày trống kế tiếp. | `Spec V2.35 §8 BR-27` |
| CP-BR-28 | Social hoặc AE: APPROVE, chọn option khác, hoặc sửa rồi duyệt. Lần duyệt đầu tiên đóng cho cả hai. | `Spec V2.35 §8 BR-28` |
| CP-BR-29 | Không duyệt → vẫn frozen, không bao giờ tự đăng. Quá 1 business day chưa xử lý → cảnh báo Manager (Dashboard). Hết tháng → catch-up. | `Spec V2.35 §8 BR-29` |
| CP-BR-30 | Log: option hiển thị, option được chọn, người duyệt (tên, vai trò), thời gian, lý do. (Khách thấy "Updating" — trên app.) | `Spec V2.35 §8 BR-30` |
| CP-BR-31 | Lỗi đăng không phải frozen post: theo M10 (retry, lỡ khung → slot kế tiếp). | `Spec V2.35 §8 BR-31` |
| CP-BR-32 | Post trễ / lỗi / bị dời → slot trống kế tiếp trong cùng tháng. Hết → những ngày đầu tháng sau, tính vào tháng cũ (xem điểm #7). | `Spec V2.35 §8 BR-32` |
| CP-BR-33 | Request không bao giờ clean (đóng ngày 3 do thiếu info, ngày 7 do chưa trả tiền) → không vào plan, không giữ slot. Gửi lại = request mới. | `Spec V2.35 §8 BR-33` |
| CP-BR-34 | Request huỷ sau khi vào plan: Included → trả slot + quota, catch-up thêm 1 plan post (QC bình thường). Extra → bỏ slot, plan không đổi. Đã đăng → Take down, vẫn tính đã giao, không catch-up. | `Spec V2.35 §8 BR-34` |
| CP-BR-35 | Pause ≤14 ngày → được bù. >14 ngày → Manager quyết. | `Spec V2.35 §8 BR-35` |
| CP-BR-36 | Early start (setup xong trước ngày bắt đầu chính thức): chỉ ảnh, nhịp hàng tuần (unique tháng ÷ 4), không tính. | `Spec V2.35 §8 BR-36` |
| CP-BR-37 | 1 unique post = live trên ≥1 kênh. Publications tính theo kênh: FB, IG, Web OK + Google bị từ chối = 1 unique + 3 publications. | `Spec V2.35 §8 BR-37` |
| CP-BR-38 | Video: Growth 4 video × FB/IG = 8 publications; Ultra 8 video × 4 kênh = 32; Starter không có video trong gói. | `Spec V2.35 §8 BR-38` |
| CP-BR-39 | Ảnh và video ưu tiên khác ngày; cùng ngày (1 ảnh + 1 video mỗi kênh) chỉ khi hết ngày. | `Spec V2.35 §8 BR-39` |
| CP-BR-40 | Growth có ít nhất 1 review + 1 inspiration/tháng. Mix nails cho 12 post → 1 review + 4 inspiration (làm tròn xuống, rồi phần dư lớn nhất). Vertical khác dùng mix trong Vertical Config. | `Spec V2.35 §8 BR-40` |
| CP-BR-41 | AI không bao giờ bịa giá / promo. Giá chỉ từ request hoặc profile. | `Spec V2.35 §8 BR-41` |
| CP-BR-42 | Caption: tiếng Anh, 5–10 hashtag, có booking link. | `Spec V2.35 §8 BR-42` |
| CP-BR-43 | Post time = peak time từ bảng config (vertical × age × channel × weekday) theo giờ salon. Sau ~30 ngày: giờ tốt nhất của salon (M12) nếu đủ dữ liệu. Social override theo salon (log). | `Spec V2.35 §8 BR-43` |
| CP-BR-44 | Lịch địa phương: phase 1 = lễ US + bang + mùa theo vùng khí hậu từ zipcode; phase 2 = sự kiện địa phương. | `Spec V2.35 §8 BR-44` |
| CP-BR-45 | Chưa có style được duyệt → style-light: reviews, services, notices, promos; Inspiration = theo mùa hoặc trend lễ gần nhất. | `Spec V2.35 §8 BR-45` |
| CP-BR-46 | Logo chưa sẵn → post đăng không có logo / frame (M1). | `Spec V2.35 §8 BR-46` |
| CP-BR-47 | Multi-location → mỗi location có plan, zipcode, timezone, quota riêng. | `Spec V2.35 §8 BR-47` |
| CP-BR-48 | Zipcode không dùng để đoán chủng tộc; không hỏi / đọc / lưu chủng tộc, màu da. | `Spec V2.35 §8 BR-48` |
| CP-BR-49 | Thứ tự ảnh: CLIENT SENT → AI MADE → STOCK; phải hợp content type + capability; không thuộc Don't post; không có trẻ vị thành niên; mặt người chỉ khi có consent (xem điểm #2 về STOCK). | `Spec V2.35 §8 BR-49` |
| CP-BR-50 | Không dùng lại ảnh trong 60 ngày cho cùng salon. STOCK đã dùng ở một bang thì salon khác cùng bang không dùng. | `Spec V2.35 §8 BR-50` |
| CP-BR-51 | Ảnh gắn vào post bị LOCKED (SCHEDULED ở M5), đi theo post. Post huỷ hoặc ảnh bị thay → AVAILABLE. | `Spec V2.35 §8 BR-51` |
| CP-BR-52 | PICKED 48h (M5) chỉ áp dụng khi Social chọn tay rồi bỏ đó. | `Spec V2.35 §8 BR-52` |
| CP-BR-53 | Không có ảnh ở pool nào → không có post, Social task "No photo". Ngày đó hiện lý do trên plan, kèm Choose photo (mọi ảnh salon kèm lý do, pool dùng được, Upload photos) và Try again. | `Spec V2.35 §8 BR-53` |
| CP-BR-54 | Profile change kích hoạt khi đổi: Don't post · services · price · hours / address / phone · style board · logo / brand · tắt ảnh salon. Không kích hoạt: website · IG handle · internal note · age target. | `Spec V2.35 §8 BR-54` |
| CP-BR-55 | Mọi post chưa đăng bị ảnh hưởng → HELD (mọi ngày), AI QC chạy lại ngay. | `Spec V2.35 §8 BR-55` |
| CP-BR-56 | AI chỉ sửa text theo profile; code render lại logo + frame; ảnh cần đổi → AI gợi ý, Social so sánh (CP4). | `Spec V2.35 §8 BR-56` |
| CP-BR-57 | Passed → về lịch, "auto-fixed", không cảnh báo. Cần quyết → Work queue "Profile change · N posts" (CP3). | `Spec V2.35 §8 BR-57` |
| CP-BR-58 | Trong 24h mà chưa quyết → FROZEN. Ảnh không bao giờ tự thay. | `Spec V2.35 §8 BR-58` |
| CP-BR-59 | Promo / poster thay đổi → khách duyệt lại (M9). | `Spec V2.35 §8 BR-59` |
| CP-BR-60 | AI QC kiểm tra mọi post. Passed tự duyệt khi công tắc vertical bật. Check / Must fix mở từng cái; không bulk approve; ảnh khách gửi được review. | `Spec V2.35 §8 BR-60` |
| CP-BR-61 | Auto-post mặc định ON cho plan post. OFF → plan post chờ "Approve all" hàng tuần (xem điểm #9). | `Spec V2.35 §8 BR-61` |
| CP-BR-62 | Promo / poster → khách hoặc AE duyệt, không thì HOLD (quy tắc Manager 48h). | `Spec V2.35 §8 BR-62` |
| CP-BR-67 | 2 lần thay miễn phí/tháng (mọi gói), tính cho Don't like · Not right · Other. Quá 2 → post bị bỏ, không bù (M3). Muốn thêm nội dung → Send a request. | `Spec V2.35 §8 BR-67` |
| CP-BR-71 | Scheduler đăng đúng post time theo giờ salon. Khoá sửa 1h. Không đẩy lên kênh sớm. | `Spec V2.35 §8 BR-71` |
| CP-BR-72 | Không có timezone → không lên lịch. Item cho Social + AE. | `Spec V2.35 §8 BR-72` |
| CP-BR-73 | Lỗi đăng: retry phút 1, 5, 15; lỡ khung → slot kế tiếp. Login kênh hết hạn → kênh khác vẫn đăng; item cho AE. | `Spec V2.35 §8 BR-73` |
| CP-BR-74 | Pause (Hold all, hoặc Hold promos & posters) giữ phạm vi đó. Urgent notice vẫn đăng. Resume dàn đều lại, không dồn. | `Spec V2.35 §8 BR-74` |
| CP-BR-75 | Held >7 ngày hoặc dời sang tháng sau → AI kiểm tra lại thời điểm. Promo hết hạn không đăng. Plan hết hạn → held, AE task. | `Spec V2.35 §8 BR-75` |
| CP-BR-77 | Báo cho Social + AE: Frozen post (URGENT), Profile change, No photo, Missing timezone. | `Spec V2.35 §8 BR-77` |
| CP-BR-78 | Báo cho Manager: frozen quá 1 business day, pause quá 14 ngày. | `Spec V2.35 §8 BR-78` |

## Ngoại lệ cần test
| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| CP-EC-01 | Tham gia 12/10, setup xong 20/10 | Early start: ảnh hàng tuần, không tính; plan từ 1/11 | `Spec V2.35 §8 EC-01` |
| CP-EC-02 | Nâng gói giữa tháng | Quota tính theo tỷ lệ (M3); slot thêm vào ngày trống | `Spec V2.35 §8 EC-02` |
| CP-EC-03 | Sửa skeleton sau khi khoá ngày 25 | Dời có log | `Spec V2.35 §8 EC-03` |
| CP-EC-04 | Held sau pause quá 7 ngày | AI kiểm tra lại thời điểm (M10) | `Spec V2.35 §8 EC-04` |
| CP-EC-05 | Notice trong giờ cho ngày cách 5 ngày | Plan post tự dời sang ngày trống kế tiếp | `Spec V2.35 §8 EC-05` |
| CP-EC-06 | Notice 10:30 cho hôm nay, plan post 11:00 (trong khoá 1h) | Plan post frozen, không gửi; AI options; Social hoặc AE duyệt | `Spec V2.35 §8 EC-06` |
| CP-EC-07 | Notice ngoài giờ pass AI check | Được đăng; plan post ngày đó freeze ngay | `Spec V2.35 §8 EC-07` |
| CP-EC-08 | Notice ngoài giờ fail AI check | Ngày vẫn bị giữ; plan post frozen; sáng hôm sau team sửa notice và duyệt option plan | `Spec V2.35 §8 EC-08` |
| CP-EC-09 | Plan post đã live 9:00, notice 10:30 | Plan post vẫn live, được tính; Take down nếu khách yêu cầu | `Spec V2.35 §8 EC-09` |
| CP-EC-10 | Hai notice cùng ngày | Cả hai đăng (tối đa 2); plan post frozen hoặc dời | `Spec V2.35 §8 EC-10` |
| CP-EC-11 | Included promo request | Thay post linh hoạt gần nhất; hết → item 17 Choose a day (M4) | `Spec V2.35 §8 EC-11` |
| CP-EC-12 | Hết ngày trống trong tháng | Những ngày đầu tháng sau, tính vào tháng cũ | `Spec V2.35 §8 EC-12` |
| CP-EC-13 | Frozen post, không ai duyệt | Vẫn frozen, không tự đăng; cảnh báo Manager sau 1 business day | `Spec V2.35 §8 EC-13` |
| CP-EC-14 | Promo frozen, có ngày thứ Sáu | AI gợi ý hôm sau làm post thứ 2; duyệt → 2 post ngày đó, có log | `Spec V2.35 §8 EC-14` |
| CP-EC-15 | Thiếu info, tự đóng ngày 3 | Không vào plan, không có slot; gửi lại = request mới | `Spec V2.35 §8 EC-15` |
| CP-EC-16 | Extra chưa trả, tự đóng ngày 7 | Không vào plan | `Spec V2.35 §8 EC-16` |
| CP-EC-17 | Included request bị huỷ (chưa bắt đầu, chờ duyệt, hoặc scheduled còn 24h+) | Trả quota; catch-up thêm 1 plan post | `Spec V2.35 §8 EC-17` |
| CP-EC-18 | Extra bị huỷ | Bỏ slot; plan không đổi | `Spec V2.35 §8 EC-18` |
| CP-EC-19 | Request post đã live | Không huỷ được; Take down, vẫn tính đã giao | `Spec V2.35 §8 EC-19` |
| CP-EC-20 | Request có giờ chính xác | Giữ nếu trống | `Spec V2.35 §8 EC-20` |
| CP-EC-21 | Caption AI có giá không có trong profile | AI QC: Must fix | `Spec V2.35 §8 EC-21` |
| CP-EC-22 | Ngày lễ nằm trong Don't post | Bỏ qua; dùng type linh hoạt | `Spec V2.35 §8 EC-22` |
| CP-EC-23 | Profile không có services | Bỏ type Services; AE item "profile incomplete" | `Spec V2.35 §8 EC-23` |
| CP-EC-24 | Houston vs Chicago tháng 10 | Từ ngữ mùa khác nhau | `Spec V2.35 §8 EC-24` |
| CP-EC-25 | Thiếu timezone | Không lên lịch; item Social + AE | `Spec V2.35 §8 EC-25` |
| CP-EC-26 | Multi-location | Plan, zipcode, timezone, quota riêng | `Spec V2.35 §8 EC-26` |
| CP-EC-27 | Không có ảnh khách | AI MADE → STOCK; không có → task "No photo" | `Spec V2.35 §8 EC-27` |
| CP-EC-28 | Ảnh đã lock vào post bị dời | Đi theo post | `Spec V2.35 §8 EC-28` |
| CP-EC-29 | Đổi giá | Caption tự sửa, Passed, về lịch | `Spec V2.35 §8 EC-29` |
| CP-EC-30 | Bỏ một service | Sửa text; gợi ý đổi ảnh; Social quyết | `Spec V2.35 §8 EC-30` |
| CP-EC-31 | Profile change chưa quyết trong 24h trước post | Frozen | `Spec V2.35 §8 EC-31` |
| CP-EC-32 | Khách tắt ảnh | Post bị ảnh hưởng held; gợi ý thay thế | `Spec V2.35 §8 EC-32` |
| CP-EC-33 | Don't post "Wrong info" (khách chọn trên app) | Sửa text; không giới hạn | `Spec V2.35 §8 EC-33` |
| CP-EC-34 | Don't post "Don't like the photo" (lần 1 trong tháng) | Team thay từ pool; giữ quota; dùng 1/2 | `Spec V2.35 §8 EC-34` |
| CP-EC-35 | Don't post lần 3 trong tháng | Post bị bỏ, không bù (phần "khách được báo trước khi xác nhận" thuộc app) | `Spec V2.35 §8 EC-35` |
| CP-EC-39 | Đăng được 3/4 kênh | 1 unique + 3 publications; kênh thứ 4 được retry | `Spec V2.35 §8 EC-39` |
| CP-EC-40 | Auto-post OFF | Plan post chờ "Approve all" hàng tuần | `Spec V2.35 §8 EC-40` |

## Tiêu chí chấp nhận
| ID | Tiêu chí | Nguồn |
|---|---|---|
| CP-AC-01 | Code dựng tháng cho từng salon. Tối đa 1 post/ngày/kênh, trừ ngoại lệ đã duyệt (notice, frozen post đặt lại; tối đa 2). | `Spec V2.35 §8 AC-01` |
| CP-AC-02 | Ưu tiên luôn là: urgent > paid extra > included request > fixed plan > flexible plan. | `Spec V2.35 §8 AC-02` |
| CP-AC-03 | Chỉ item clean từ M4 vào plan; request đã đóng hoặc chưa trả tiền không giữ slot. | `Spec V2.35 §8 AC-03` |
| CP-AC-04 | Notice ngoài giờ giữ ngày ngay; không plan post nào đăng vào ngày đóng cửa. | `Spec V2.35 §8 AC-04` |
| CP-AC-05 | Dời hơn 24h là tự động. Trong 24h post freeze, cần Social hoặc AE duyệt option AI; ghi người duyệt; không tự đăng. | `Spec V2.35 §8 AC-05` |
| CP-AC-06 | Huỷ Included request → trả quota + catch-up. Extra → bỏ slot. | `Spec V2.35 §8 AC-06` |
| CP-AC-07 | Unique post và publications đếm riêng. Catch-up tràn sang tháng sau tính vào tháng cũ. | `Spec V2.35 §8 AC-07` |
| CP-AC-08 | Ảnh theo CLIENT SENT → AI MADE → STOCK với khoảng cấm dùng lại. Ảnh gắn post bị lock. Không ảnh = không post. | `Spec V2.35 §8 AC-08` |
| CP-AC-09 | Content type, mix và post time lấy từ profile, Vertical Config và location (zipcode, timezone). | `Spec V2.35 §8 AC-09` |
| CP-AC-10 | AI không bịa giá / promo, không đặt quota hay luật ngày. | `Spec V2.35 §8 AC-10` |
| CP-AC-11 | Profile change giữ (hold) các post chưa đăng bị ảnh hưởng. AI sửa text. Đổi ảnh cần Social. | `Spec V2.35 §8 AC-11` |
| CP-AC-14 | Mọi thay đổi có version: actor, time, source, before → after. | `Spec V2.35 §8 AC-14` |
| CP-AC-15 | Không hỏi, đọc, lưu hay đoán (từ zipcode) chủng tộc, sắc tộc, màu da. | `Spec V2.35 §8 AC-15` |

## Liên quan tới module khác
- **M3 Package / Service Rules (§5):** quota, tối đa 1 post/ngày/kênh, nâng gói pro-rate, 2 lần thay/tháng — `Spec V2.35 §8 BR-08, BR-67, EC-02`.
- **M4 Request / Ticket (§6):** chỉ item clean vào plan, urgent notice, huỷ request, Take down, Choose a day — `§8 BR-10, BR-17, BR-22–24, BR-33–34`.
- **M5 Asset Library (§7):** thứ tự pool ảnh, lock ảnh (SCHEDULED / AVAILABLE), PICKED 48h, reuse 60 ngày — `§8 BR-49–53`.
- **M7 Create (§9):** Auto make — `§8 AI-01`.
- **M8 Work Queue (§10):** item Frozen post · decide, Choose a day, Profile change · N posts, No photo, Missing timezone — `§8 BR-17, BR-26, BR-53, BR-57, BR-72`.
- **M9 QC + Approval (§11):** AI QC, Must fix, auto-approve, promo/poster duyệt lại — `§8 BR-14, BR-59–62`.
- **M10 Schedule + Publish (§12):** scheduler, khoá 1h, lỗi đăng, pause, timing re-check — `§8 BR-21, BR-31, BR-71–75`.
- **M12 Reporting (§14):** giờ tốt nhất của salon — `§8 BR-43`. **M13 Management Dashboard (§15):** cảnh báo Manager — `§8 BR-29, BR-78`.
- **M1 Onboarding (§3) / M2 Salon Profile (§4):** logo, style board, profile change kích hoạt hold — `§8 BR-45, BR-46, BR-54`.

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Phiên bản:** mục spec ghi DETAILED V1.11 (khớp `Spec V2.35 Change Log V2.34` M6 V1.11) nhưng nội dung §8 **không có** các thay đổi trong Change Log cho M6 V1.6–V1.11; trang Status còn ghi M6 V1.3. Các thay đổi liên quan desktop chưa thấy trong §8:
   - Saved posts: post đã tạo bị request chiếm (không có gì để swap) được giữ 60 ngày, code dùng lại trước khi AI tạo post mới cùng type; panel Saved posts trong Content plan; Social / Manager / Admin lấy ra được — `Spec V2.35 Change Log V2.24`.
   - Save for later (để trống ngày cho người xử lý, gợi ý saved post hoặc Make now), Put a saved post on a day (tháng đầy → chồng lên, không tính, bắt buộc lý do), Swap ngày của 2 post trong Move (chỉ flexible plan post); Social, Manager, Admin — `Change Log V2.25`.
   - STOCK tắt ở mọi nơi; saved post có ảnh STOCK bị từ chối ngay; Approve từ chối post có ảnh STOCK; Change photo trên post đã duyệt (rút lại duyệt); Post time hiện giờ salon + nhóm tuổi bằng chữ — `Change Log V2.26`.
   - Kéo thả trên lịch Content plan (Move, Swap, Save for later, Put on a day), mỗi lần thả đều hỏi trước; dời ngày chưa tạo để sau — `Change Log V2.27`.
   - Video gói: Growth 4 (FB + IG Reels), Ultra 8 + YouTube Shorts + TikTok; tạo từ ảnh salon (slideshow, chưa có AI video) — `Change Log V2.28`.
   - Swap thay vì mất post đã tạo khi request chiếm ngày — `Change Log V2.23`.
   - Nhãn lịch theo trạng thái riêng của post, danh sách ngắn (nhãn QC chỉ khi đang QC; Held, Post failed, Needs approval; Moved là dấu); publications chỉ đếm kênh đã đăng — `Change Log V2.34`.
2. **STOCK:** CP-BR-49, CP-BR-50, CP-EC-27, CP-AC-08 vẫn nói tới STOCK, trong khi `Change Log V2.20` / `V2.26` nói STOCK pool đang tắt. Test theo bên nào?
3. **Item 17:** §8 BR-17 / EC-11 gọi Work queue item 17 là "Choose a day", nhưng bảng item ở §10 (M8) item 17 là "Request work · make it", không có item "Choose a day".
4. **AE dời bài:** §8 Roles ghi AE "moves on behalf (logged)", nhưng BR-19 Move by hand chỉ liệt kê Social, Manager, Admin. AE có được Move by hand không?
5. **CP3 / CP4 / CP5:** phần AI (AI-03, AI-04, AI-05) ghi "Not built yet". Có test các màn hình này ở giai đoạn này không, và Expected khi chưa có option AI là gì?
6. **Danh sách field Plan / Slot** trong spec bị cắt thành từng dòng in đậm; việc ghép (vd. "Quotas → unique images, videos, publications", "Status → Draft · Locked · Active · Frozen · Closed") là suy theo thứ tự, cần xác nhận.
7. **Đếm catch-up tràn tháng:** BR-32 / AC-07 "first days of next month, counted to the old month" — `Change Log V2.22` (M10) ghi "up to the end of next month, counted to its own month". Hai câu khác nhau?
8. **Trạng thái trên lịch:** bảng State ở §8 khác danh sách nhãn ngắn trong `Change Log V2.34`. CP1 hiển thị theo bảng nào?
9. **Auto-post / "Approve all"** (BR-61, EC-40): "Approve all" là màn hình khách (Q3b, mobile). Trên desktop kiểm tra gì? (Khác với công tắc auto-approve của vertical ở BR-60.)
10. **Tiền điều kiện từ app khách:** nhiều quy tắc desktop cần khách thao tác trước (Don't post, Change date, Take down, gửi notice). QA có dùng app/dữ liệu chuẩn bị sẵn để tạo tiền điều kiện không, hay đưa các case đó ra ngoài phạm vi?
11. **Designer** không được nhắc trong M6. Designer có quyền gì trên Content plan không?
12. **"Business hours" / "1 business day"** trong M6 không định nghĩa múi giờ; M8 định nghĩa Mon–Fri 9:00–18:00 CT (`Spec V2.35 §10 Data and states`). Áp dụng giống nhau?

## Task đã test (Done)
| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
