# Module: QC + Approval (M9) · tag `@mod-qc-approval`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s11-module-9-qc-approval.md](../../spec/sections/s11-module-9-qc-approval.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> Phiên bản mục spec: `DETAILED V2.10` — xem "Điểm cần QA xác nhận" (#1) về độ lệch phiên bản.
> Ký hiệu trong bảng: **[Code]** = code kiểm tra, kết quả xác định · **[AI]** = AI đánh giá (chủ quan, có thể sai) · **[Back-end]** = xảy ra phía hệ thống, trên desktop chỉ thấy gián tiếp (trạng thái / History / log).

## Mục đích
- Mọi bài đăng đều được kiểm tra trước khi đăng, để không có gì sai lên trang của salon. Bài tốt đi tiếp; bài có vấn đề chuyển cho team sửa. **Approved chưa có nghĩa là đã đăng.** — `Spec V2.35 §11 Goal`

## Phạm vi test (desktop)

| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| Q2 | Post review — 1 màn hình / 1 bài: mọi vấn đề kèm cách sửa riêng, preview từng channel, Approve hoặc Delete. Pick photo mở từ đây. | Social | `Spec V2.35 §11 Screens Q2`; `screens.md §9` |
| Q7 | Spot check · 5 posts — 5 bài auto-approved ngẫu nhiên, mỗi bài Looks good / Hold, Done khi đã quyết đủ 5. | Social | `Spec V2.35 §11 Screens Q7` |
| Q1 | Posts · look up — tab Needs QC · Waiting approval · Scheduled · Frozen / Held · Posted · Failed, có filter; dòng PASSED chỉ xem + Hold. | Social (sidebar Posts còn có ở Manager · Admin) | `Spec V2.35 §11 Screens Q1`; `Spec V2.35 §17 Sidebar per role` |
| Q6 | Waiting approval · AE — thời gian còn lại trong 48h, các thông tin cần xác nhận, contact log, nút APPROVE BY PHONE · CUSTOMER WANTS A CHANGE · CANCEL POST. | AE | `Spec V2.35 §11 Screens Q6` |
| ST *(thuộc M8)* | Settings — công tắc Auto-approve (theo vertical). screens.md ghi màn này "not in spec". | Admin (M8 ghi Manager · Admin) | `Spec V2.35 §11 Roles (Admin)`; `Spec V2.35 §10 Screens ST` |

**Ngoài phạm vi (Customer · Social App):** màn hình Q3, Q3b, Q4, Q5 · vai trò Customer (`§11 Roles`) · bảng "Internal status → Customer label" (`§11 Data and states`) · BR-12, BR-52, BR-57, BR-58 · AC-06.

## Vai trò & quyền (desktop)

| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| Social | Sửa bài có CHECK hoặc MUST FIX trong Post review (Q2); làm Spot check hằng ngày (Q7); approve bài PASSED khi auto-approve đang off; Delete post (có xác nhận); đổi Crop / Fit từng channel. | Bulk approve; Approve khi còn MUST FIX; override vấn đề Law / platform; tự xác nhận override (chỉ owner trong app hoặc AE qua điện thoại). | `§11 Roles`; `§11 BR-07`, `BR-30`, `BR-31`, `BR-34`, `BR-35`, `BR-47` |
| AE | Đôn đốc duyệt promo / poster; approve qua điện thoại sau khi nói chuyện với khách (Q6, ghi log "AE · by phone"); xác nhận override qua điện thoại; giải thích Auto-post trong cuộc gọi setup. | Override vấn đề Law / platform. | `§11 Roles`; `§11 EC-12`, `BR-34`, `BR-35` |
| Manager | Cùng AE và khách quyết định khi promo / poster không có phản hồi sau 48h: lên lịch (ghi người duyệt) hoặc hủy. Thấy promo HOLD trên Manager Dashboard. | — (spec không nêu) | `§11 Roles`; `§11 BR-14`, `EC-16` |
| Admin | Bật / tắt auto-approve cho từng loại hình kinh doanh (vertical) trong Settings. Chỉ Admin được bật. | — (spec không nêu) | `§11 Roles`; `§11 BR-06` |
| Designer | §11 không nhắc vai trò này. | — | `§11 Roles` |
| *(hệ thống)* Code | Chạy kiểm tra caption, gán tier cho từng finding, định tuyến bài, kiểm tra caption AI sửa, crop từng channel, ghi log. | — | `§11 Roles` |
| *(hệ thống)* AI | Kiểm tra ảnh + caption so với salon profile và style board; gợi ý caption đã sửa và ảnh tốt hơn. | **Không bao giờ approve.** Không tự kiểm tra lại caption AI đã sửa. | `§11 Roles`; `§11 What the AI does` |

## Dữ liệu & trạng thái

### Nhãn QC — `Spec V2.35 §11 Data and states`
| Nhãn | Ý nghĩa |
|---|---|
| PASSED | Không có vấn đề. Auto-approved + scheduled khi công tắc của vertical đang on; ngược lại Social approve trong Posts. |
| CHECK | Trông ổn nhưng AI không chắc. Người xem qua; có thể cho đi. |
| MUST FIX | Bị chặn. Phải sửa, thay hoặc override (nếu được phép) trước khi Approve. |

### Tier override — `Spec V2.35 §11 Data and states`
| Tier | Vấn đề | Được làm gì |
|---|---|---|
| Salon preference | Don't post list · style board · capability · chất lượng ảnh · ảnh ≠ caption · mùa | "Post anyway · just this once" hoặc "Remove from Don't post". Owner (trong app) hoặc AE (qua điện thoại) xác nhận. Ghi log OVERRIDE. |
| Google only | Số điện thoại trong caption hoặc trên ảnh, chữ trên ảnh >20% | "Skip Google". Các channel khác đăng như kế hoạch. |
| Law / platform | Mặt người / trẻ em không có consent · thương hiệu hoặc salon khác · hở da · tuyên bố sức khỏe / kết quả · claim bị cấm · giá · dịch vụ · giờ / số điện thoại | 🔒 Khóa. Chỉ sửa hoặc thay. |

### Công tắc Auto-approve — `Spec V2.35 §11 Data and states`
| Mục | Quy tắc |
|---|---|
| Ở đâu | 1 công tắc Admin / 1 loại hình (vertical, vd. Nails) trong Settings. **Không** theo profile group (G1–G7). |
| Mặc định | OFF. Mọi thay đổi đều được ghi log. |
| Off | Bài PASSED chờ trong Posts cho Social approve. Không tạo Work queue item. |
| On | Bài PASSED được auto-approve + scheduled. Spot check lấy mẫu 5 bài / ngày. |
| Gate | Chỉ bật sau khi qua bộ test: ≥95% đúng · 0 bỏ sót mặt / trẻ em · ≤5% báo nhầm. Bật trước gate → cảnh báo · ghi log "before gate". |
| Không áp dụng cho | Bài từ request và urgent notice. Bài PASSED loại này vẫn chuyển Social (item 18). |

### Tuyến đi theo loại bài — `Spec V2.35 §11 Data and states`
| Loại bài | Tuyến |
|---|---|
| Plan post · ảnh AI library | AI QC → PASSED = auto-approved (Spot check) · CHECK / MUST FIX → Social → Auto-post → Ready |
| Plan post · ảnh khách gửi | AI QC (mặt, consent, chất lượng theo profile group) → PASSED = auto-approved · còn lại → Social → Auto-post → Ready |
| Promo / giá / ngày / giờ ngày lễ | AI QC → Social → khách hoặc AE approve, không thì HOLD |
| Poster / flyer request | AI QC → Social → khách hoặc AE approve, không thì HOLD |
| Urgent request | AI QC → Social fast lane → khách OK nhanh |
| Urgent notice ngoài giờ (Closed / Hours change, Holiday hours) | Template cố định → AI QC → khách POST NOW (người duyệt cuối) → đăng. Social kiểm tra vào ngày làm việc kế tiếp. QC fail → không đăng, URGENT item cho AE + Social |
| Video (Growth / Ultra) | AI QC → Social review → Auto-post → Ready |

### Kiểm tra: ai làm → kết quả nếu fail — `Spec V2.35 §11 Data and states`
| Kiểm tra | Ai | Kết quả nếu fail | Loại |
|---|---|---|---|
| Đúng salon và channel · package / quota · quyền dùng ảnh và consent · thông số platform | Code | MUST FIX | [Code] |
| Giá so với menu · claim bị cấm (best in, #1, guaranteed, cure, 100% safe) · hashtag 5–10 · booking call to action · dòng chính ≤100 ký tự | Code | MUST FIX | [Code] |
| Số điện thoại trong caption | Code | MUST FIX, tier Google only (dùng nút Call) | [Code] |
| Crop từng channel | Code | Tự động, không bao giờ là vấn đề | [Code] |
| Dịch vụ · điện thoại, địa chỉ, giờ · tuyên bố sức khỏe · mặt người và trẻ em · thương hiệu / salon khác · Don't post · chủ đề nhạy cảm | AI | MUST FIX khi có bằng chứng rõ, không thì CHECK | [AI] |
| Mùa và ngày lễ (múi giờ, Arizona không DST) · ảnh khớp caption · chất lượng ảnh · hở da · before / after | AI | CHECK hoặc MUST FIX | [AI] |
| Khớp style board · style và capability | AI | Chỉ CHECK | [AI] (mức trần CHECK là quy tắc xác định) |
| Chữ trên ảnh | AI đo, Code quyết | Google only nếu >20% | AI đo [AI] → ngưỡng [Code] |

### Profile group (AI áp dụng) — `Spec V2.35 §11 Data and states`
| Group | Quy tắc |
|---|---|
| G1 Nails | Mặt không phải chủ thể; mặt khách cần consent. Tay, chân bình thường (chân trừ khi có trong Don't post). |
| G2 Lash & Brow | Mặt là chủ thể; mặt do khách gửi cần consent. |
| G3 PMU · Lips · Facial | Mặt là chủ thể, cần consent. Before / after = CHECK. Không hứa kết quả. |
| G4 Hair · Barber | Mặt bình thường, đầu và vai OK. Trẻ em → MUST FIX trừ khi có consent của người giám hộ. |
| G5 Spa · Massage · Wax | Consent. Da ngoài tay, chân, mặt = CHECK. Đồ lót / gợi dục = MUST FIX. Google chặt nhất. |
| G6 Med spa | Consent + quyền riêng tư bệnh nhân. Before / after = CHECK. Không bảo đảm kết quả. Sản phẩm được quản lý. Kim tiêm theo Don't post. |
| G7 Tattoo (phase 2) | Mặt bình thường, lưng trần bình thường. Trẻ vị thành niên và biểu tượng thù ghét = MUST FIX. Máu = CHECK. |

- Một salon có thể có 2 group (vd. Nails + Lash). Nguồn ảnh đổi quy tắc mặt: AI made hoặc Stock = không cần consent; Client sent = consent theo profile. — `§11 Data and states`
- Khung theo channel: Facebook 4:5 · Instagram 4:5 · Google 4:3 · Website 16:9 · YouTube / TikTok 9:16. — `§11 Data and states`
- Người duyệt cuối luôn được ghi: khách (tên owner hoặc staff) · AE by phone · thiết lập Auto-post (chỉ bài thường). — `§11 Data and states`
- Trạng thái nội bộ của bài: Planned · Drafted · In QC · Waiting approval · Scheduled (Ready) · Posting · Posted · Held · Frozen · Don't post · Failed. — `§11 Data and states`
- Bộ QC test cho dev: 18 salon demo (G1–G6), 86 case + 10 case tattoo sau. Lần chạy đầu khớp 80/86. Dev chạy qua API kèm ảnh, báo độ chính xác theo group. (Thông tin bối cảnh, **không phải** dữ liệu test của repo.) — `§11 Data and states`

### AI làm gì — `Spec V2.35 §11 What the AI does`
Nguyên tắc: AI nhìn trước rồi mới đánh giá. MUST FIX chỉ khi có bằng chứng rõ; không chắc → CHECK. Code gán tier và tuyến. Người sửa hoặc override. AI không bao giờ tự kiểm tra caption mình đã sửa.

| ID | Khi | AI trả về | Sau đó | Nguồn |
|---|---|---|---|---|
| QC-AI-01 | Bài sẵn sàng QC (ai_qc v4, 1 call / bài) | Những gì thấy (nội dung, móng, mặt, % chữ, logo, chất lượng, so với style board) · finding trên 14 kiểm tra với CHECK hoặc MUST FIX · bằng chứng · cách sửa · từ trong caption bị lỗi · caption đã sửa · khung key-area để crop [AI] | Code thêm kiểm tra caption và gán tier [Code]. Không vấn đề → PASSED. Có → item 18 Post review (Q2). | `§11 AI-01` |
| QC-AI-02 | Social bấm Use AI fix | Caption chỉ đổi phần có vấn đề; giữ booking link, hashtag, giá [AI] | Chỉ được đưa ra nếu bỏ hết mọi từ vấn đề đã chỉ ra. **Chỉ code kiểm tra lại**, AI không kiểm lại [Code]. | `§11 AI-02` |
| QC-AI-03 | Social bấm Use AI best photo (pick_photo v3) | Các ảnh trùng Don't post, ảnh AI chọn và lý do [AI] | Code loại ảnh trùng Don't post [Code]. Ảnh được thay và AI QC chạy lại ngay. | `§11 AI-03` |
| QC-AI-04 | Social sửa caption, Undo một fix, hoặc chọn ảnh | Kết quả QC mới [AI] | Vấn đề chuyển FIXED hoặc giữ nguyên. Một lần sửa có thể xóa nhiều vấn đề. | `§11 AI-04` |
| QC-AI-05 | Công tắc "Tiếng Việt" bật | Thêm 1 dòng lý do tiếng Việt ngắn | Chỉ team thấy. **Not built yet** (chưa làm). | `§11 AI-05` |

## Quy tắc nghiệp vụ (desktop)

| ID | Quy tắc | Nguồn |
|---|---|---|
| **Route** | | |
| QC-BR-01 | Mọi bài đều có nhãn AI trước khi bất kỳ người nào thấy. [Back-end] | `Spec V2.35 §11 BR-01` |
| QC-BR-02 | Tuyến do quy tắc quyết (loại bài, package), không do người. [Code] | `Spec V2.35 §11 BR-02` |
| QC-BR-03 | PASSED → auto-approved khi công tắc on. CHECK / MUST FIX → 1 Work queue item / bài cho Social. Promo / poster → khách. | `Spec V2.35 §11 BR-03` |
| QC-BR-04 | Approve chuyển bài sang Ready. Việc đăng thuộc Module 10. | `Spec V2.35 §11 BR-04` |
| QC-BR-05 | Mọi quyết định ghi log: ai, khi nào, nhãn, lý do. | `Spec V2.35 §11 BR-05` |
| **Auto-approve & Spot check** | | |
| QC-BR-06 | Auto-approve mặc định off cho mọi vertical. Chỉ Admin bật. | `Spec V2.35 §11 BR-06` |
| QC-BR-07 | Không có bulk approve. Mỗi bài PASSED được approve riêng, hoặc chờ trong Posts. | `Spec V2.35 §11 BR-07` |
| QC-BR-08 | Khi công tắc on, mỗi ngày 5 bài auto-approved ngẫu nhiên (khác salon) gộp thành 1 Spot check item. | `Spec V2.35 §11 BR-08` |
| QC-BR-09 | Hold trong Spot check dừng bài và ghi log "AI missed" để tinh chỉnh. | `Spec V2.35 §11 BR-09` |
| **Who approves** | | |
| QC-BR-10 | Bài thường (plan, library, ảnh khách, video): Auto-post mặc định ON. Khách xem, comment, yêu cầu sửa đến 24h trước giờ đăng (phần thao tác của khách nằm trên app — ngoài phạm vi). | `Spec V2.35 §11 BR-10` |
| QC-BR-11 | Khách tắt Auto-post trong My salon → bài thường đến dưới dạng batch Approve all hằng tuần; không được duyệt → không đăng. Desktop chỉ thấy kết quả (trạng thái Waiting approval / không đăng); thao tác bật / tắt trên app ngoài phạm vi. | `Spec V2.35 §11 BR-11`; `§11 Data and states` |
| QC-BR-13 | Promo / poster: khách · hoặc AE sau khi nói chuyện với khách · phải approve. Không duyệt = HOLD · không bao giờ tự đăng. Duyệt xong thì lấy slot trống kế tiếp. | `Spec V2.35 §11 BR-13` |
| QC-BR-14 | Khi Social gửi promo / poster hoàn chỉnh, khách và AE nhận cảnh báo urgent. Không có quyết định trong 48h → Manager. Manager, AE, khách quyết: lên lịch (ghi người duyệt) hoặc hủy. | `Spec V2.35 §11 BR-14` |
| QC-BR-15 | Lần duyệt hoặc thay đổi từ tài khoản staff phải chờ owner OK. | `Spec V2.35 §11 BR-15` |
| **Changes & lock** | | |
| QC-BR-16 | Nhận yêu cầu thay đổi đến 24h trước giờ đăng. Muộn hơn → Support quyết. | `Spec V2.35 §11 BR-16` |
| QC-BR-17 | Trong vòng 24h · plan post buộc phải đổi (notice, đổi profile, xung đột request) bị Frozen · không gửi · cho tới khi Social hoặc AE duyệt một phương án AI (Module 6). | `Spec V2.35 §11 BR-17` |
| QC-BR-18 | Không đẩy gì lên Meta sớm. Scheduler của mình đăng đúng giờ đăng. Khóa sửa 1h trước giờ đăng. | `Spec V2.35 §11 BR-18` |
| QC-BR-19 | (Lý do của BR-18, không phải quy tắc kiểm thử) API Instagram không lên lịch được; sửa bài Facebook đã lên lịch = hủy + tạo lại, có rủi ro bản cũ bị đăng. | `Spec V2.35 §11 BR-19` |
| **How QC checks** | | |
| QC-BR-20 | Kiểm tra của code chạy trước, ngay lập tức, không tốn chi phí AI. AI chạy 1 call / bài. [Back-end] | `Spec V2.35 §11 BR-20` |
| QC-BR-21 | Quy tắc profile group, style board (3–12 ảnh) và photo style guide của salon được đưa vào mọi call AI. [Back-end] | `Spec V2.35 §11 BR-21` |
| QC-BR-22 | Không dùng style board cho ảnh CLIENT SENT (là sản phẩm của chính salon). Chỉ so ảnh pool (AI made, Stock) và design. | `Spec V2.35 §11 BR-22` |
| QC-BR-23 | Độ dài móng khác với tag thư viện của ảnh → tối đa CHECK. | `Spec V2.35 §11 BR-23` |
| QC-BR-24 | Không có ảnh nào tới được AI → kiểm tra ảnh = NOT CHECKED. Không bao giờ CHECK / MUST FIX vì thiếu ảnh. Lần chạy không được lưu thành kết quả. [Code] | `Spec V2.35 §11 BR-24` |
| **Post review (Q2)** | | |
| QC-BR-25 | 1 màn hình / bài. Hiện mọi vấn đề, sửa theo thứ tự bất kỳ. Thanh đếm ngược: "2 of 2 left" → READY → SOLVED. | `Spec V2.35 §11 BR-25` |
| QC-BR-26 | Mỗi vấn đề là 1 câu hỏi yes / no ngắn, có dòng "AI saw" và dòng "To fix". | `Spec V2.35 §11 BR-26` |
| QC-BR-27 | Vấn đề caption → Use AI fix (hiện caption trước) · Edit caption → Check caption. Vấn đề ảnh → Use AI best photo · Pick photo. | `Spec V2.35 §11 BR-27` |
| QC-BR-28 | Salon preference thêm nút Post anyway once · Remove from Don't post. Google only thêm Skip Google. CHECK thêm Looks fine · keep. Vấn đề bị khóa hiện "🔒 Can't post anyway · law / platform rule". | `Spec V2.35 §11 BR-28` |
| QC-BR-29 | Sau mọi lần sửa, QC chạy lại ngay; không có nút Re-check. Vấn đề đã sửa thu gọn thành ✓ FIXED + việc đã làm + Undo. | `Spec V2.35 §11 BR-29` |
| QC-BR-30 | Approve mở khi không còn MUST FIX. CHECK có thể còn. | `Spec V2.35 §11 BR-30` |
| QC-BR-31 | Delete post hỏi xác nhận. Plan post bị xóa được thay bằng catch-up (Module 6). Không có nút Hold: không làm gì = không đăng. | `Spec V2.35 §11 BR-31` |
| QC-BR-32 | Bên dưới: ✓ N other checks passed (gồm crop) và History (AI run, nguồn, AI thấy gì, các fix, override, người duyệt). Next post ›. | `Spec V2.35 §11 BR-32` |
| QC-BR-33 | Thiếu ảnh được xử lý ngay trong Q2 (trạng thái "No photo"). Không có màn hình riêng. | `Spec V2.35 §11 BR-33` |
| **Overrides** | | |
| QC-BR-34 | Override theo 3 tier. Vấn đề Law / platform không bao giờ được override. | `Spec V2.35 §11 BR-34` |
| QC-BR-35 | Chỉ owner (trong app) hoặc AE (qua điện thoại) được xác nhận override. Staff của salon thì không. | `Spec V2.35 §11 BR-35` |
| QC-BR-36 | Mỗi override ghi log phạm vi (this once / list changed) và người xác nhận. | `Spec V2.35 §11 BR-36` |
| QC-BR-37 | Bài Med spa có liệu trình hoặc thiết bị mặc định skip Google (**spec ghi "still open"**). | `Spec V2.35 §11 BR-37` |
| **Pick photo** | | |
| QC-BR-38 | Mở thẳng từ Pick photo. Tab: SALON PHOTOS (mặc định) · FASTBOY POOL. | `Spec V2.35 §11 BR-38` |
| QC-BR-39 | Salon photos hiện mọi ảnh, poster, design của salon, kèm Upload design. Ảnh dùng được lên trước, sau đó là phần còn lại kèm lý do (Module 5). | `Spec V2.35 §11 BR-39` |
| QC-BR-40 | NOT ADVISED (dùng gần đây, đang ở bài khác, Don't post…) chọn được khi có người nói ai đã OK (owner trong app / AE qua điện thoại, ghi log). CAN'T POST (consent, trẻ em, sản phẩm salon khác…) có hiện nhưng không chọn được. | `Spec V2.35 §11 BR-40` |
| QC-BR-41 | Fastboy pool: AI made và Stock cho nhóm dịch vụ của salon, chỉ ảnh dùng được. | `Spec V2.35 §11 BR-41` |
| QC-BR-42 | Mỗi ảnh có nhãn: Style board / Client sent / AI made · name / Stock · name. | `Spec V2.35 §11 BR-42` |
| QC-BR-43 | Upload một design đã có trong thư viện = chính ảnh đó. Dùng được thì dùng, không thì báo lý do. | `Spec V2.35 §11 BR-43` |
| QC-BR-44 | Pick = ảnh được thay và AI kiểm tra lại ngay. Ở đây không tạo lại bằng AI. | `Spec V2.35 §11 BR-44` |
| **Auto-crop** | | |
| QC-BR-45 | Code crop từng channel quanh khung key-area của AI. Không bao giờ là vấn đề chặn. | `Spec V2.35 §11 BR-45` |
| QC-BR-46 | Key area ≥85% còn thấy (poster có chữ ≥99%) → AUTO-CROP. Không đạt → FIT WITH PADDING (cả ảnh + nền mờ). [Code; key area do AI xác định] | `Spec V2.35 §11 BR-46` |
| QC-BR-47 | Social đổi được từng channel (Crop instead / Fit). Hiện thành badge trên preview. Lựa chọn được ghi log. | `Spec V2.35 §11 BR-47` |
| **Preview & caption** | | |
| QC-BR-48 | Mọi màn hình review · approve · gửi bài đều hiện bài như sẽ hiển thị trên từng channel: crop thật · caption cắt như platform · hashtag · nút CTA. | `Spec V2.35 §11 BR-48` |
| QC-BR-49 | 1 caption dùng cho mọi channel, thông tin chính nằm trong 100 ký tự đầu. | `Spec V2.35 §11 BR-49` |
| QC-BR-50 | Kiểm tra caption do AI viết hoặc đã sửa: giá / dịch vụ so với profile · Don't post · chính tả · 5–10 hashtag · claim bị cấm · booking link. Lỗi → gạch chân đỏ + lý do + sửa 1 chạm. Send / Approve bị chặn tới khi sửa xong. | `Spec V2.35 §11 BR-50` |
| QC-BR-51 | Team view thêm khung AI đỏ, vùng an toàn xanh và nhãn channel. Desktop hiện mọi channel cạnh nhau (mobile dùng tab). | `Spec V2.35 §11 BR-51` |
| **Team UI language** | | |
| QC-BR-53 | Mặc định tiếng Anh đơn giản kèm icon, màu. Thuật ngữ chính có nút "i" với ghi chú tiếng Việt ngắn. | `Spec V2.35 §11 BR-53` |
| QC-BR-54 | Công tắc "Tiếng Việt" theo từng user (Settings) là lớp trợ giúp, không phải bản dịch đầy đủ: nút, tên + lý do vấn đề, lựa chọn, gợi ý, trạng thái, toast, tile, filter. | `Spec V2.35 §11 BR-54` |
| QC-BR-55 | Không bao giờ dịch: caption và mọi chữ của khách, dữ liệu salon, PASSED / CHECK / MUST FIX, tên channel, ID, log. | `Spec V2.35 §11 BR-55` |
| QC-BR-56 | Danh sách cố định khoảng 150 chuỗi trong code. Không dịch máy trực tiếp. Đổi ngôn ngữ không bao giờ đổi luồng hay bố cục. | `Spec V2.35 §11 BR-56` |
| **What the customer sees** (phần desktop thấy được) | | |
| QC-BR-59 | Poster: "Change 1 of 2 free", lần thứ 3 → Support (hiện trên app — ngoài phạm vi). Một lần thay đổi quay lại Social QC (desktop), rồi sang Q4 lần nữa. | `Spec V2.35 §11 BR-59` |

## Ngoại lệ cần test

| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| QC-EC-01 | AI và người không đồng ý | Người thắng. Ghi log để tinh chỉnh AI. | `Spec V2.35 §11 EC-01` |
| QC-EC-02 | MUST FIX còn dưới 2h trước giờ đăng | Fast lane. Không sửa kịp → Frozen (Module 6): không gửi, Social hoặc AE duyệt slot mới. | `Spec V2.35 §11 EC-02` |
| QC-EC-03 | Một channel fail | Approve theo từng channel. Channel fail bị chặn kèm vấn đề cụ thể. | `Spec V2.35 §11 EC-03` |
| QC-EC-04 | Promo / poster chưa được duyệt | Nhắc urgent cho khách + AE. HOLD. Không quyết trong 48h → Manager, quyết cùng AE và khách. Không bao giờ tự đăng. | `Spec V2.35 §11 EC-04` |
| QC-EC-05 | Yêu cầu thay đổi trong vòng 24h | "Too close · contact Support". Frozen tới khi Support xác nhận và Social hoặc AE duyệt (Module 6). | `Spec V2.35 §11 EC-05` |
| QC-EC-06 | Khách đổi request sau khi đã duyệt | Quay lại Social QC. Promo / poster cần duyệt lại. | `Spec V2.35 §11 EC-06` |
| QC-EC-07 | Mặt người hoặc trẻ vị thành niên không có consent | Crop hoặc thay. Không bao giờ đăng. | `Spec V2.35 §11 EC-07` |
| QC-EC-08 | Ảnh của salon khác | Code chặn. | `Spec V2.35 §11 EC-08` |
| QC-EC-09 | Xung đột Don't post | MUST FIX. | `Spec V2.35 §11 EC-09` |
| QC-EC-10 | Bản sao của bài gần đây | CHECK. Gợi ý ảnh khác. | `Spec V2.35 §11 EC-10` |
| QC-EC-11 | Thiếu thông tin promo | Hỏi AE hoặc khách. Không bao giờ đoán. | `Spec V2.35 §11 EC-11` |
| QC-EC-12 | Không liên lạc được khách | AE phải liên lạc. AE có thể approve sau cuộc gọi, ghi log "AE · by phone". | `Spec V2.35 §11 EC-12` |
| QC-EC-13 | Nhiều bài PASSED cùng lúc | Mỗi bài auto-approve riêng (công tắc on) hoặc chờ trong Posts (off). Không bulk approve. CHECK / MUST FIX mở từng bài. | `Spec V2.35 §11 EC-13` |
| QC-EC-14 | Đã duyệt nhưng salon tạm dừng dịch vụ | Quy tắc package chặn đăng. Quay về Waiting. Khách được báo. | `Spec V2.35 §11 EC-14` |
| QC-EC-15 | Staff duyệt, owner không đồng ý | Người duyệt ghi log kèm tên staff. Owner có thể yêu cầu sửa (>24h) hoặc gỡ. | `Spec V2.35 §11 EC-15` |
| QC-EC-16 | Promo đang HOLD | Thuộc luồng chuyển Manager sau 48h. Thấy trên Manager Dashboard. | `Spec V2.35 §11 EC-16` |
| QC-EC-17 | Sửa sau khi duyệt, gần giờ đăng | Chưa đẩy gì sớm. Sửa được tới khóa 1h. Sau khóa → slot kế tiếp hoặc Support. | `Spec V2.35 §11 EC-17` |
| QC-EC-18 | Đăng nhập channel hết hạn | Channel đó fail → Exception Center + task AE. Channel khác vẫn đăng. | `Spec V2.35 §11 EC-18` |
| QC-EC-19 | Bài có 2+ vấn đề | 1 dòng Work queue, 1 trang review. Sửa theo thứ tự bất kỳ. Approve khi không còn MUST FIX. | `Spec V2.35 §11 EC-19` |
| QC-EC-20 | Sửa caption xóa luôn vấn đề caption khác | Cả hai chuyển FIXED (1 lần kiểm tra; do code nếu dùng Use AI fix). | `Spec V2.35 §11 EC-20` |
| QC-EC-21 | Thay ảnh bằng ảnh pool | Áp quy tắc mặt AI made / Stock (không cần consent). AI kiểm tra lại ngay. | `Spec V2.35 §11 EC-21` |
| QC-EC-22 | Không có ảnh salon dùng được và pool của group trống (vd. barber) | Chỉ còn Pick photo hoặc Delete post. AE được yêu cầu xin ảnh. | `Spec V2.35 §11 EC-22` |
| QC-EC-23 | Owner vẫn muốn dùng ảnh Don't post | "Just this once" hoặc "Remove from Don't post", owner xác nhận trong app hoặc AE qua điện thoại. Ghi log OVERRIDE. | `Spec V2.35 §11 EC-23` |
| QC-EC-24 | Mặt người, trẻ em, thương hiệu khác hoặc claim | Override bị khóa. Sửa, thay hoặc xóa. | `Spec V2.35 §11 EC-24` |
| QC-EC-25 | Vấn đề chỉ trên Google | Skip Google. Channel khác vẫn đăng. Ghi log GOOGLE SKIPPED. | `Spec V2.35 §11 EC-25` |
| QC-EC-26 | Ảnh dọc trên Google 4:3 hoặc Website 16:9 | Auto-crop quanh key area. Nếu cắt >15% → fit with padding. Poster → luôn fit. | `Spec V2.35 §11 EC-26` |
| QC-EC-27 | Spot check phát hiện vấn đề AI đã cho PASSED | Hold: bài dừng, tính là AI MISSED, xem lại prompt và quy tắc. | `Spec V2.35 §11 EC-27` |
| QC-EC-28 | Ảnh không gửi được tới AI | Không lưu kết quả, hiện lỗi. Không bao giờ CHECK / MUST FIX "vì không có ảnh". | `Spec V2.35 §11 EC-28` |
| QC-EC-29 | Staff salon cố xác nhận override | Không được phép. Chỉ owner trong app hoặc AE qua điện thoại. | `Spec V2.35 §11 EC-29` |
| QC-EC-30 | Lỡ xóa bài | Undo được tới khóa 1h trước giờ đăng. Ghi log. | `Spec V2.35 §11 EC-30` |

## Tiêu chí chấp nhận

| ID | Tiêu chí | Nguồn |
|---|---|---|
| QC-AC-01 | Mọi bài có nhãn AI trước khi bất kỳ người nào thấy. | `Spec V2.35 §11 AC-01` |
| QC-AC-02 | Tuyến do quy tắc quyết (loại bài, package), không do người. | `Spec V2.35 §11 AC-02` |
| QC-AC-03 | MUST FIX chặn approve. CHECK cần người xem qua. PASSED tự approve khi công tắc on (Spot check 5 bài / ngày). | `Spec V2.35 §11 AC-03` |
| QC-AC-04 | Vấn đề hiện theo từng channel và trên ảnh (khung, vùng an toàn). | `Spec V2.35 §11 AC-04` |
| QC-AC-05 | Bài thường tự đăng theo mặc định (giải thích cho khách, AE có talk track). Promo / poster luôn cần khách hoặc AE duyệt, không thì HOLD. | `Spec V2.35 §11 AC-05` |
| QC-AC-07 | Approve chuyển bài sang Ready. Việc đăng thuộc Module 10. | `Spec V2.35 §11 AC-07` |
| QC-AC-08 | Mọi quyết định ghi log ai, khi nào, nhãn, lý do. Người duyệt cuối luôn được ghi. | `Spec V2.35 §11 AC-08` |
| QC-AC-09 | Scheduler đăng đúng giờ đăng. Không đẩy gì lên Meta sớm. Khóa sửa 1h trước. | `Spec V2.35 §11 AC-09` |
| QC-AC-10 | 1 trang review / bài hiện mọi vấn đề kèm cách sửa riêng. Mọi thay đổi được kiểm tra lại ngay: chỉ bằng code với Use AI fix, bằng AI với phần còn lại. | `Spec V2.35 §11 AC-10` |
| QC-AC-11 | Override theo 3 tier. Law / platform không bao giờ override được. Mọi override ghi log phạm vi và người xác nhận. | `Spec V2.35 §11 AC-11` |
| QC-AC-12 | Pick photo hiện Salon photos trước, sau đó Fastboy pool. Mọi ảnh salon đều hiện lý do không dùng được. Not advised = chọn được khi có người OK. Can't post = không chọn được. Pool chỉ hiện ảnh dùng được. | `Spec V2.35 §11 AC-12` |
| QC-AC-13 | Mọi channel có auto-crop hoặc fit. Không cắt mất phần quan trọng. Lựa chọn được ghi log. | `Spec V2.35 §11 AC-13` |
| QC-AC-14 | Quy tắc profile group, style board và photo style guide nằm trong mọi call AI QC. | `Spec V2.35 §11 AC-14` |
| QC-AC-15 | Auto-approve là 1 công tắc Admin / vertical, mặc định off, chỉ bật sau test gate (≥95% đúng, 0 bỏ sót mặt / trẻ em, ≤5% báo nhầm). Bật trước gate = cảnh báo + ghi log. | `Spec V2.35 §11 AC-15` |

## Liên quan tới module khác
- **M6 Content Plan:** nhãn hiển thị theo M6; Frozen / phương án AI khi đổi trong 24h; plan post bị xóa được thay bằng catch-up. — `§11 Phiên bản mục`, `§11 BR-17`, `BR-31`, `EC-02`, `EC-05`
- **M8 Work Queue:** CHECK / MUST FIX → 1 item / bài (item 18 Post review); Spot check = 1 item / ngày; bài PASSED không tạo item; màn Settings (ST) chứa công tắc Auto-approve. — `§11 BR-03`, `BR-08`; `Spec V2.35 §10 BR-02`, `BR-04`, `Screens ST`
- **M5 Asset Library:** lý do ảnh không dùng được trong Pick photo. — `§11 BR-39`
- **M10 Schedule + Publish:** sau Approve (Ready) việc đăng thuộc M10; trạng thái Delayed. — `§11 BR-04`, `§11 Data and states`
- **M11 Exception Center:** channel hết hạn đăng nhập → Exception Center + task AE. — `§11 EC-18`
- **M13 Management Dashboard:** promo HOLD hiện trên Manager Dashboard. — `§11 EC-16`

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Phiên bản lệch:** dòng "Phiên bản mục" = DETAILED V2.10 và Change Log V2.35 ghi M9 V2.10, nhưng trang Status ghi Module 9 = V2.7; nội dung thân mục **không** có các thay đổi của Change Log V2.29 (M9 V2.8) và V2.35 (M9 V2.10). Thân mục có thể cũ hơn tiêu đề. — `§11 header`; `Spec V2.35 Status`; `Spec V2.35 Change Log V2.29`, `V2.35`
2. **Card "Posts on" (Change Log V2.35):** mỗi bài có 1 công tắc / channel kèm lý do, tới khóa 1h, luôn còn ít nhất 1 channel bật — chưa có trong thân mục. Có dùng làm Expected không? — `Spec V2.35 Change Log V2.35`
3. **Skip Google:** thân mục coi Skip Google là nút riêng của tier Google only (BR-28, EC-25), Change Log V2.35 ghi Skip Google *là* công tắc Google trong Posts on, và vấn đề của channel đã tắt vẫn hiện nhưng không giữ bài. Theo bản nào? — `§11 BR-28`, `EC-25`; `Change Log V2.35`
4. **Kiểm tra mới chưa có trong thân mục:** Channel rules check (caption / video quá dài, loại file channel không nhận → MUST FIX cho channel đó), Giveaway check (CHECK), dòng Rules từng channel trong danh sách passed. — `Change Log V2.29`
5. **Tiếng Việt:** AI-05 ghi "Not built yet" và BR-53–56 mô tả lớp trợ giúp bật theo user; Change Log V2.29 chọn (a) "Thấy gì / Cách sửa" bằng tiếng Việt cho team Social. Hiện tại hành vi nào đúng? — `§11 AI-05`, `BR-53`–`BR-56`; `Change Log V2.29`
6. **STOCK:** BR-41, BR-42, EC-21 vẫn có ảnh Stock trong Fastboy pool; Change Log V2.26 ghi "STOCK is off everywhere" (Approve từ chối bài dùng ảnh STOCK), V2.20 ghi pool STOCK tạm tắt. — `§11 BR-41`, `BR-42`, `EC-21`; `Change Log V2.20`, `V2.26`
7. **Crop poster mâu thuẫn:** BR-46 cho poster có chữ AUTO-CROP nếu key area ≥99%; EC-26 ghi "Posters → always fit". — `§11 BR-46`, `EC-26`
8. **Ngưỡng crop:** BR-46 dùng "key area ≥85% visible", EC-26 dùng "would cut >15%" — có phải cùng một ngưỡng? — `§11 BR-46`, `EC-26`
9. **Bật công tắc khi đã có bài PASSED đang chờ:** tiêu đề mục ghi "on = waiting Passed posts approved too" nhưng thân mục không mô tả. — `§11 header`
10. **Gate auto-approve:** hệ thống biết "đã qua gate" bằng cách nào để hiện cảnh báo "before gate"? Màn ST được screens.md ghi "not in spec"; M8 ghi Manager · Admin còn §11 ghi chỉ Admin. — `§11 Data and states`, `BR-06`; `§10 Screens ST`
11. **Hold:** Q1 có "PASSED rows view only + Hold", Q7 có Hold, nhưng BR-31 ghi Q2 "No Hold button". Xác nhận Hold chỉ có ở Q1 / Q7. — `§11 Screens Q1`, `Q7`; `BR-31`
12. **"14 checks"** ở AI-01 không được liệt kê thành danh sách 14 mục; bảng Check không khớp số đếm rõ ràng. — `§11 AI-01`
13. **Chưa định nghĩa:** "Fast lane" (EC-02, urgent request); trạng thái "Waiting" ở EC-14 là Waiting approval hay khác; Spot check khi trong ngày có <5 bài auto-approved hoặc <5 salon khác nhau. — `§11 EC-02`, `EC-14`, `BR-08`
14. **Med spa skip Google** spec ghi "still open". — `§11 BR-37`
15. **Duyệt promo / poster trên desktop:** khách duyệt trên app (ngoài phạm vi); Change Log V2.25 có ghi "no customer approval while there is no owner app" (cho M6). Trên DEV hiện tại promo / poster được duyệt bằng APPROVE BY PHONE (Q6) hay cách khác? — `§11 BR-13`, `Screens Q6`; `Change Log V2.25`

## Task đã test (Done)

| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
