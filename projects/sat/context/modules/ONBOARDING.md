# Module: Onboarding · tag `@mod-onboarding`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s03-module-1-onboarding.md](../../spec/sections/s03-module-1-onboarding.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.

## Mục đích
Chủ salon trả lời vài câu hỏi đơn giản (~5 phút) để hệ thống biết salon làm dịch vụ gì, thích phong cách nào, có được dùng ảnh của salon không, có logo chưa — và không hỏi lại lần nữa (`Spec V2.35 §3 Goal`). Kết quả là **một Salon Profile sạch**, các module sau (Package Rules, Assets, Content Plan, Create, QC) dùng lại, không nhập lại (`Spec V2.35 §3 AC-18`).

## Phạm vi test (desktop)
| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| — | **Module này không có màn hình desktop riêng** — mọi màn hình Onboarding là của Customer trên Social App | — | `spec/screens.md` mục 1 · `Spec V2.35 §3 Screens` |

Kết quả của Onboarding chỉ kiểm tra được **gián tiếp** trên desktop, qua màn hình của module khác:
- P7 Salons (tìm salon) và P6 Salon profile (internal) + History (P5) — AE · Social · Manager (`Spec V2.35 §4 Screens`).
- Work queue item **30** Business info change · call (AE) và item **31** Style follow-up / setup call (AE + Social) (`Spec V2.35 §10 Data and states`).
- Work queue item **37** Design job (Designer) — liên quan logo do designer làm (`Spec V2.35 §10 Data and states`).

**Ngoài phạm vi (Customer · Social App):** 01, 02, 03, 04, 05, 06, 06b, 06c, 07, 07a, 07a2, 08, E1, E2, E3, E4, E5, E6, E7, E7b, E8, E9, E12, O1, O2, O3 — và các quy tắc chỉ thuộc app: BR-01, BR-02, BR-03, BR-04, BR-05, BR-06, BR-08, BR-09, BR-10, BR-15, BR-18, BR-19, BR-20, BR-25, BR-27, BR-28, BR-29, BR-30, BR-31, BR-32, BR-35, BR-36, BR-37, BR-46, BR-47, BR-48, EC-01, EC-03, EC-04, EC-05, EC-07, EC-11, EC-12, EC-17, AC-01, AC-02, AC-03, AC-05, AC-07, AC-08, AC-12, AC-16, AC-19, AC-21.

## Vai trò & quyền (desktop)
| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| AE · Support | Xác nhận thay đổi thông tin doanh nghiệp qua điện thoại; theo dõi (follow up) style; chạy setup call cùng Social Setup | Màn hình của khách không bao giờ hiện chữ "AE" (khách chỉ thấy "Support") | `Spec V2.35 §3 Roles`, `§3 BR-37` |
| AE của salon | Là người xác nhận thay đổi Name / address / phone (không phải Social) | Social không xác nhận thay đổi thông tin doanh nghiệp | `Spec V2.35 §3 BR-07`, `§3 EC-02` |
| Social | Kết nối kênh (channels) trong setup call; chuẩn bị sẵn logo và Facebook cover **trước** setup call | — | `Spec V2.35 §3 Roles`, `§3 BR-42` |
| Designer | Làm bản nháp logo riêng (custom logo) trong 3–5 ngày làm việc | — | `Spec V2.35 §3 Roles`, `§3 EC-13` |
| Manager · Admin | Spec Module 1 không nêu quyền riêng | — | `Spec V2.35 §3 Roles` (không có dòng Manager/Admin) |

## Dữ liệu & trạng thái
**Trạng thái onboarding**

| State | Ý nghĩa | Nguồn |
|---|---|---|
| Not Started | Khách chưa mở onboarding | `Spec V2.35 §3 Data and states` |
| In Progress | Khách đang làm 7 bước; câu trả lời lưu sau mỗi bước | `Spec V2.35 §3 Data and states` |
| Needs Info | Thiếu thông tin, vd. dữ liệu CRM hoặc kết nối kênh | `Spec V2.35 §3 Data and states` |
| Customer Confirmed | Khách đã làm xong các bước | `Spec V2.35 §3 Data and states` |
| Ready for Setup | Team có thể bắt đầu setup | `Spec V2.35 §3 Data and states` |
| Setup In Progress | Team kết nối kênh, chuẩn bị logo và cover | `Spec V2.35 §3 Data and states` |
| Ready | Setup xong | `Spec V2.35 §3 Data and states` |

**Style status:** Auto (đủ thông tin) · Default (cần follow-up) · Confirmed (`Spec V2.35 §3 Data and states`).

**Các phần của profile do onboarding tạo ra**

| Phần | Nội dung | Nguồn |
|---|---|---|
| Business | Name, address, booking URL, package, start date | `Spec V2.35 §3 Data and states` |
| Services | Categories, nail services, dịch vụ "Other" tự nhập, main service, vertical config | `Spec V2.35 §3 Data and states` |
| Target customer | Chỉ có độ tuổi (age range) | `Spec V2.35 §3 Data and states` |
| Capability | Salon làm tốt gì, vd. Short Strong · Long Some · Complex Art Limited | `Spec V2.35 §3 Data and states` |
| Visual direction | Style words + ID các mẫu liked / disliked | `Spec V2.35 §3 Data and states` |
| Avoid | Lấy từ dislikes ở bước 04, khách xác nhận | `Spec V2.35 §3 Data and states` |
| Media source | AI content luôn bật; salon photos on/off; consent version và thời gian | `Spec V2.35 §3 Data and states` |
| Brand | Logo riêng, AI direction hoặc custom designer; màu, frame, QR tới booking | `Spec V2.35 §3 Data and states` |

**Exception flags:** Missing CRM data (01) · Missing social connection (E8) · Logo needs action (E6) · Customer media consent required (E4) · Custom designer request pending (E7) · Customer requested profile correction (E2) (`Spec V2.35 §3 Data and states`).

**Vertical** (quy định khuôn mặt trong ảnh)

| Vertical | Gồm | Quy định | Nguồn |
|---|---|---|---|
| Hands & Feet | Nails | Không bắt buộc có mặt, nên crop | `Spec V2.35 §3 Data and states` |
| Face | Lash, Brow, Facial, Makeup, PMU | Cho phép mặt, là chủ thể chính; before/after bị giới hạn trong ads | `Spec V2.35 §3 Data and states` |
| Hair | Hair, Barber | Cho phép mặt | `Spec V2.35 §3 Data and states` |
| Body & Space | Spa, Massage, Waxing, Wellness | Hạn chế mặt, ưu tiên phòng / sản phẩm; ảnh cơ thể kín đáo | `Spec V2.35 §3 Data and states` |
| Med spa | Botox, Laser, Injectables | Cẩn thận; claim sức khỏe và quyền riêng tư bệnh nhân cần legal review | `Spec V2.35 §3 Data and states` |

- Mỗi vertical config quyết định bộ mẫu (04), lựa chọn capability (03), avoid samples, quy định mặt/crop (E3) và content mix mặc định (`Spec V2.35 §3 Data and states`).
- Các module sau đọc **profile sạch**, không đọc câu trả lời thô (`Spec V2.35 §3 Data and states`).
- **Toàn bộ AI của onboarding chưa được xây trong app** (AI-01 … AI-06 đều ghi "Not built yet") (`Spec V2.35 §3 What the AI does`).

## Quy tắc nghiệp vụ (desktop)
| ID | Quy tắc | Nguồn |
|---|---|---|
| ONB-BR-07 | Đổi Name, address hoặc phone = một change request. AE của salon xác nhận qua điện thoại (Work queue item 30), rồi CRM cập nhật. Mọi thay đổi lưu trong History (before → after, ai, khi nào) | `Spec V2.35 §3 BR-07` |
| ONB-BR-11 | Main service quyết định trọng số bộ mẫu và content mix. Dịch vụ "Other" tự nhập không bao giờ xuất hiện trong main service | `Spec V2.35 §3 BR-11` |
| ONB-BR-12 | Điều salon làm được (03 Capability) và phong cách salon muốn (04) được lưu **tách riêng** | `Spec V2.35 §3 BR-12` |
| ONB-BR-13 | Ảnh capability và bộ mẫu style cố định theo vertical, không do AI tạo: team chọn và gắn tag. Mọi salon cùng kích thước bộ mẫu. QC dùng cả hai về sau | `Spec V2.35 §3 BR-13` |
| ONB-BR-14 | Dislike trên avoid samples (móng dài, bling, chân, mặt, nền tối, trông như AI) trở thành danh sách Avoid | `Spec V2.35 §3 BR-14` |
| ONB-BR-16 | Không có câu hỏi, trường hay suy đoán nào về chủng tộc (race), dân tộc (ethnicity) hay màu da (skin tone) | `Spec V2.35 §3 BR-16` |
| ONB-BR-17 | Chỉ lưu ID các mẫu liked / disliked | `Spec V2.35 §3 BR-17` |
| ONB-BR-21 | Consent có trước mọi upload. Lưu: user, thời gian, IP hoặc thiết bị, phiên bản terms | `Spec V2.35 §3 BR-21` |
| ONB-BR-22 | Phiên bản terms mới phải được đồng ý trước khi ảnh upload mới được dùng theo terms đó | `Spec V2.35 §3 BR-22` |
| ONB-BR-23 | Đủ thông tin = services đã xác nhận VÀ (5+ likes ở 04 HOẶC 3+ ảnh) → AI làm style, khách xác nhận 1 chạm. **Không** có team review | `Spec V2.35 §3 BR-23` |
| ONB-BR-24 | Không đủ thông tin → Default style theo main service và vertical; khách đi tiếp. AE nhận một CRM task; Home của khách hiện E5 | `Spec V2.35 §3 BR-24` |
| ONB-BR-26 | 06c chỉ có LOOKS GOOD hoặc USE CLOSEST MATCH. Closest match = "needs follow-up" + AE task | `Spec V2.35 §3 BR-26` |
| ONB-BR-33 | Logo mới do designer làm (2026 sheet): Growth / Ultra được 1 logo mới khi chưa có logo. Starter dùng logo riêng hoặc logo lấy từ biển hiệu/danh thiếp; muốn logo mới = Upgrade (Ask Support). Không có giá, không có bước báo giá | `Spec V2.35 §3 BR-33` |
| ONB-BR-34 | CONTACT MY SUPPORT: SEND A REQUEST (được theo dõi, là request của Module 4) hoặc Call Support. Cuộc gọi được ghi lại thành một request | `Spec V2.35 §3 BR-34` |
| ONB-BR-38 | Style Auto hoặc Confirmed → plan chạy bình thường | `Spec V2.35 §3 BR-38` |
| ONB-BR-39 | Style Default hoặc Closest match → plan vẫn chạy, bắt đầu bằng post style nhẹ (reviews, promos, services, notices). Social QC như bình thường | `Spec V2.35 §3 BR-39` |
| ONB-BR-40 | Urgent request hợp lệ và ảnh của khách (có consent) có thể đăng bất cứ lúc nào | `Spec V2.35 §3 BR-40` |
| ONB-BR-41 | Logo chưa sẵn sàng → post vẫn đăng, không có logo hay frame. Logo không bao giờ chặn đăng bài | `Spec V2.35 §3 BR-41` |
| ONB-BR-42 | Social có sẵn logo và Facebook cover trước setup call (tạm thời dùng AI direction khách đã chọn) | `Spec V2.35 §3 BR-42` |
| ONB-BR-43 | Câu trả lời onboarding là sở thích lâu dài (permanent preferences) | `Spec V2.35 §3 BR-43` |
| ONB-BR-44 | Sau onboarding, yêu cầu một lần ("no red nails this week") không bao giờ đổi profile | `Spec V2.35 §3 BR-44` |
| ONB-BR-45 | Yêu cầu lâu dài ("never extra-long nails") phải hỏi "Save this preference for future posts?" trước (Module 2 P3) | `Spec V2.35 §3 BR-45` |

## Ngoại lệ cần test
| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| ONB-EC-02 | Thông tin doanh nghiệp sai (E2) | Name, address, phone → change request, gọi điện vào giờ khách tiện, rồi mới cập nhật CRM. AE của salon xác nhận (không phải Social). Lưu History. Website và IG lưu ngay. Booking URL, package, start date vẫn khóa | `Spec V2.35 §3 EC-02` |
| ONB-EC-06 | Khách không tick consent | Tiếp tục không dùng media của salon: chỉ AI và nội dung có bản quyền. Setup vẫn đi tiếp | `Spec V2.35 §3 EC-06` |
| ONB-EC-08 | Default style hoặc closest match (E5) | Banner trên Home của khách; AE nhận một CRM task | `Spec V2.35 §3 EC-08` |
| ONB-EC-09 | Khách bỏ qua gần hết (E11) | Default style, banner E5, AE follow-up | `Spec V2.35 §3 EC-09` |
| ONB-EC-10 | File logo có vấn đề (E6) | Chất lượng thấp → cảnh báo; Use anyway = "Logo needs action". Nền được tự xử lý. Sai loại file bị chặn | `Spec V2.35 §3 EC-10` |
| ONB-EC-13 | Khách yêu cầu custom logo (E7b) | "Custom logo requested". Designer làm nháp trong 3–5 ngày làm việc, trước khi setup kết thúc. Duyệt trong app rồi mới dùng. Post vẫn đăng với AI direction. Social và AE được báo | `Spec V2.35 §3 EC-13` |
| ONB-EC-14 | Logo chưa sẵn sàng (E10) | Post đăng không có logo hay frame | `Spec V2.35 §3 EC-14` |
| ONB-EC-15 | Chưa kết nối social (E8) | AE và Social Setup đặt lịch setup call. Không có escalation theo số ngày. Logo và cover sẵn sàng cho cuộc gọi | `Spec V2.35 §3 EC-15` |
| ONB-EC-16 | Salon có website riêng (E9) | URL không bắt buộc. Quyết định trong cuộc gọi: site mới (mặc định), trỏ domain, liên kết cả hai, hoặc giữ site cũ (Website "Limited"). Không lưu mật khẩu trong app | `Spec V2.35 §3 EC-16` |
| ONB-EC-18 | Package đổi trong lúc onboarding (O3) | Quyền lợi (entitlements) được tính lại (vd. giờ được custom logo) | `Spec V2.35 §3 EC-18` |
| ONB-EC-19 | Khách không đồng ý terms | Chỉ AI và nội dung có bản quyền. Setup không bị chặn | `Spec V2.35 §3 EC-19` |

## Tiêu chí chấp nhận
| ID | Tiêu chí | Nguồn |
|---|---|---|
| ONB-AC-04 | Không có câu hỏi, trường hay suy đoán về race, ethnicity, skin tone | `Spec V2.35 §3 AC-04` |
| ONB-AC-06 | Capability và desired style lưu tách riêng. Avoid lấy từ dislikes ở 04 | `Spec V2.35 §3 AC-06` |
| ONB-AC-09 | Thay đổi Name, address, phone chỉ tới CRM sau cuộc gọi của Support/AE | `Spec V2.35 §3 AC-09` |
| ONB-AC-10 | Consent (05) có trước mọi upload; ô không bao giờ tick sẵn; lưu version, time, user | `Spec V2.35 §3 AC-10` |
| ONB-AC-11 | Đủ thông tin → auto style, xác nhận 1 chạm. Không đủ → Default style, AE task, Home banner | `Spec V2.35 §3 AC-11` |
| ONB-AC-13 | Plan chạy với style Auto, Confirmed hoặc Default (Default bắt đầu nhẹ). Urgent request và ảnh khách đăng được bất cứ lúc nào | `Spec V2.35 §3 AC-13` |
| ONB-AC-14 | Thiếu logo không bao giờ chặn post. Logo và FB cover sẵn sàng trước setup call | `Spec V2.35 §3 AC-14` |
| ONB-AC-15 | Logo mới: một hành động REQUEST A NEW LOGO; Growth / Ultra được 1 lần khi chưa có logo; Starter dùng logo riêng/logo lấy lại (mới = Upgrade). E7b hiện 3–5 ngày làm việc. Social và AE được báo | `Spec V2.35 §3 AC-15` |
| ONB-AC-17 | Kết nối social theo cuộc gọi AE + Social Setup | `Spec V2.35 §3 AC-17` |
| ONB-AC-18 | Tạo ra một Salon Profile sạch, cấp dữ liệu cho Package Rules, Assets, Content Plan, Create và QC, không nhập lại | `Spec V2.35 §3 AC-18` |
| ONB-AC-20 | Ảnh capability và bộ mẫu style cố định theo vertical (không do AI tạo); mọi salon cùng kích thước bộ mẫu | `Spec V2.35 §3 AC-20` |

## Liên quan tới module khác
- **Salon Profile (`@mod-salon-profile`)**: onboarding tạo ra profile; profile, History, trạng thái hiển thị nội bộ ở P6 (`Spec V2.35 §3 AC-18`, `§4 Screens`).
- **Work Queue (`@mod-work-queue`)**: item 30 Business info change · call, item 31 Style follow-up / setup call, item 37 Design job (`Spec V2.35 §3 BR-07`, `§10 Data and states`).
- **Package Rules (`@mod-package-rules`)**: quyền logo theo package; package đổi → tính lại entitlements; profile cấp cho Package Rules (`Spec V2.35 §3 BR-33`, `§3 EC-18`, `§3 AC-18`).
- **Request / Ticket (Module 4)**: SEND A REQUEST / Call Support được ghi thành request (`Spec V2.35 §3 BR-34`).
- **Content Plan, Create, QC**: style status quyết định cách plan bắt đầu (Default → post nhẹ); bộ mẫu theo vertical được QC dùng (`Spec V2.35 §3 BR-13`, `§3 BR-38`, `§3 BR-39`).
- Change Log liên quan desktop:
  - V2.22: E2 do AE của salon xác nhận (item 30), mọi thay đổi vào History; ảnh capability và bộ mẫu cố định theo vertical, QC dùng; Contact my Support = Send a request + Call (`Spec V2.35 Change Log V2.22`).
  - V2.21: logo theo 2026 sheet — Growth / Ultra 1 logo mới khi chưa có, Starter dùng logo riêng hoặc lấy lại (`Spec V2.35 Change Log V2.21`).

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. Mọi màn hình Onboarding là Customer · Social App (mobile) → module **không có màn hình desktop**. QA xác nhận có giữ module này trong phạm vi test không, hay chỉ kiểm tra gián tiếp qua P6 / Work queue item 30, 31, 37 (`spec/screens.md` mục 1).
2. BR-24 / EC-08 ghi "AE gets a CRM task", trong khi Work queue có item 31 "Style follow-up / setup call" (`§10`) — task nằm ở CRM, ở Work queue của Aisocial, hay cả hai?
3. 7 trạng thái onboarding và các Exception flags (`§3 Data and states`) hiển thị ở màn hình desktop nào? Spec Module 1 không nói; Module 2 chỉ ghi "Status: Setup status, style status. Set by the system" (`§4 Data and states`).
4. Phiên bản: header mục ghi `LOCKED V1.7`, khớp Change Log V2.22 (M1 V1.7); nhưng trang Status ghi "Module 1 · V1.5 · locked" và "V1.6–V1.9 left Module 1 unchanged" (`status-status.md`) → xác nhận V1.7 là bản hiện hành.
5. Spec ghi "None of the onboarding AI is built in the app yet" (`§3 What the AI does`) → các quy tắc phụ thuộc AI (auto style BR-23, kiểm tra ảnh, logo AI) hiện có test được không?
6. EC-09 nhắc màn hình E11, EC-14 nhắc E10, nhưng danh sách màn hình không có E10, E11 (`§3 Screens`, `spec/screens.md`).
7. BR-33 (logo theo 2026 sheet, "no price") mâu thuẫn với Module 3 (§5 Data and states: Custom logo add-on $150 cho Starter/Growth; EC-31). Change Log V2.21 ghi add-on $150 "not on the sheet [default: not offered]".
8. BR-13 "the team picks and tags them" — team làm việc này ở màn hình desktop nào? Spec không nêu.
9. "Social Setup" (EC-15, AC-17) có phải là vai trò Social không, hay là người/nhóm riêng?
10. Designer: s17 không có sidebar cho Designer (`Spec V2.35 §17 Sidebar per role`) → Designer làm custom logo trên màn hình nào (item 37 Design job?).

## Task đã test (Done)
| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
