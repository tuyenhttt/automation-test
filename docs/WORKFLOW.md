# Flow làm việc — E2E automation (đa project)

> Tài liệu cho QA và team. Quy tắc gốc: [CLAUDE.md](../CLAUDE.md) (hai file phải luôn khớp nhau — lệch nhau thì CLAUDE.md đúng). Quy tắc riêng từng project: `projects/<key>/PROJECT.md`. Chi tiết từng bước: `.claude/skills/qa-*`.
> Cập nhật: 2026-11-30 — tách điều kiện PASS DEV/PRD, thêm `NOT APPLICABLE`, kiểm tra phiên bản deploy, xử lý test không ổn định, Regression baseline + bug đã biết, siết chốt chặn PRD, độ ổn định đa project.

## 1. Tóm tắt

- Một bộ flow + skill **dùng chung**; mỗi ứng dụng là 1 **project** trong `projects/<key>/` (cấu hình, context, test case, test, tiến độ riêng).
- Máy local **tự chạy theo lịch** cho mọi project đang bật: quét tracker (chỉ đọc) → viết test case → viết script → kiểm thử DEV/PRD.
- Việc gì cần QA → **gửi email** (tiêu đề có mã project) rồi **dừng chờ**. QA mở phiên chat Claude Code trong repo, gõ lệnh → AI **làm tiếp ngay**.
- **Tracker chỉ được ghi sau khi QA duyệt.** Lượt tự động chỉ đọc tracker (bị chặn cả ở quyền).
- Chỉ chuyển trạng thái khi kết quả là **PASS đủ điều kiện** (DEV và PRD có điều kiện riêng — mục 6) hoặc **FAIL** trên DEV (bug đã xác nhận). Kết quả khác, kể cả PARTIAL PASS → **không đổi tracker**, dừng chờ QA. PRD FAIL → chỉ báo bug, giữ nguyên trạng thái, chờ QA quyết định.
- **Automation PRD chưa bật** (QA chốt 2026-11-30) cho tới khi kiểm chứng thành công các chốt an toàn (mục 10).

### Quyết định QA chốt 2026-11-30

| Chủ đề | Quyết định |
|---|---|
| PRD | Chưa bật Automation PRD cho tới khi kiểm chứng thành công chốt an toàn. Không giả định có tài khoản chỉ đọc. |
| Phiên bản deploy | Chưa có endpoint → giữ giới hạn 24 giờ. Phát hiện deploy mới → kiểm thử lại. |
| Client / Salon ID | Cấu trúc URL/API lấy từ khảo sát source + request thực tế, không giả định. |
| Dữ liệu test DEV | Chỉ tạo/sửa trong client QA cho phép; chỉ dọn dữ liệu do Automation tạo và được phép xóa. |
| Smoke | Chưa có bộ Smoke đã được QA duyệt → không kết luận task PASS. |
| PRD FAIL | Báo bug, giữ nguyên trạng thái Linear, chờ QA quyết định. |
| Regression | Test PASS ≥ 3 lần chạy độc lập liên tiếp, không flaky, mới được đưa vào. |
| Khóa lượt chạy | Phát hiện khóa sót theo PID, thời điểm tạo, trạng thái tiến trình; chỉ giải phóng khi xác nhận tiến trình chủ đã dừng. |

## 2. Project

| Project | Ứng dụng | Tracker | Mã task | Quy tắc riêng |
|---|---|---|---|---|
| `sat` | Social Tool | Linear team SAT | `SAT-xxx` | [projects/sat/PROJECT.md](../projects/sat/PROJECT.md) |

- Mã task cho biết project (vd. `SAT-123` → project `sat`) → lệnh duyệt chỉ cần mã task.
- Trạng thái tracker trong tài liệu ghi theo **vai trò** (`inProgress`, `inReviewDev`, `readyForPrd`, `inReviewPrd`, `done`); tên thật của từng project nằm trong `project.json` (SAT: In Progress, In Review Dev, Ready for PRD, In Review PRD, Done).
- **Thêm project mới:** tạo `projects/<key>/` theo mẫu `projects/sat/`, chạy `npm run qa:check` (không được có `ERROR`: mã project / tiền tố task / phạm vi tracker không trùng), đặt `"enabled": true` → lịch & skill tự nhận.

## 3. Các bước

```
 Tracker — inProgress  (phát hiện task mới)
        ▼
 ① Đọc Project Context + task  →  viết test case, phân loại Automation / Manual / Hybrid,
    môi trường áp dụng (DEV / PRD)  →  📧
        ▼
 QA review test case  ── /qa-revise ──► sửa → 📧 duyệt lại
        │ /qa-approve
        ▼
 ② Viết hoặc tái sử dụng script (chỉ case Automation + phần tự động của Hybrid), chuẩn bị dữ liệu test
        ▼
 Tracker — inReviewDev  (Dev đã deploy)  ◄───────────────────────────────┐
        ▼                                                                 │
 ③ Kiểm thử DEV:  Feature · Smoke · Regression (so với baseline)          │
                  + danh sách case Manual → 📧 QA test tay (/qa-manual)    │
        ▼                                                                 │
 ④ QA duyệt kết quả → kiểm tra điều kiện PASS DEV                         │
        ├── FAIL (bug ứng dụng) → ✍️ comment + inProgress ── Dev sửa ─────┘
        ├── PASS → ✍️ comment + readyForPrd
        └── BLOCKED / PARTIAL PASS / NEED MANUAL TEST / NEED CLARIFICATION / NOT TESTED
              → không đổi tracker, chờ QA xử lý
        ▼
 Tracker — inReviewPrd
        ▼
 ⑤ Kiểm thử PRD: Smoke + Feature @prd-safe (chỉ đọc, KHÔNG Regression) → 📧
        ▼
 ⑥ QA duyệt → PASS PRD → ✍️ comment + done → cập nhật Project Context + đưa test ổn định vào Regression
              FAIL PRD → ✍️ comment bug, GIỮ NGUYÊN trạng thái, chờ QA quyết định
```

| # | Khi nào | AI làm | Skill | QA làm |
|---|---|---|---|---|
| ① | Task cha **inProgress** | Đọc context module → đọc task cha/con/comment/ảnh → test case (Method, Priority, Test Data, môi trường, nguồn) → email | `qa-testcase` | Duyệt / góp ý |
| ② | QA duyệt test case | Viết / tái sử dụng script cho case Automation, Hybrid | `qa-script` | — |
| ③ | Task **inReviewDev** | Chạy Feature + Smoke + Regression; so Regression với baseline + bug đã biết; phát hiện test không ổn định; liệt kê case Manual; tính kết quả → email | `qa-run`, `qa-regression` | Test tay, `/qa-manual` |
| ④ | QA duyệt kết quả DEV | Kiểm tra còn đúng với email (cả phiên bản deploy) → PASS: readyForPrd · FAIL: inProgress · khác: không đổi. Cập nhật Regression baseline | `qa-approve` → `qa-tracker` | `/qa-approve` |
| ⑤ | Task **inReviewPrd** | Chạy Smoke + Feature `@prd-safe` (chỉ đọc) → email | `qa-run` | Duyệt |
| ⑥ | QA duyệt kết quả PRD | PASS → done → cập nhật context, đưa test ổn định vào regression · FAIL → comment bug, giữ trạng thái | `qa-approve`, `qa-regression` | `/qa-approve` |

### Task bị trả về / requirement thay đổi

| Trường hợp | AI làm |
|---|---|
| Dev chỉ sửa bug | Chạy lại test case cũ |
| BA / Dev đổi mô tả, task con, phạm vi | Tự phát hiện (so bản chụp requirement) → cập nhật test case (tăng phiên bản) → **email QA duyệt lại** → cập nhật script → test |
| QA thấy thiếu case | `/qa-revise <TASK> <góp ý>` → bổ sung |
| Dev đổi giao diện (locator) | Lỗi script → AI sửa, liệt kê thay đổi |
| PRD FAIL | AI chỉ báo bug, giữ nguyên trạng thái, **chờ QA quyết định**: QA/Dev chuyển task về inProgress → chạy lại luồng DEV; hoặc QA gõ `/qa-approve <TASK>` → chạy lại PRD. AI không tự chạy lại PRD (thấy deploy PRD mới → chỉ email báo) |

### Task đổi trạng thái giữa chừng

| Tracker | AI làm |
|---|---|
| stopped (SAT: Canceled / Duplicate) | Dừng hẳn, báo QA 1 lần |
| paused (SAT: Backlog / Pending / Todo) | Tạm dừng; quay lại luồng → làm tiếp |
| done khi chưa test PRD | Không test, báo QA |
| Lệch (vd. inReviewDev mà test case chưa duyệt) | Không test, báo QA |

## 4. Test case

Mỗi case có: ID · Mục tiêu · Điều kiện tiên quyết · Các bước · Expected (kèm nguồn) · **Requirement Reference** · **Test Method** · **Automation Status** · **Priority** · **Test Type** · **Test Data** · Tác động dữ liệu · **Chạy trên DEV** · **Chạy trên PRD**. File có **phiên bản** (`v1`, `v2`…) và lịch sử thay đổi.

| Test Method | Dùng cho | AI làm |
|---|---|---|
| Automation | Kết quả xác định: đăng nhập, phân quyền, quota, filter… | Viết script, chạy tự động |
| Manual | Đánh giá chủ quan (nội dung/ảnh AI tạo, thẩm mỹ); thao tác ngoài thật (vd. xác minh danh tính Facebook) | Không viết script — gửi QA test tay |
| Hybrid | Phần tự động + phần cần người nhìn (vd. bài đăng thực tế trên Meta) | Tự động phần làm được, phần còn lại gửi QA |

- **Chạy trên DEV / PRD = Không** → case `NOT APPLICABLE` ở môi trường đó. Đây là căn cứ **duy nhất** để không tính case — QA thấy và duyệt ngay trong test case; AI không tự bỏ case lúc chạy.
- **Comment trên tracker chưa phải nghiệp vụ đã xác nhận.** Expected lấy từ comment được liệt kê riêng trong test case để QA duyệt; không đưa vào Project Context khi QA chưa xác nhận.
- Task nói khác Project Context → AI **không tự chọn**, hỏi QA/BA (`[CẦN XÁC NHẬN] Mâu thuẫn …`).
- **Spec + task tracker cùng là nguồn** (mục 9.1). Hai bên nói khác nhau → AI ghi vào bảng **"Khác biệt Spec ↔ Tracker"** trong test case và hỏi QA; case đó chưa chốt Expected cho tới khi QA trả lời.
- Chỉ viết case cho **phạm vi nền tảng** của project (SAT: chỉ desktop — AE, Social, Manager, Admin; bỏ màn hình của khách hàng trên Social App mobile).

## 5. Ba nhóm kiểm thử

| Nhóm | Mục đích | DEV | PRD |
|---|---|---|---|
| Feature | Tính năng của task mới (`@<TASK>`) | ✅ | ✅ chỉ `@prd-safe` |
| Smoke | Chức năng cơ bản hệ thống (`@smoke`) | ✅ | ✅ chỉ đọc |
| Regression | Tính năng cũ có bị ảnh hưởng (`@regression` + `@mod-…` của module liên quan) | ✅ | ❌ không áp dụng |

- Bộ **Smoke** mỗi project: AI soạn `projects/<key>/test-cases/<PREFIX>-SMOKE.md` → QA duyệt như task thường (`/qa-approve SAT-SMOKE`).
- Bộ **Regression** lớn dần: task done → chỉ test **ổn định** P0/P1 được gắn `@regression` (mục 7).
- Module liên quan nhau: bảng trong `projects/<key>/context/PROJECT_CONTEXT.md`.

## 6. Kết quả & điều kiện PASS

| Kết quả | Ý nghĩa | Tracker |
|---|---|---|
| **PASS** | Đủ điều kiện PASS của môi trường (bảng dưới) | Đề xuất chuyển trạng thái |
| **FAIL** | Có bug ứng dụng đã xác nhận | DEV: đề xuất trả về inProgress · PRD: comment bug, giữ trạng thái |
| **BLOCKED** | Không test được do môi trường / dữ liệu | Không đổi — chạy lại / QA xử lý |
| **NEED CLARIFICATION** | Requirement chưa rõ; lỗi Smoke/Regression cần QA xác nhận | Không đổi — QA trả lời (`/qa-revise`) |
| **NEED MANUAL TEST** | Còn case QA cần test tay | Không đổi — QA test, `/qa-manual` |
| **NOT TESTED** | Chưa thực hiện (vd. script lỗi chưa sửa) hoặc **kết quả không ổn định** | Không đổi |
| **NOT APPLICABLE** | Case không áp dụng cho môi trường này (theo test case đã duyệt) | Không tính vào kết quả |
| **PARTIAL PASS** | Chỉ đạt một phần | **Không đổi — không có ngoại lệ** |

| Điều kiện PASS | DEV | PRD |
|---|---|---|
| Case trong phạm vi | Mọi case áp dụng DEV (Automation + Manual + Hybrid, **kể cả P2/P3**) PASS | Mọi case "Chạy trên PRD: Có" PASS (Automation `@prd-safe` + Manual QA làm trên PRD) |
| Smoke | Có bộ Smoke **đã được QA duyệt** và PASS | Bộ Smoke đã duyệt có case chạy PRD, PASS (chỉ đọc) |
| Regression | Không lỗi mới, không lỗi cũ chưa được QA xác nhận, không test không ổn định | **Không áp dụng** |
| Khác | Không còn câu hỏi, không test không ổn định, phiên bản deploy không đổi lúc chạy | Như DEV + chốt chặn PRD không báo vi phạm |

- Kết quả task = mức nặng nhất của các case (bỏ case `NOT APPLICABLE`). Ví dụ 30 case: 20 PASS, 0 FAIL, 10 chưa test → **không phải PASS**.
- QA muốn bỏ bớt case (vd. "case này không cần test trên PRD") → `/qa-revise` sửa test case → phiên bản mới duyệt lại → chạy lại. **Không** "chấp nhận PARTIAL PASS".
- PRD không có case nào áp dụng → kết quả chỉ dựa trên Smoke, báo cáo ghi rõ.
- Chưa có bộ Smoke đã được QA duyệt (`<PREFIX>-SMOKE`) → Smoke = NOT TESTED → task **không thể PASS**; email nhắc QA duyệt bộ Smoke.
- **Kết quả do script tính, không do AI tự suy** (`scripts/case-matrix.mjs`): AI chỉ phân loại nguyên nhân của test FAIL (bug / script / môi trường). Script tự đảm bảo: case tự động chưa có script → NOT TESTED; test bị bỏ qua (skip) hoặc viết kiểu "mong đợi FAIL" (`test.fail`) → không bao giờ tính PASS; case Hybrid cần cả phần tự động lẫn phần test tay.
- **Kết quả test tay hết hiệu lực** khi: quá 24 giờ · phiên bản deploy đổi · nội dung **chính case đó** trong test case đổi. Khi đó email chỉ yêu cầu bạn test lại **đúng các case bị ảnh hưởng**.
- **Không đọc được phiên bản deploy** (trang lỗi / mạng lỗi) → không coi là "không đổi" → kết quả không dùng để duyệt, AI chạy lại.

## 7. Test không ổn định · Regression baseline · bug đã biết

- **Lưu mọi lần chạy:** mỗi lần chạy test lưu tóm tắt vào `projects/<key>/state/runs/<mã lần chạy>.json` (không có mật khẩu / log).
- **Test không ổn định (flaky):** cùng điều kiện (cùng script, cùng phiên bản) mà lúc PASS lúc FAIL. AI chạy lại test lỗi 1 lần (không sửa gì) để phát hiện. Không ổn định → **không bao giờ tính PASS** (`NOT TESTED`), không đưa vào Regression; đang ở Regression → đề xuất gỡ.
- **Baseline:** kết quả Smoke/Regression gần nhất **đã được QA duyệt** (`state/regression-baseline.json`).
- **Bug đã biết:** `context/KNOWN_BUGS.md` — chỉ bug QA đã xác nhận.
- Mỗi lần chạy Regression, AI phân loại từng lỗi:

| Phân loại | Nghĩa | AI làm |
|---|---|---|
| Lỗi mới | Trước PASS, nay FAIL | Hỏi QA: liên quan task này? (`/qa-revise`). Liên quan → FAIL, trả task. Không liên quan → ghi vào bug đã biết |
| Lỗi cũ chưa xác nhận | Đã FAIL từ trước nhưng QA chưa xác nhận | Hỏi QA — **không tự bỏ qua** |
| Bug đã biết | Đúng bug QA đã xác nhận | Ghi chú, không chặn PASS |
| Bug đã biết nay PASS | Có thể đã được sửa | Báo QA để đóng |

- **Điều kiện đưa test vào Regression** (sau khi task done): case P0/P1, đã tự động hóa, **PASS ≥ 3 lần chạy độc lập liên tiếp** (mỗi lượt chạy tính 1 lần; lần chạy thử / chạy lại test lỗi không tính; sửa script → đếm lại), **không** có dấu hiệu không ổn định, không thuộc bug đã biết đang mở, đã dọn dữ liệu thành công.
- Lúc task done mà chưa đủ 3 lần → test thành **ứng viên**; lượt tự động chạy ứng viên trên DEV tối đa 1 lần/ngày cho tới khi đủ → đưa vào Regression và báo trong email. Ứng viên FAIL / không ổn định → bỏ khỏi danh sách, báo QA.

## 8. Cách duyệt

1. Nhận email `[QA automation][<PREFIX>] <n> việc chờ QA — <ngày giờ>` — **ngắn**: mỗi việc 1–3 dòng (cần làm gì + **lệnh in sẵn**), riêng đề xuất ghi tracker có **nguyên văn comment + trạng thái sẽ chuyển**. Chi tiết nằm trong **file Excel đính kèm** theo mẫu QA: `<TASK>.xlsx` (sheet "Test cases": test case, kết quả từng lần chạy, Final Result, lý do ở cột Note · sheet "Câu hỏi": câu hỏi, khác biệt Spec ↔ Tracker) và `OPEN_QUESTIONS.xlsx` (câu hỏi Project Context). Trả lời trong phiên chat — sửa trong file Excel không được AI đọc lại.
2. Mở Claude Code trong thư mục repo `automation-test`, gõ lệnh:

| Lệnh | Dùng khi |
|---|---|
| `/qa-approve` | Xem danh sách việc đang chờ duyệt (mọi project) |
| `/qa-approve <TASK>` | Duyệt → AI làm tiếp ngay (cũng dùng để thử lại task bị dừng vì lỗi, hoặc chạy lại PRD sau khi Dev sửa) |
| `/qa-revise <TASK> <góp ý>` | Sửa / bổ sung test case, trả lời câu hỏi (kể cả chọn Spec hay Tracker khi khác nhau), xác nhận lỗi Regression (liên quan / bug đã biết), đổi phân loại lỗi hoặc nội dung comment |
| `/qa-revise <TASK> cập nhật theo spec <…>` · `/qa-revise <TASK> giữ nguyên test case` | Khi email báo spec đổi ảnh hưởng task: sửa test case theo spec mới (duyệt lại) · hoặc giữ test case hiện tại |
| `/qa-revise <TASK> chạy lại` | Bỏ kết quả đang chờ duyệt (vd. `NOT TESTED` do lỗi script đã sửa / môi trường đã ổn), chạy lại ngay nếu tracker đúng trạng thái. Lịch sử giữ nguyên |
| `/qa-revise <TASK> đã sửa flaky <ID>` | Xác nhận đã sửa nguyên nhân test không ổn định → từ phiên bản file test + Page Object hiện tại mới xét lại; lịch sử cũ giữ nguyên |
| `/qa-revise <PREFIX>-SMOKE <góp ý>` | Sửa bộ Smoke đã duyệt — các task vẫn dùng bản đã duyệt cho tới khi bản mới xong |
| `/qa-manual <TASK> TC03 PASS; TC05 FAIL <mô tả>` | Nhập kết quả test tay (`/qa-manual <TASK>` = xem case cần test tay) |
| `/qa-scan [key]` | Xem nhanh tình hình trên tracker (chỉ đọc) |
| `/qa-daily [key]` | Chạy tay cả luồng ngay |
| "tạm dừng <TASK>" · "tiếp tục <TASK>" (nói trong phiên chat) | Tạm dừng 1 task: lượt tự động bỏ qua hẳn (không viết test case, không chạy test, không nhắc email), không đổi tracker · làm tiếp từ đúng bước đang dừng. **Chỉ** "tiếp tục <TASK>" mới gỡ tạm dừng — `/qa-approve` · `/qa-revise` · `/qa-manual` cho task đang tạm dừng sẽ bị từ chối |

- **`/qa-approve` là một lần duyệt** (QA chốt 2026-11-27): email đã có nguyên văn nội dung sẽ ghi → gõ lệnh = đồng ý.
- **Chống duyệt nhầm kết quả cũ:** trước khi làm, script `approve-check.mjs` kiểm tra lại trạng thái tracker, requirement, phiên bản test case, lần chạy test, **phiên bản deploy** (nếu hệ thống hỗ trợ), kết quả không quá 24 giờ (DEV và PRD). Có gì khác email → **không ghi tracker**, báo điểm khác, chạy lại nếu cần, **gửi email duyệt lại**. Phiên bản deploy đổi → luôn chạy lại (AI không tự đoán "không ảnh hưởng").
- Bước sau lại cần duyệt → AI **vẫn gửi email**. Không duyệt qua comment tracker.

## 9. Project Context (`projects/<key>/context/`)

| File | Nội dung |
|---|---|
| `PROJECT_CONTEXT.md` | Tổng quan, danh sách module, module nào liên quan nhau |
| `BUSINESS_RULES.md` | Quy tắc nghiệp vụ chung |
| `PERMISSIONS.md` | Phân quyền theo vai trò |
| `TEST_DATA.md` | Dữ liệu được phép dùng khi test, quy ước tạo & dọn dữ liệu |
| `KNOWN_BUGS.md` | Bug đã biết (QA xác nhận) |
| `modules/*.md` | Từng module (SAT: đặt tên theo spec — Salon Profile, Package Rules, Requests, Asset Library, Content Plan, Work Queue, QC + Approval…) |
| `_draft/` | Bản nháp chờ QA duyệt (vd. soạn từ spec) — AI **không** dùng làm nguồn cho tới khi QA duyệt |

- AI đọc context của module **trước** khi đọc task → hiểu đúng nghiệp vụ, tiết kiệm thời gian.
- Chỉ chứa nghiệp vụ **đã xác nhận**; mỗi dòng có **nguồn và ngày xác nhận**. Không lấy từ source code, hành vi hiện tại của hệ thống, hay comment tracker chưa được QA xác nhận.
- **Không lưu trùng:** quy tắc đã có → sửa / thay thế đúng dòng đó, nội dung cũ chuyển xuống "Lịch sử thay đổi".
- Requirement mới mâu thuẫn với Context → hỏi QA/BA, không tự sửa.
- Cập nhật khi QA trả lời câu hỏi và khi task done (trong phiên chat, có liệt kê thay đổi). Lượt tự động **không** được sửa context.

### 9.1. Spec (`projects/<key>/spec/`)

| Mục | Nội dung |
|---|---|
| Nguồn | Trang spec khai báo trong `project.json → spec` (SAT: `https://ai-social.iriscs.xyz/docs`, không cần đăng nhập) |
| Lấy về | `node scripts/fetch-spec.mjs <key>` — chỉ đọc trang spec, lưu mỗi mục 1 file Markdown (`spec/sections/`), danh sách màn hình kèm nền tảng desktop/mobile (`spec/screens.md`), mục lục (`spec/INDEX.md`). **Không sửa tay** thư mục này |
| Khi nào | Mỗi lượt tự động (bước đầu của `/qa-daily`) và khi QA yêu cầu |
| Spec đổi | Bản cũ lưu ở `spec/history/<thời điểm>/`. AI email QA: mục nào đổi, dòng mới trong Change Log, task nào bị ảnh hưởng. **Không** tự sửa test case / context — QA quyết bằng `/qa-revise <TASK> cập nhật theo spec …` hoặc `/qa-revise <TASK> giữ nguyên test case` |
| Dùng thế nào | Khi viết test case: đọc spec của module (Business rules `BR-xx`, Exceptions `EC-xx`, Acceptance criteria `AC-xx`) rồi đối chiếu với task. Nguồn ghi dạng `Spec V2.35 §10 BR-11` |
| Không dùng | Mục spec ghi "chưa có nội dung" / chỉ có dàn ý (SAT hiện tại: Create, Schedule + Publish, Exception Center, Reporting, Management Dashboard); dữ liệu mẫu trong prototype (không phải dữ liệu test); cấu hình an toàn (phạm vi PRD, client được phép, URL/API) — những thứ này chỉ lấy từ khảo sát source + request thực tế và QA xác nhận |
| Đang duyệt kết quả mà spec đổi | `/qa-approve` **không** ghi tracker cho tới khi QA quyết "cập nhật theo spec" / "giữ nguyên test case" |

- Lưu ý từ ngữ: "spec" trong tài liệu này có 2 nghĩa — **spec nghiệp vụ** (mục này) và **file test Playwright** (`*.spec.ts`). Điều kiện "cùng nội dung" khi xét test không ổn định / Regression (mục 7) là nội dung **file test**.

## 10. An toàn & dữ liệu test

- **PRD chỉ đọc, chỉ phạm vi được phép của từng project** (SAT: client/salon #19754 và #12 — đã đối chiếu `.env.prd` 2026-11-30). Đăng nhập Google PRD do QA làm tay: `npm run qa:auth -- <key> prd`. Ưu tiên tài khoản PRD **chỉ có quyền đọc** nếu hệ thống hỗ trợ; **chưa xác nhận → coi như tài khoản có quyền ghi** (không giả định).
- **Điều kiện bật Automation PRD:** đã khai báo host API của PRD (`environments.prd.apiHosts`), cấu hình phạm vi đã xác nhận, và QA kiểm chứng chốt chặn thành công. Thiếu → hệ thống từ chối chạy PRD, task dừng ở bước PRD và AI email QA.
- **Cấu trúc URL/API chứa client/salon ID** (`scopeUrlPatterns`) lấy từ khảo sát source + request thực tế. SAT (khảo sát 2026-11-30 từ mã nguồn frontend DEV, **chưa đối chiếu request thực tế** vì `.env.dev` chưa có tài khoản): salon = WHMCS ID; URL `/salon-profile/whmcs-<id>`; API `sys.dev.social.fastboy.dev/v1/mixpost/aisocial/salons/<id>`, tham số / body `whmcsId`; API social-account: `tenant_id` = salon/client ID (QA xác nhận 2026-11-30).
- **Chốt an toàn PRD trong code** (dùng chung mọi project):
  - `fixtures/test.ts` chặn mọi request ghi dữ liệu (POST/PUT/PATCH/DELETE), mọi WebSocket, request tới client/salon ngoài phạm vi (khi đã khai báo dạng URL); khóa các cách đi vòng (tự đăng ký route, `page.request`, mở trình duyệt / context mới, tự khởi chạy trình duyệt qua `browserType`…) → test cố ghi sẽ FAIL. Áp dụng cho **mọi** test và cả **bước kiểm tra phiên đăng nhập PRD** (setup). Môi trường và phạm vi được "chụp" ngay khi nạp — code test không đổi được PRD thành DEV.
  - `scripts/check-prd-safe.mjs` tự chạy trước khi chạy PRD → quét test PRD, bước setup PRD **và mọi file chúng dùng** (Page Object, helper). Trên PRD hệ thống **chỉ nạp đúng các file đã qua bước quét này** (so cả dấu vân tay — file đổi sau khi quét → FAIL).
  - Dấu vân tay chốt chặn gồm **mọi file quyết định chốt chặn** (fixture, `utils/env.ts`, cấu hình Playwright, script chạy/kiểm tra, setup PRD, spec kiểm chứng) + cấu hình phạm vi → sửa bất kỳ file nào → phải kiểm chứng lại trên PRD.
- **Mọi lần chạy test (DEV + PRD)** tự: (1) **khóa theo project** — phiên chat của bạn và lượt tự động không chạy test chồng nhau trên cùng project; (2) **kiểm tra script** (`scripts/script-lint.mjs`) — test viết sai quy tắc (không có kiểm tra kết quả, `test.only`, `test.fail`, ghi file, đổi biến môi trường, email viết cứng…) không được chạy; (3) **kiểm tra file bảo vệ** — code test mà sửa file cấu hình / chốt an toàn / lịch sử chạy → lần chạy bị đánh dấu, không dùng để duyệt, email báo bạn.
  - `scripts/prd-guard-selftest.mjs` (`npm run qa:selftest -- <key>`) tự chạy trước khi chạy PRD → kiểm tra chốt chặn **offline** (không gửi gì ra mạng).
  - **Trước khi bật Automation PRD** (và mỗi khi chốt chặn hoặc cấu hình phạm vi được sửa): QA chạy `npm run qa -- <key> prd --guard-probe` (5 test chỉ đọc, kể cả "mở salon ngoài phạm vi bị chặn") → PASS → AI ghi "đã kiểm chứng" kèm dấu vân tay chốt chặn vào `project.json`. Chưa kiểm chứng / chốt chặn đổi sau khi kiểm chứng → hệ thống **từ chối** chạy test PRD.
  - `assertPrdAllowed()` chặn mở phạm vi ngoài danh sách; `playwright.config.ts` dừng nếu project chưa khai báo PRD chỉ đọc, URL sai, hoặc không chạy qua `npm run qa`.
- **DEV:** chỉ dùng dữ liệu trong `TEST_DATA.md` của project; test chỉ được tạo dữ liệu khi quy ước đặt tên + dọn dữ liệu đã được QA chốt.
  - **Chỉ ghi trong client QA cho phép** (SAT: #12, #3, #19754 — `devWriteScopes`): test ghi vào client/salon khác bị chặn ngay và FAIL.
  - **Chỉ tạo / dọn loại dữ liệu QA cho phép** (`devTestData.kinds` — SAT: chưa có loại nào → chưa test nào được tạo dữ liệu). Dữ liệu tạo ra **tự dọn ngay trong test** (kể cả khi test FAIL), chỉ xóa đúng bản ghi Automation đã tạo; không xóa hàng loạt; dọn lỗi → báo QA trong email.
  - Không đăng bài thật / gửi email thật khi QA chưa duyệt.
- Expected chỉ lấy từ task / spec / context đã xác nhận / QA — không từ source code. Không sửa Expected để PASS.
- Không đưa mật khẩu, token, API key vào code, email, comment tracker.

## 11. Chống bỏ sót · chống trùng · thử lại · nhiều project

- Tiến độ lưu trong `projects/<key>/state/tasks.json` (tracker không có trạng thái riêng cho AI). Đầu mỗi lượt sao lưu → `tasks.json.bak`; file hỏng → tự khôi phục bản sao lưu và báo QA.
- Trước mỗi bước AI ghi "đang làm bước X". Lượt bị gián đoạn → lượt sau **làm tiếp phần còn dở**.
- Chỉ chuyển sang "chờ QA" khi bước đã làm **đủ**.
- Lỗi **3 lần liên tiếp** → dừng task, email QA (`/qa-approve <TASK>` để thử lại).
- QA đang làm task trong phiên chat → lượt tự động không đụng vào.
- **Không chạy chồng:** khóa lượt chạy ghi thời điểm tạo và mã tiến trình (PID, tên, thời điểm khởi động) của lượt chạy + tiến trình AI. Lượt sau chỉ nhận lại khóa khi **xác nhận** các tiến trình đó đã dừng (PID không còn hoặc đã bị chương trình khác dùng lại) — không bao giờ chỉ vì khóa đã cũ; bản khóa sót được giữ lại để đối chiếu.
- **Mỗi project chạy riêng** (1 tiến trình, tối đa 50 phút) → 1 project lỗi / treo không ảnh hưởng project khác. Tài khoản, URL, phiên đăng nhập, kết quả của từng project tách riêng; biến môi trường bên ngoài không lấn vào.
- **Không email trùng:** mỗi email là 1 file trong `outbox/`; đã gửi thành công → có dấu `.sent.json` → không gửi lại. Nhắc việc chờ duyệt tối đa 1 lần/ngày.
- **Không comment tracker trùng:** comment có dòng `Mã duyệt: <TASK>-<env>-<mã lần chạy>`; AI kiểm tra trước khi đăng.
- **Cấu hình không trùng:** `npm run qa:check` kiểm tra mã project, tiền tố task, phạm vi tracker, task lạc project — tự chạy đầu mỗi lượt.
- **Quyền trong phiên chat** (`.claude/settings.json`): việc hằng ngày (chạy test, sửa test case / test / state / context, đọc và ghi Linear sau `/qa-approve`) **không** hỏi lại. Chỉ hỏi bạn khi AI sửa **file bảo vệ** (chốt chặn DEV/PRD, cách tính kết quả, quyền ghi Linear, bộ test kiểm chứng, cấu hình quyền). Lệnh dòng lệnh cố ghi vào file bảo vệ bị **chặn hẳn**; file bảo vệ bị đổi ngoài dự kiến → AI dừng và báo bạn (`logs/protected-changes.log`).
- **Nhiều phiên AI cùng phát triển:** mỗi phiên làm trong **git worktree riêng** (thư mục riêng), không sửa chung thư mục chính — tránh lẫn thay đổi và báo động giả.

## 12. Trạng thái task (`projects/<key>/state/tasks.json`)

| `status` | Nghĩa |
|---|---|
| `tc_review` | Đã có test case, chờ QA duyệt |
| `tc_revise` | Chờ AI sửa test case (QA góp ý / requirement đổi) |
| `tc_approved` | Test case đã duyệt, chờ viết script |
| `script_done` | Đã có script, chờ Dev deploy |
| `dev_result_review` | Đã kiểm thử DEV, chờ QA (duyệt / test tay / trả lời câu hỏi) |
| `waiting_fix` | Có bug, đã trả Dev (`fixEnv: "prd"` = bug phát hiện trên PRD) |
| `waiting_prd` | DEV PASS, chờ lên inReviewPrd |
| `prd_result_review` | Đã kiểm thử PRD, chờ QA |
| `done` · `cancelled` | Hoàn tất · task bị hủy |
| `blocked: true` | Lỗi 3 lần, chờ QA cho thử lại |

## 13. Lịch chạy, cấu hình, sự cố

- **Lịch:** Task Scheduler `QA-Automation-Daily`, 09:00 · 11:00 · 13:30 · 15:30 · 17:00, thứ 2 – 6, chạy lần lượt mọi project `enabled`. Máy ngủ → tự đánh thức; máy tắt → chạy bù khi bật. Nhật ký: `logs/qa-daily-*.log` (+ `*-<key>.out.log` từng project).
- **Cấu hình** (chỉ trên máy, không commit): `projects/<key>/.env.dev`, `projects/<key>/.env.prd`, `.env.notify` (gốc repo).
- **Cờ:** `project.json` → `enabled`, `tracker.projectFilter` (còn `null` → chỉ quét, không xử lý), `environments.<env>.version` (nhận biết deploy mới; SAT DEV: mã hash bundle frontend — chỉ phát hiện deploy frontend), `environments.<env>.apiHosts` (host API), `environments.prd.guardVerified` (chốt chặn đã kiểm chứng), `environments.prd.accountReadOnly`, `scopeUrlPatterns` (dạng URL/API chứa client/salon ID), `devWriteScopes` (client DEV được ghi), `devTestData.kinds` (loại dữ liệu được tạo/xóa) · `state/tasks.json` → `git.commit` / `git.push` (hiện `false`).

| Hiện tượng | Cách xử lý |
|---|---|
| Không nhận được email | Xem `projects/<key>/state/outbox/`, `logs/`, `.env.notify`. Thử: `node scripts/send-mail.mjs --subject "Thử" --body <file.md> --sandbox` |
| "Phiên PRD đã hết hạn" | `npm run qa:auth -- <key> prd`, đăng nhập Google, đóng trình duyệt |
| "chưa khai báo environments.prd.apiHosts" | Cung cấp host API của PRD (xác nhận từ source / request thực tế) → AI ghi vào `project.json` |
| "Chốt chặn PRD … chưa được kiểm chứng" | `npm run qa:auth -- <key> prd` → `npm run qa -- <key> prd --guard-probe` → PASS → nhờ AI ghi `guardVerified` |
| Test DEV báo "DEV ngoài phạm vi dữ liệu được phép ghi" | Test ghi vào client/salon không được phép → AI sửa test dùng client trong `devWriteScopes` |
| Test PRD báo "PRD chỉ đọc: đã CHẶN…" / "ngoài phạm vi" | Test cố ghi / mở phạm vi khác → AI sửa script. Nếu là request đọc dùng POST → QA xác nhận, thêm `PRD_READONLY_POST_PATHS` (đường dẫn cụ thể) |
| `npm run qa` báo "đang có lượt chạy test khác" (mã 3) | Cùng project đang chạy test ở phiên khác → đợi xong (tự chờ tối đa 20 phút). Khóa sót của tiến trình đã dừng được tự nhận lại |
| `npm run qa` báo "Kiểm tra script thất bại" | Test viết sai quy tắc → AI sửa script (lỗi script, không phải bug ứng dụng) |
| `npm run qa` báo "File bảo vệ bị thay đổi" (mã 4) | Code test đã sửa file cấu hình / chốt an toàn → kết quả không dùng; kiểm tra `git diff`, sửa test |
| Task bị dừng vì lỗi | `/qa-approve <TASK>` |
| Lịch không chạy (log "Lượt trước còn chạy") | Xem trạng thái khóa: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/qa-lock.ps1 -Action status` → `alive` (còn chạy, ghi rõ tiến trình) / `stale` (đã dừng — lượt sau tự nhận lại khóa). Khóa `alive` quá 6 giờ → kiểm tra tiến trình treo |
| Email báo "cấu hình / state lỗi" | `npm run qa:check` để xem chi tiết, sửa trong phiên chat |
| Tạm tắt lịch | `Disable-ScheduledTask -TaskName QA-Automation-Daily` (bật lại: `Enable-ScheduledTask …`) |
| Tạm tắt 1 project | `project.json` → `"enabled": false` |

## 14. Danh sách skill & script

| Skill | Ai gọi | Việc |
|---|---|---|
| `qa-daily` | Lịch tự động / QA | Điều phối cả lượt (từng project), kiểm tra cấu hình, cập nhật spec, phát hiện requirement / spec đổi, chạy ứng viên Regression |
| `qa-scan` | `qa-daily` / QA | Quét tracker (chỉ đọc) |
| `qa-testcase` | tự động | Viết / sửa test case, phân loại Method, môi trường áp dụng |
| `qa-script` | tự động | Viết / tái sử dụng script |
| `qa-run` | tự động | Kiểm thử, phát hiện test không ổn định, so baseline, tính kết quả, soạn nháp |
| `qa-regression` | tự động | Chọn regression, đưa test ổn định vào regression, soạn Smoke |
| `qa-notify` | tự động | Gửi email SendGrid (không gửi trùng) |
| `qa-approve` | **Chỉ QA** | Duyệt (kiểm tra chống duyệt nhầm), AI làm tiếp |
| `qa-revise` | **Chỉ QA** | Yêu cầu sửa, trả lời câu hỏi, quyết định khi spec đổi, xác nhận lỗi Regression |
| `qa-manual` | **Chỉ QA** | Nhập kết quả test tay |
| `qa-tracker` | **Chỉ** `qa-approve` | Comment / đổi trạng thái trên tracker (không ghi trùng) |

| Script | Việc |
|---|---|
| `npm run qa -- <key> <env> …` | Chạy test (lưu kết quả từng lần chạy, ghi phiên bản deploy) |
| `npm run qa:auth -- <key> <env>` | QA đăng nhập thủ công, lưu phiên |
| `npm run qa:selftest -- <key>` | Tự kiểm tra chốt chặn PRD (offline) |
| `npm run qa:check` | Kiểm tra cấu hình + state mọi project |
| `node scripts/test-history.mjs <key> …` | Lịch sử chạy, test không ổn định, số lần chạy độc lập liên tiếp PASS, so baseline |
| `node scripts/case-matrix.mjs <key> <TASK> <env> --runs …` | Tính kết quả từng case + task + điều kiện PASS (thay AI tự tính) |
| `node scripts/snapshot.mjs <key> <TASK> --input …` | Bản chụp requirement tất định (đổi trạng thái tracker không bị coi là requirement đổi) |
| `node scripts/script-lint.mjs <key>` | Kiểm tra quy tắc viết test (tự chạy trong `npm run qa`) |
| `npm run qa:wftest` | **Bộ test kiểm chứng chính luồng QA** (project giả, app giả ở máy, không gọi Linear / email / mạng ngoài) |
| `node scripts/check-projects.mjs <key> --guard-fp` | Dấu vân tay chốt chặn PRD (ghi vào `guardVerified` sau khi QA kiểm chứng) |
| `scripts/qa-lock.ps1 -Action status` | Trạng thái khóa lượt chạy tự động |
| `node scripts/fetch-spec.mjs <key> [--dry-run]` | Lấy / cập nhật spec nghiệp vụ vào `projects/<key>/spec/` (chỉ đọc trang spec; `--dry-run` = chỉ so sánh, không ghi) |
| `node scripts/deploy-version.mjs <key> <env>` | Đọc phiên bản deploy |
| `node scripts/qa-state.mjs <key> show <TASK>` | Xem state 1 task (state chỉ ghi qua script này: bước đang làm, trạng thái, việc chờ duyệt, tạm dừng…) |
| `node scripts/approve-check.mjs <key> <TASK>` | Kiểm tra việc chờ duyệt còn khớp email không (dùng trong `/qa-approve`) |
| `node scripts/outbox-status.mjs <key>` | Email nào chưa gửi được, state có trỏ tới email chưa gửi không |
| `node scripts/export-xlsx.mjs <key> <TASK>` | Xuất test case + câu hỏi + kết quả từng lần chạy ra Excel theo mẫu QA → `projects/<key>/test-cases/<TASK>.xlsx` (đính kèm email). `--context` → câu hỏi Project Context còn mở `projects/<key>/context/OPEN_QUESTIONS.xlsx` |
| `node scripts/send-mail.mjs --subject … --body … [--attach <file.xlsx>]` | Gửi email cho QA (SendGrid), đính kèm Excel; không gửi trùng |

## 15. Việc còn chờ QA

- [ ] API key SendGrid + xác nhận tên miền `fastboy.net` đã xác thực trên SendGrid.
- [ ] SAT: cách nhận diện task của project phiên bản mới (`projects/sat/project.json` → `tracker.projectFilter`).
- [ ] SAT: nội dung nghiệp vụ cho Project Context và `TEST_DATA.md` (kể cả quy ước tạo & dọn dữ liệu test DEV).
- [ ] SAT: **kiểm chứng chốt chặn trên PRD** (`npm run qa:auth -- sat prd` → `npm run qa -- sat prd --guard-probe`) — chưa làm thì chưa chạy được test PRD.
- [ ] SAT: **điền tài khoản DEV** (`TEST_USER_EMAIL` / `TEST_USER_PASSWORD` trong `projects/sat/.env.dev` đang trống) → để khảo sát request thực tế và chạy test DEV.
- [ ] SAT: host API của PRD (`environments.prd.apiHosts`) · tài khoản PRD chỉ đọc? · endpoint phiên bản deploy backend? · loại dữ liệu được tạo/xóa trên DEV (chi tiết: `projects/sat/PROJECT.md` mục 4).
- [ ] Repo GitHub (khi có → bật `git.commit` / `git.push`).
