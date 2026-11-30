# Spec — Social Tool (sat)

- Nguồn: https://ai-social.iriscs.xyz/docs · Phiên bản spec: **V2.35**
- Lấy bằng: `node scripts/fetch-spec.mjs sat` — **không sửa tay** các file trong thư mục này (lần lấy sau sẽ ghi đè).
- Spec + task Linear là nguồn requirement. Hai bên khác nhau → `[CẦN XÁC NHẬN]`, báo QA quyết định (không bên nào mặc định đúng).
- Phạm vi nền tảng: **desktop** — Chỉ test màn hình desktop (AE, Social, Manager, Admin). Bỏ màn hình của Customer trên Social App (mobile) — QA xác nhận 2026-11-30. Xem [screens.md](screens.md).
- Ngày lấy & dấu vân tay từng file: [manifest.json](manifest.json).

| Mục | Tiêu đề | Phiên bản mục | Nhóm | Ghi chú | File |
| --- | --- | --- | --- | --- | --- |
| status | Status |  |  |  | [status-status.md](sections/status-status.md) |
| s00 | Product Goal |  |  |  | [s00-product-goal.md](sections/s00-product-goal.md) |
| s01 | System Architecture |  |  |  | [s01-system-architecture.md](sections/s01-system-architecture.md) |
| s02 | Core Principle — Code vs AI vs Human |  |  |  | [s02-core-principle-code-vs-ai-vs-human.md](sections/s02-core-principle-code-vs-ai-vs-human.md) |
| s03 | Module 1 — Onboarding | LOCKED V1.7 |  |  | [s03-module-1-onboarding.md](sections/s03-module-1-onboarding.md) |
| s04 | Module 2 — Salon Profile | DETAILED V1.9 |  |  | [s04-module-2-salon-profile.md](sections/s04-module-2-salon-profile.md) |
| s05 | Module 3 — Package / Service Rules | DETAILED V1.6 |  |  | [s05-module-3-package-service-rules.md](sections/s05-module-3-package-service-rules.md) |
| s06 | Module 4 — Request / Ticket | DETAILED V1.5 |  |  | [s06-module-4-request-ticket.md](sections/s06-module-4-request-ticket.md) |
| s07 | Module 5 — Asset Library | DETAILED V1.8 |  |  | [s07-module-5-asset-library.md](sections/s07-module-5-asset-library.md) |
| s08 | Module 6 — Content Plan | DETAILED V1.11 |  |  | [s08-module-6-content-plan.md](sections/s08-module-6-content-plan.md) |
| s09 | Module 7 — Create | DETAILED V1.9 (Brand setup: each part on or off per channel) |  | Chưa có nội dung | [s09-module-7-create.md](sections/s09-module-7-create.md) |
| s10 | Module 8 — Work Queue | DETAILED V1.4 |  |  | [s10-module-8-work-queue.md](sections/s10-module-8-work-queue.md) |
| s11 | Module 9 — QC + Approval | DETAILED V2.10 (Posts on: each channel on or off per post · auto-approve Passed · switch per vertical, on = waiting Passed posts approved too, per-post review, override tiers, profile groups, auto-crop · labels = Module 6 · Work queue = Module 8) |  |  | [s11-module-9-qc-approval.md](sections/s11-module-9-qc-approval.md) |
| s12 | Module 10 — Schedule + Publish | DETAILED V1.2 |  | Chưa có nội dung | [s12-module-10-schedule-publish.md](sections/s12-module-10-schedule-publish.md) |
| s13 | Module 11 — Exception Center |  |  |  | [s13-module-11-exception-center.md](sections/s13-module-11-exception-center.md) |
| s14 | Module 12 — Reporting |  |  |  | [s14-module-12-reporting.md](sections/s14-module-12-reporting.md) |
| s15 | Module 13 — Management Dashboard |  |  |  | [s15-module-13-management-dashboard.md](sections/s15-module-13-management-dashboard.md) |
| s16 | CRM ↔ Aisocial Sync |  |  |  | [s16-crm-aisocial-sync.md](sections/s16-crm-aisocial-sync.md) |
| s17 | Role-Based UX/UI |  |  |  | [s17-role-based-uxui.md](sections/s17-role-based-uxui.md) |
| s18 | Core End-To-End Flow |  |  |  | [s18-core-end-to-end-flow.md](sections/s18-core-end-to-end-flow.md) |
| s19 | Package Baseline |  |  |  | [s19-package-baseline.md](sections/s19-package-baseline.md) |
| s20 | Setup / Brand Assets After Onboarding |  |  |  | [s20-setup-brand-assets-after-onboarding.md](sections/s20-setup-brand-assets-after-onboarding.md) |
| s21 | Optional ChatGPT / MCP Interface |  |  |  | [s21-optional-chatgpt-mcp-interface.md](sections/s21-optional-chatgpt-mcp-interface.md) |
| s22 | Data / State Principles |  |  |  | [s22-data-state-principles.md](sections/s22-data-state-principles.md) |
| s23 | Prototype / Design Rules |  |  |  | [s23-prototype-design-rules.md](sections/s23-prototype-design-rules.md) |
| s24 | Next Detailing Format |  |  |  | [s24-next-detailing-format.md](sections/s24-next-detailing-format.md) |
| s25 | Next Recommended Work |  |  |  | [s25-next-recommended-work.md](sections/s25-next-recommended-work.md) |
| s26 | Demo 1 Scope (V2.15) |  |  |  | [s26-demo-1-scope-v215.md](sections/s26-demo-1-scope-v215.md) |
| s27 | Brandkit | V1.0 (owner 2026-11-23) | (không có trong mục lục) |  | [s27-brandkit.md](sections/s27-brandkit.md) |
| changelog | Change Log |  |  |  | [changelog-change-log.md](sections/changelog-change-log.md) |
