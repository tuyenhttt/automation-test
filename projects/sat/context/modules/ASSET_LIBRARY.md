# Module: Asset Library · tag `@mod-asset-library`

> **Quy tắc:** chỉ ghi nghiệp vụ **đã xác nhận**, mỗi dòng có nguồn (`SAT-xxx`, link spec, `QA xác nhận yyyy-mm-dd`).
> **Không** lấy từ source code hay hành vi hiện tại của hệ thống. Quan sát chưa xác nhận → chỉ ghi ở mục "Quan sát, chưa xác nhận".
> Mỗi dòng có **ID, Nguồn, Ngày xác nhận**. Comment tracker chưa được QA xác nhận **không** phải nguồn. Quy tắc đã có → **sửa / thay thế** đúng dòng đó (giữ ID), nội dung cũ chuyển xuống "Lịch sử thay đổi" — không thêm dòng trùng. Requirement mới mâu thuẫn → hỏi QA/BA, không tự sửa (CLAUDE.md 5.3).
> **QA duyệt 2026-11-30** — soạn từ Spec V2.35 (chỉ phạm vi desktop). **Ngày xác nhận của mọi dòng = 2026-11-30** trừ khi ghi khác. Điều nằm trong mục "Điểm cần QA xác nhận" **vẫn là `[CẦN XÁC NHẬN]`** (QA chưa trả lời) → chưa dùng làm Expected; tổng hợp: [OPEN_QUESTIONS.md](../OPEN_QUESTIONS.md).
> Nguồn chi tiết (nguyên văn): [spec/sections/s07-module-5-asset-library.md](../../spec/sections/s07-module-5-asset-library.md). Khi viết Expected Result, đối chiếu nguyên văn spec + task Linear; hai bên khác nhau → `[CẦN XÁC NHẬN]`.
> **Lưu ý phiên bản:** mục spec ghi `DETAILED V1.8` (= bản mới nhất trong Change Log), nhưng nội dung vẫn dùng tên cũ (Mark OK, Hide / Reject tách riêng, AVAILABLE / PICKED) mà Change Log V2.34 đã đổi → xem "Điểm cần QA xác nhận" mục 1.

## Mục đích
- Nơi lưu ảnh và video của từng salon. Với mỗi ảnh biết: ai gửi, có được đăng không, và post nào đã dùng nó. — `Spec V2.35 §7 Goal`

## Phạm vi test (desktop)
| Mã màn hình | Tên | Vai trò | Nguồn |
|---|---|---|---|
| A1 | Asset library — mỗi lần 1 salon, filters, Upload for salon | Social (sidebar Assets: Social, Manager · Admin) | `Spec V2.35 §7 Screens A1`, `screens.md §5`, `s17 Sidebar per role` |
| A2 | Asset detail — checklist "Can this be posted?" và các action | Social | `Spec V2.35 §7 Screens A2`, `screens.md §5` |
| A8 | Reject + reason — lý do kèm tip cho khách (screens.md ghi: "Don't use + reason (Hide / Reject)") | Social | `Spec V2.35 §7 Screens A8`, `screens.md §5` |
| A9 | Replace in posts — chọn ảnh mới cho từng post đã lên lịch | Social | `Spec V2.35 §7 Screens A9`, `screens.md §5` |
| A10 | Change design — tạo bản AI MADE mới từ 1 request | Social | `Spec V2.35 §7 Screens A10`, `screens.md §5` |

**Ngoài phạm vi (Customer · Social App):** A3, A4, A5, A6, A7 — và các quy tắc chỉ thuộc app: BR-17, BR-18, EC-19, AC-09.

## Vai trò & quyền (desktop)
| Vai trò | Được làm | Không được làm | Nguồn |
|---|---|---|---|
| Social | Enhance, crop mặt, sửa tag, OK hoặc reject ảnh bị flag, hide, thay ảnh trong post · Upload for salon · Mark OK (trừ mặt trẻ em) | Không tự đổi design (EC-22, BR-12). Không Mark OK mặt trẻ em. Không Mark OK được rule của code | `Spec V2.35 §7 Roles`, `§7 BR-12`, `§7 BR-14`, `§7 BR-15`, `§7 EC-22` |
| AE | Upload hoặc yêu cầu thay đổi thay khách, kèm lý do của khách · yêu cầu đổi design khi có lý do của khách được log | — | `Spec V2.35 §7 Roles`, `§7 BR-12`, `§7 EC-21` |
| Designer | Làm brand file: logo, cover, frame, poster | — | `Spec V2.35 §7 Roles` |
| Manager · Admin | Người **duy nhất** được Mark OK mặt trẻ em | — | `Spec V2.35 §7 Roles`, `§7 BR-15` |
| Code (hệ thống) | Tách biệt salon, kiểm consent, chuyển state, áp giới hạn tái sử dụng | — | `Spec V2.35 §7 Roles` |
| AI | Gắn tag ảnh; flag quality, near-copy, mặt, trẻ em, design thay đổi. Chỉ phát hiện có mặt, không nhận diện ai | **Không bao giờ** đặt kind | `Spec V2.35 §7 Roles`, `§7 What the AI does` |

## Dữ liệu & trạng thái

**Kind (loại file)** — `Spec V2.35 §7 Data and states`
| Kind | Quy tắc |
|---|---|
| CLIENT SENT | Ảnh/video khách gửi. Chỉ đăng được khi consent ON. |
| AI MADE | AI làm riêng cho salon này từ style board. Bù khi thiếu ảnh thật. |
| STOCK | Ảnh có license của Fastboy dùng chung giữa salon; áp rule khu vực và tái sử dụng. **Pool đang tắt:** không liệt kê, không đề xuất, không chọn. |
| BRAND | Logo, cover, frame, poster. Chỉ dùng bản approved mới nhất. |
| INSPO | Cảm hứng cho style board. Không bao giờ đăng. |

**State** — `Spec V2.35 §7 Data and states`
| State | Nghĩa |
|---|---|
| AVAILABLE | Chọn được. (Change Log V2.34: tag hiển thị là NOT USED YET) |
| PICKED | Chọn bằng tay. Về lại Available sau 48h nếu không dùng. (Change Log V2.34: tag hiển thị là IN A POST) |
| SCHEDULED | Khóa vào 1 post. Ảnh do plan gắn vào thì vào thẳng state này. |
| POSTED | Đã lên mạng. |
| HIDDEN | Khách xóa, tắt ảnh, hoặc hết dịch vụ. Không bao giờ dùng lại. |
| REJECTED | Không dùng được: mờ, trẻ em, Don't post. |

**Usable** = Available + consent ON (ảnh thật) + không nằm trong Don't post + quality OK. Được kiểm mỗi lần, **không phải** một state. — `Spec V2.35 §7 Data and states`

**Mỗi file lưu (danh sách bị cắt vụn trong spec):** Salon ID (hoặc STOCK) · Source · Kind · Original and versions · Consent snapshot · Flags · AI tags · Where used · State and log. — `Spec V2.35 §7 Data and states`, `§7 AC-01`

**Giới hạn số / thời gian quan trọng**
| Giới hạn | Giá trị | Nguồn |
|---|---|---|
| PICKED không dùng | Về Available sau 48h (ảnh do plan gắn → SCHEDULED, không áp 48h) | `Spec V2.35 §7 EC-12` |
| Tái sử dụng cùng salon | Không dùng lại trong 60 ngày (trừ khi khách yêu cầu) | `Spec V2.35 §7 BR-05`, `§7 EC-17` |
| Near-copy | Gom nhóm; bản tốt nhất là main; các bản khác không dùng lại trong 30 ngày | `Spec V2.35 §7 EC-03` |
| STOCK | 1 lần / bang (US state) | `Spec V2.35 §7 BR-06`, `§7 AC-07` |
| Photo edit vượt package | Add-on $30 (Module 3) | `Spec V2.35 §7 EC-19` |

## Quy tắc nghiệp vụ (desktop)
| ID | Quy tắc | Nguồn |
|---|---|---|
| AL-BR-01 | File của salon không bao giờ dùng cho salon khác. Code chặn và log incident. | `Spec V2.35 §7 BR-01` |
| AL-BR-02 | Ảnh thật (CLIENT SENT) cần consent ON. | `Spec V2.35 §7 BR-02` |
| AL-BR-03 | Ảnh khách không bao giờ vào STOCK. INSPO không bao giờ đăng. | `Spec V2.35 §7 BR-03` |
| AL-BR-04 | Xóa trong app = ẩn vĩnh viễn (HIDDEN). Post đã đăng giữ nguyên trừ khi khách yêu cầu take down (Module 4). (Kích hoạt từ app; kết quả thấy trên A1/A2.) | `Spec V2.35 §7 BR-04` |
| AL-BR-05 | Thứ tự kiểm khi chọn: cùng salon (cho phép STOCK) → usable → khớp khả năng của salon → không trong Don't post · không trẻ em · mặt chỉ khi có consent → không dùng trong 60 ngày · không near-copy của post gần đây. | `Spec V2.35 §7 BR-05` |
| AL-BR-06 | Ảnh STOCK đã dùng ở 1 bang thì không salon nào khác trong bang đó được dùng. | `Spec V2.35 §7 BR-06` |
| AL-BR-07 | Xếp hạng: CLIENT SENT → AI MADE theo style salon → STOCK. | `Spec V2.35 §7 BR-07` |
| AL-BR-08 | Chỉ phát hiện có mặt. Không nhận diện khuôn mặt, không lưu sinh trắc. | `Spec V2.35 §7 BR-08` |
| AL-BR-09 | Mặt người lớn: OK nếu có consent, crop tùy chọn. Trẻ em: crop hoặc reject, không bao giờ đăng. | `Spec V2.35 §7 BR-09` |
| AL-BR-10 | Không bao giờ ghi đè bản gốc. Mỗi lần sửa là 1 version liên kết. | `Spec V2.35 §7 BR-10` |
| AL-BR-11 | Sửa nhẹ (crop, light, background) giữ CLIENT SENT. Crop và resize miễn phí. Sửa khác tốn 1 photo edit (Module 3). | `Spec V2.35 §7 BR-11` |
| AL-BR-12 | Design (màu, art, shape) chỉ đổi khi khách yêu cầu · hoặc AE kèm lý do của khách. Kết quả là AI MADE · có log · tốn edit quota. Social không bao giờ tự làm. | `Spec V2.35 §7 BR-12` |
| AL-BR-13 | AI báo "design changed" sau sửa nhẹ → Social so sánh và quyết định. Không tự reject. | `Spec V2.35 §7 BR-13` |
| AL-BR-14 | Upload for salon hỏi What is it?: Salon photos · AI made · Brand or Inspiration. Người upload đặt kind · không bao giờ AI. AI made bỏ qua consent, month cap và check "their work?". | `Spec V2.35 §7 BR-14` |
| AL-BR-15 | Mark OK: AI sai về quality · Don't post · mặt người lớn hoặc design changed → người đánh dấu OK kèm lý do. Có log · hoàn tác được. Mặt trẻ em: chỉ Manager hoặc Admin. Rule của code không có Mark OK. (Change Log V2.34: nút đổi tên thành Accept.) | `Spec V2.35 §7 BR-15` |
| AL-BR-16 | Chỉ Delete file team upload nhầm mà chưa có gì dùng. Còn lại → Hide. | `Spec V2.35 §7 BR-16` |

## Ngoại lệ cần test
| ID | Khi | Thì | Nguồn |
|---|---|---|---|
| AL-EC-01 | Chọn ảnh của salon khác | Code chặn và log incident. | `Spec V2.35 §7 EC-01` |
| AL-EC-02 | Ảnh STOCK đã dùng trong cùng bang | Chặn vĩnh viễn với salon khác ở đó. Ẩn khỏi picker. | `Spec V2.35 §7 EC-02` |
| AL-EC-03 | Upload near-copy | Gom nhóm. Bản tốt nhất là main. Bản khác không dùng lại 30 ngày. | `Spec V2.35 §7 EC-03` |
| AL-EC-04 | Mờ, tối, móng bị cắt | Can't use: lý do + tip. Social có thể enhance. | `Spec V2.35 §7 EC-04` |
| AL-EC-05 | Mặt người lớn | OK nếu có consent. Đề nghị crop. Không nhận diện. | `Spec V2.35 §7 EC-05` |
| AL-EC-06 | Có trẻ em trong ảnh | Không bao giờ đăng. Crop hoặc reject. (Nhãn phía khách "Can't use: shows a child" — thuộc app.) | `Spec V2.35 §7 EC-06` |
| AL-EC-07 | Khách tắt ảnh | Không dùng mới. Social thay ảnh trong post đã lên lịch. Post đã đăng giữ nguyên. | `Spec V2.35 §7 EC-07` |
| AL-EC-08 | Khách xóa ảnh | Hidden, không dùng lại. Post đã đăng giữ nguyên trừ khi khách yêu cầu take down. | `Spec V2.35 §7 EC-08` |
| AL-EC-09 | AI nghĩ design đã đổi | Social quyết định. Giữ bản gốc. | `Spec V2.35 §7 EC-09` |
| AL-EC-10 | Ảnh AI MADE khớp Don't post | Rejected ngay khi tạo. | `Spec V2.35 §7 EC-10` |
| AL-EC-11 | Social cố đăng INSPO | Code chặn. | `Spec V2.35 §7 EC-11` |
| AL-EC-12 | Chọn tay, không dùng trong 48h | Về Available. Plan gắn vào → Scheduled, không áp 48h. | `Spec V2.35 §7 EC-12` |
| AL-EC-13 | Post bị hủy | Ảnh về Available. | `Spec V2.35 §7 EC-13` |
| AL-EC-14 | Salon kết thúc dịch vụ | Mọi file bị ẩn. Lưu theo điều khoản. | `Spec V2.35 §7 EC-14` |
| AL-EC-15 | Trông như tác phẩm của người khác | Their work? ✕. Không đăng được tới khi khách trả lời Yes. | `Spec V2.35 §7 EC-15` |
| AL-EC-16 | Video quá dài hoặc sai định dạng | Tự chuyển đổi. Social cắt, không đổi nội dung. | `Spec V2.35 §7 EC-16` |
| AL-EC-17 | Cùng salon dùng lại trong 60 ngày | Chặn trừ khi khách yêu cầu. | `Spec V2.35 §7 EC-17` |
| AL-EC-18 | Logo mới được duyệt | Dùng bản mới. Bản cũ giữ lại, không bao giờ được chọn. | `Spec V2.35 §7 EC-18` |
| AL-EC-20 | Khách muốn màu hoặc design khác | Được. Bản mới là AI MADE, có log, tốn edit quota. | `Spec V2.35 §7 EC-20` |
| AL-EC-21 | AE yêu cầu đổi design thay khách | Chỉ được khi lý do của khách được log. | `Spec V2.35 §7 EC-21` |
| AL-EC-22 | Social tự đổi design | Không được. | `Spec V2.35 §7 EC-22` |
| AL-EC-23 | Khách không thích ảnh trên plan post | Team chọn ảnh khác từ library. Không tạo ảnh AI mới. Khách không tự chọn. | `Spec V2.35 §7 EC-23` |

## Tiêu chí chấp nhận
| ID | Tiêu chí | Nguồn |
|---|---|---|
| AL-AC-01 | Mọi file có salon ID (hoặc STOCK), source, kind và log đầy đủ. | `Spec V2.35 §7 AC-01` |
| AL-AC-02 | Chọn file của salon khác là không thể (chặn ở code). | `Spec V2.35 §7 AC-02` |
| AL-AC-03 | Không bao giờ ghi đè bản gốc. Mỗi lần sửa là 1 version liên kết. | `Spec V2.35 §7 AC-03` |
| AL-AC-04 | Chỉ chọn được file usable. INSPO thì không bao giờ. | `Spec V2.35 §7 AC-04` |
| AL-AC-05 | Tắt consent dừng dùng mới ngay và flag các post đã lên lịch để thay ảnh. | `Spec V2.35 §7 AC-05` |
| AL-AC-06 | Mặt được phát hiện, không bao giờ nhận diện. Trẻ em không bao giờ được đăng. | `Spec V2.35 §7 AC-06` |
| AL-AC-07 | Giới hạn tái sử dụng (60 ngày / salon, STOCK 1 lần / bang) do code thực thi. | `Spec V2.35 §7 AC-07` |
| AL-AC-08 | Đổi design chỉ khi có yêu cầu của khách được log và file thành AI MADE. | `Spec V2.35 §7 AC-08` |

## Liên quan tới module khác
- **M4 Request / Ticket (`@mod-requests`):** take down post khi khách xóa ảnh; Change design (A10) xuất phát từ request; ảnh đính kèm request được check theo tag_asset. — `Spec V2.35 §7 BR-04`, `§7 Screens A10`, `Spec V2.35 §6 AI-03`
- **M3 Package / Service Rules:** photo edit quota, add-on $30 khi vượt package. — `Spec V2.35 §7 BR-11`, `§7 EC-19`
- **M8 Work Queue (`@mod-work-queue`):** flag của AI vào Work queue của Social (mở A2); work item thay ảnh mở A9. — `Spec V2.35 §7 AI-01`, `s17 Sidebar rules`
- **M2 Salon Profile (`@mod-salon-profile`):** Don't post list, style board, consent (P4) dùng để quyết định usable. — `Spec V2.35 §7 AI-01`, `§7 AI-04`, `§7 AI-06`
- **M6 Content Plan / M9 QC + Approval / M10 Schedule + Publish:** chọn ảnh cho post (Pick photo), post đã lên lịch cần thay ảnh khi consent tắt, post bị hủy trả ảnh về Available, post có ảnh STOCK bị chặn Approve. — `Spec V2.35 §7 AC-05`, `§7 EC-13`, `Spec V2.35 Change Log V2.19`, `Change Log V2.26`

## Điểm cần QA xác nhận (`[CẦN XÁC NHẬN]` — QA chưa trả lời)
1. **Nội dung mục chưa theo Change Log V2.34 (M5 V1.8)** dù header đã ghi V1.8: trên Asset detail, nút Mark OK đổi thành **Accept** với lý do 1-tap; Hide và Reject gộp thành 1 nút **Don't use**, lý do quyết định (lý do về ảnh → báo khách, Other → chỉ trong team); card Actions chỉ liệt kê action bấm được lúc đó; tag state hiển thị **NOT USED YET** (cũ AVAILABLE) và **IN A POST** (cũ PICKED). Spec §7 (BR-15, BR-16, A8 "Reject + reason", bảng State) vẫn dùng tên cũ → khi viết Expected dùng tên nào? — `Spec V2.35 Change Log V2.34`
2. **STOCK đang tắt toàn bộ** (pool tắt; cả post tạo bằng ảnh STOCK trước đó: Approve từ chối, 1h lock giữ lại; Change photo được trên post đã duyệt và rút duyệt) → AL-BR-05/06/07 (phần STOCK), AL-EC-02, AL-AC-07 (STOCK 1 lần / bang) có test không? — `Spec V2.35 §7 Data and states`, `Spec V2.35 Change Log V2.20`, `Change Log V2.26`
3. AL-AC-04 "chỉ chọn được file usable" mâu thuẫn với Change Log V2.19 (M9 Pick photo): tab Salon photos hiện mọi ảnh, "Not advised" vẫn chọn được khi ghi rõ ai OK (owner trong app / AE qua điện thoại, có log), "Can't post" hiện nhưng không chọn được. — `Spec V2.35 Change Log V2.19`
4. AE: vai trò ghi "Uploads or asks for changes for the customer", nhưng sidebar AE không có Assets (s17) và A1 thuộc nhóm "SOCIAL TEAM · DESKTOP" → AE upload / yêu cầu đổi design qua màn hình nào? — `Spec V2.35 §7 Roles`, `s17 Sidebar per role`, `screens.md §5`
5. Designer: không có màn hình / sidebar nào được nêu → Designer upload brand file (logo, cover, frame, poster) ở đâu?
6. BR-14 "What is it?: Salon photos · AI made · Brand or Inspiration" — là 3 hay 4 lựa chọn (Brand và Inspiration tách riêng)?
7. BR-16 Delete: ai được Delete (Social, Manager, Admin?). BR-15 Mark OK "can be undone": ai được hoàn tác?
8. Danh sách "Each file keeps" bị cắt vụn ("Salon ID" / "or STOCK") → xác nhận đúng danh sách field.
9. AL-BR-11 "Other edits use 1 photo edit (Module 3)" — Change Log V2.21 ghi Starter 0 AI photo edits và "Starter photos get auto light only" → với Starter, sửa khác bị chặn hay thành add-on? — `Spec V2.35 Change Log V2.21`
10. AI-06: tạm thời team tạo ảnh bằng image tool rồi upload dạng AI made — kiểm tra style / Don't post trước khi dùng (AL-EC-10 "Rejected when made") có áp cho ảnh upload tay không? — `Spec V2.35 §7 AI-06`

## Task đã test (Done)
| Task | Nội dung | Test case | Ngày |
|---|---|---|---|

## Quan sát, chưa xác nhận
- (chưa có)

## Lịch sử thay đổi

| Ngày | ID | Nội dung cũ | Lý do / nguồn mới |
|---|---|---|---|
| 2026-11-30 | (cả file) | Khung trống | Soạn từ Spec V2.35, QA duyệt 2026-11-30 |
