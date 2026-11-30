# Màn hình theo module

Nguồn: https://ai-social.iriscs.xyz/docs (trang từng module → khối "Screens"). Nền tảng suy từ nhãn nhóm: `… · DESKTOP` → desktop, `… · SOCIAL APP` → mobile (app của khách hàng). Không có nhãn nhóm → xem spec của module.

Phạm vi test của project: **desktop**. Chỉ test màn hình desktop (AE, Social, Manager, Admin). Bỏ màn hình của Customer trên Social App (mobile) — QA xác nhận 2026-11-30.

## 1. Onboarding

Trang: https://ai-social.iriscs.xyz/docs/onboarding

| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |
| --- | --- | --- | --- |
| 01 | Business info (welcome) | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 02 | Services & customers | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 03 | Salon capability | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 04 | Desired social style | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 05 | Media source & consent (+5b terms) | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 06 | Your salon style | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 06b | Help us get it right | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 06c | Your salon style · final try | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 07 | Logo & brand setup (+CS) | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 07a | All set · GO Business installed | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 07a2 | All set · no GO Business yet | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| 08 | Salon home | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E1 | Resume onboarding | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E2 | Edit business info | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E3 | Upload issues | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E4 | Consent at later upload | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E5 | Home: style follow-up banner | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E6 | Logo file issues | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E7 | Custom designer logo | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E7b | Custom logo requested | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E8 | Home: setup call & needs info | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E9 | Own website (decided on call) | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| E12 | Owner edits style (→ M2 P2) | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| O1 | Other · CRM data missing | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| O2 | Other · regenerate used up | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |
| O3 | Other · package changed | CUSTOMER · SOCIAL APP (nhãn màn hình) | mobile |

## 2. Salon Profile

Trang: https://ai-social.iriscs.xyz/docs/salon-profile

| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |
| --- | --- | --- | --- |
| P1 | My salon profile | CUSTOMER · SOCIAL APP | mobile |
| P2 | Edit style & don’t post | CUSTOMER · SOCIAL APP | mobile |
| P3 | Remember this? | CUSTOMER · SOCIAL APP | mobile |
| P4 | Photos & consent | CUSTOMER · SOCIAL APP | mobile |
| P7 | Salons · look up (not in spec) | AE · DESKTOP | desktop |
| P6 | Salon profile · internal (+P5 history) | AE · DESKTOP | desktop |

## 3. Package / Service Rules

Trang: https://ai-social.iriscs.xyz/docs/package-rules

| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |
| --- | --- | --- | --- |
| R0a | Home · plan alerts | CUSTOMER · SOCIAL APP | mobile |
| R4 | My plan | CUSTOMER · SOCIAL APP | mobile |
| R7 | Requests · results | CUSTOMER · SOCIAL APP | mobile |
| R5 | Extra · pay with credit | CUSTOMER · SOCIAL APP | mobile |
| R8 | Not enough credit | CUSTOMER · SOCIAL APP | mobile |
| R6 | Add credit | CUSTOMER · SOCIAL APP | mobile |
| R9 | Payment done | CUSTOMER · SOCIAL APP | mobile |
| R10 | Payment failed | CUSTOMER · SOCIAL APP | mobile |
| R0b | Home · plan ended | CUSTOMER · SOCIAL APP | mobile |
| R3 | Work queue › Requests | AE · DESKTOP | desktop |
| R11 | Free extra reason | AE · DESKTOP | desktop |
| R2 | Plan & usage (salon profile tab) | AE · DESKTOP | desktop |
| R12 | Needs Manager | MANAGER · DESKTOP | desktop |
| R1 | Package config | MANAGER · DESKTOP | desktop |

## 4. Request / Ticket

Trang: https://ai-social.iriscs.xyz/docs/requests

| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |
| --- | --- | --- | --- |
| R7 | My requests (M3 R7, reused) | CUSTOMER · SOCIAL APP | mobile |
| T1 | Send a request | CUSTOMER · SOCIAL APP | mobile |
| T2 | Check before sending | CUSTOMER · SOCIAL APP | mobile |
| T3 | Request sent | CUSTOMER · SOCIAL APP | mobile |
| T4 | Request detail (+T5 cancel) | CUSTOMER · SOCIAL APP | mobile |
| T12 | Needs info · auto-close | CUSTOMER · SOCIAL APP | mobile |
| T11 | Urgent notice after hours | CUSTOMER · SOCIAL APP | mobile |
| T6 | Cancel my plan | CUSTOMER · SOCIAL APP | mobile |
| T9 | Requests · look up | AE · DESKTOP | desktop |
| T8 | Request detail (AE / Social) | AE · DESKTOP | desktop |
| T7 | New request (AE, on behalf) | AE · DESKTOP | desktop |
| T10 | Work queue · request follow-ups (AE) | AE · DESKTOP | desktop |

## 5. Asset Library

Trang: https://ai-social.iriscs.xyz/docs/asset-library

| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |
| --- | --- | --- | --- |
| A3 | My photos | CUSTOMER · SOCIAL APP | mobile |
| A5 | Send photos | CUSTOMER · SOCIAL APP | mobile |
| A4 | Upload check | CUSTOMER · SOCIAL APP | mobile |
| A6 | Photo detail | CUSTOMER · SOCIAL APP | mobile |
| A7 | Remove photo (sheet) | CUSTOMER · SOCIAL APP | mobile |
| A1 | Asset library (Social) | SOCIAL TEAM · DESKTOP | desktop |
| A2 | Asset detail | SOCIAL TEAM · DESKTOP | desktop |
| A8 | Don’t use + reason (Hide / Reject) | SOCIAL TEAM · DESKTOP | desktop |
| A9 | Replace in posts | SOCIAL TEAM · DESKTOP | desktop |
| A10 | Change design | SOCIAL TEAM · DESKTOP | desktop |

## 6. Content Plan

Trang: https://ai-social.iriscs.xyz/docs/content-plan

| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |
| --- | --- | --- | --- |
| CP1 | Salon › Content plan tab | SOCIAL TEAM · DESKTOP | desktop |
| CP2 | Next month skeleton | SOCIAL TEAM · DESKTOP | desktop |
| CP5 | Frozen post · decide | SOCIAL TEAM · DESKTOP | desktop |
| CP3 | Profile change re-check | SOCIAL TEAM · DESKTOP | desktop |
| CP4 | Compare photo | SOCIAL TEAM · DESKTOP | desktop |
| CC1 | Upcoming · plan states (= Q3) | CUSTOMER · SOCIAL APP | mobile |
| CC2 | Post detail · Don’t post / Change date (+CC4, CC5, CC6) | CUSTOMER · SOCIAL APP | mobile |
| CC3 | My plan this month | CUSTOMER · SOCIAL APP | mobile |

## 7. Create

Trang: https://ai-social.iriscs.xyz/docs/create

_(chưa có màn hình)_

## 8. Work Queue

Trang: https://ai-social.iriscs.xyz/docs/work-queue

| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |
| --- | --- | --- | --- |
| W2 | Work queue · Social | SOCIAL TEAM · DESKTOP | desktop |
| W1 | Work queue · AE | AE · DESKTOP | desktop |
| W3 | Request review · info missing | AE · DESKTOP | desktop |
| ST | Settings · Team & roles, Auto-approve (not in spec) | MANAGER · DESKTOP | desktop |

## 9. QC + Approval

Trang: https://ai-social.iriscs.xyz/docs/qc-approval

| Mã | Màn hình | Nhóm (vai trò · nền tảng) | Nền tảng |
| --- | --- | --- | --- |
| Q2 | Post review | SOCIAL TEAM · DESKTOP | desktop |
| Q7 | Spot check · 5 posts | SOCIAL TEAM · DESKTOP | desktop |
| Q1 | Posts · look up | SOCIAL TEAM · DESKTOP | desktop |
| Q6 | Waiting approval · AE | AE · DESKTOP | desktop |
| Q3 | Upcoming | CUSTOMER · SOCIAL APP | mobile |
| Q3b | Approve next week (auto-post off) | CUSTOMER · SOCIAL APP | mobile |
| Q4 | Approve promo (+Q5 change) | CUSTOMER · SOCIAL APP | mobile |

## 10. Schedule + Publish

Trang: https://ai-social.iriscs.xyz/docs/schedule-publish

_(chưa có màn hình)_

## 11. Exception Center

Trang: https://ai-social.iriscs.xyz/docs/exception-center

_(chưa có màn hình)_

## 12. Reporting

Trang: https://ai-social.iriscs.xyz/docs/reporting

_(chưa có màn hình)_

## 13. Management Dashboard

Trang: https://ai-social.iriscs.xyz/docs/management-dashboard

_(chưa có màn hình)_

