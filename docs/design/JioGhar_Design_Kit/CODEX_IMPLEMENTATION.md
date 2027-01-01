# JioGhar — visual implementation reference, candidate 01

**Scope:** BRD V3.2 consumer discovery and owner onboarding, desktop and responsive mobile reference. Product-owner approval pending. This reference changes presentation, not the approved business requirements. The original BRD remains authoritative for functionality, security, data, permissions and acceptance. Do not use this isolated demo as a replacement application.

## Reference files
- `index.html`: self-contained interactive HTML/CSS/JS. Open in a browser; no installation or backend needed. Source is the visual specification, not production Angular or RN code.
- `01_home_desktop.png`: 1440px viewport, search-first home.
- `02_results_desktop.png`: 1440px viewport, two-column inventory with 265px filter rail.
- `03_detail_desktop.png`: 1440px viewport, property detail and 315px sticky action panel.
- `04_owner_desktop.png`: 1440px viewport, ten-stage owner wizard shell.
- `05_home_mobile.png`, `06_results_mobile.png`, `07_filters_mobile.png`: 390px responsive-web references. These are not screenshots of native iOS/Android builds.

## Implementation assignment to Codex
1. Read the existing BRD V3.2, current frontend checkpoints and API handoff. Inspect existing routes, reusable components, theme and API clients. Preserve them. Do not recreate applications or modify backend/database/Git. No Docker.
2. Treat the reference screenshots and HTML as the visual candidate. Obtain founder approval before declaring design locked. If approved, do not substitute a generic component-library layout or independently reinterpret its composition. Refactor existing presentation code only as needed. Reuse existing tokens and icon library; map the reference into Angular and React Native, never wrap the HTML in a WebView.
3. Implement existing public landing, discovery/results, property details, saved homes, comparison, Find My Home and owner intake routes. Keep guest search available; protected actions use existing authentication and resume the intended destination. No mandatory questionnaire before browsing.
4. Home: compact sticky 72px desktop / 60px mobile header, centered search-first headline, maximum 930px search panel, Buy/Rent tabs, separate Sell/Let action, approved geography/location and basic controls. No giant dark banner, no fake inventory or unconditional empty collections. The reference category art is illustrative, not inventory. Real property cards may appear below the search only when actual eligible records exist. Use approved property images, never demo artwork as evidence.
5. Results: sticky search bar, 265px desktop filter rail (250–300px acceptable at other widths), 24px gap, two-column property cards, active chips, count, sort, save, compare and no-result recovery. Below 650px replace the rail with a native/platform-appropriate filter sheet. Keep selected filters and scroll when returning from detail. Implement dynamic metadata, faceting, pagination, actual location handling and correct filter semantics from backend contracts. The prototype's small static sample list and client filtering are illustrative only.
6. Detail: spacious gallery with consistent ratios, price and core facts, approved media tabs, property facts, evidence-based Trust Passport, actual cost breakdown, sticky contextual action panel on desktop and accessible action area on mobile. Only expose real approved media actions. No panorama or floor plan is included in this reference; actual 360° navigation requires approved panoramic scenes. Hide unavailable production media controls. Never copy demo cost assumptions, availability, fictional listing names or verification status into production.
7. Owner: reuse ten-stage wizard, persistent step sidebar on desktop, compact progress on mobile, self-service or assisted onboarding. Conditional metadata/rental terms, save/resume, authorized uploads, exact-revision approval and staff verification must use existing backend contracts. The reference provides layout examples, not a complete validated wizard. No independent broker onboarding or discriminatory eligibility filters.
8. Find My Home: guided optional requirements, must-have/nice-to-have semantics, backend match explanations, explicit relaxation and no-inventory sourcing request. Integrate the complete approved BRD, not just the two illustrative prototype stages.
9. Native: use existing Expo Router/native-stack, native bottom tabs/sheets and safe areas, platform back gestures, real loading/error/accessibility states. Translate CSS sizes to dp, not literal pixel cloning. Preserve touch target sizes. Staff portal is not visually specified in this first reference; continue existing functionality and do not assume approval of a new admin design.

## Visual token contract
| Token | Reference |
|---|---|
| Canvas | #F7F7F2 |
| Surface | #FFFFFF |
| Ink | #142D35 |
| Primary | #136B60 |
| Sage | #DCECE6 |
| Muted | #53676A |
| Border | #E1E5DE |
| Gold | #C49B63, decorative only |
| Font | Segoe UI/system fallback in prototype; map approved project font, use equivalent metrics |
| Hero | 52px maximum desktop, 37px mobile; tight tracking, weight 650 |
| Body | 15px/1.5; labels 13px |
| Controls | 42–44px desktop; mobile accessible 44–48dp minimum targets where appropriate |
| Card corners | 13px; input 8px; search panel 16px |
| Layout | 1240px shell maximum including 28px side padding; 16px mobile padding |
| Motion | 180ms restrained hover/transition; respect reduced motion |

## Acceptance protocol
- Run actual Angular consumer app using existing configuration. Capture screenshots at 1440×1000 and 390×844; compare against references visually, excluding fixture content, demo notice and native OS chrome. Correct mismatched alignment, widths, density, type hierarchy, navigation, card proportions, filter positions and responsive layout. Use Playwright where available. No arbitrary redesign after founder approves.
- Test all existing API-backed actions, session and role guards, draft persistence, error/loading/empty states, keyboard and screen-reader behavior. Preserve server authority. Report unsupported environment separately.
- For native apps capture real Android and iOS screenshots on available devices. Responsive browser screenshots are not native validation. Keep visual approval, functional integration, testing and production release acceptance as separate statuses.
- Maintain UI_UX_REDESIGN_PROGRESS.md and FRONTEND_PROGRESS.md; report screenshots, routes, tests, mismatches and exact next step. Do not claim product-owner approval before it is given. Continue remaining BRD requirements independently.

**Do not deploy this preview as the live app.** It is an offline UX reference using fictional listings and original vector illustrations; there are no real photos, panorama, actual floor plans, login, persisted drafts, API calls, bookings, payments, verified evidence, or native builds. Production must use genuine approved data and retain all BRD controls.
