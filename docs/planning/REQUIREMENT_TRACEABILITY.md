# JioGhar — Requirement Traceability Matrix (BRD v1.0 Baseline)

> **Source:** `OwnerBridge_Implementation_BRD.pdf` (96 pages, 29 Dec 2026).  
> **Note on Missing Companion Files:** The BRD Section I references companion CSV/YAML/HTML files (`api_contract.yaml`, `document_checklists.csv`, `requirements_traceability.csv`, `OwnerBridge_UI_Prototype.html`, etc.) which were not supplied in the workspace. All IDs below are traced directly from the 96-page BRD PDF.

## 1. Business Requirements (`BFR-001` to `BFR-061`)

| ID | Requirement | Priority | Module(s) | Primary UX IDs | Acceptance | Phase | Status |
|---|---|---|---|---|---|---|---|
| `BFR-001` | Account and role onboarding | P0 | Identity | `UX-008`, `UX-009` | `BAT-001` | P1 | Pending |
| `BFR-002` | Identity review | P0 | TrustAndVerification, Identity | `UX-024`, `UX-036` | `BAT-002` | P2 | Pending |
| `BFR-003` | Consent and preferences | P0 | Identity | `UX-009`, `UX-030` | `BAT-003` | P1 | Pending |
| `BFR-004` | Resource-scoped permissions | P0 | Identity, All Modules | `UX-050` | `BAT-004` | P1 | Pending |
| `BFR-005` | Broker exclusion with appeal | P0 | TrustAndVerification, Identity | `UX-024`, `UX-047` | `BAT-005` | P2 | Pending |
| `BFR-006` | Co-owner and representative approval | P0 | TrustAndVerification, Catalogue | `UX-060`, `UX-023` | `BAT-006` | P2 | Pending |
| `BFR-007` | Service eligibility and intake | P0 | Catalogue, Configuration | `UX-023` | `BAT-007` | P2 | Pending |
| `BFR-008` | Property identity and duplicates | P0 | Catalogue, TrustAndVerification | `UX-023`, `UX-035` | `BAT-008` | P2 | Pending |
| `BFR-009` | Listing form and media | P0 | Catalogue | `UX-023`, `UX-005` | `BAT-009` | P2 | Pending |
| `BFR-010` | Publication moderation and owner approval | P0 | TrustAndVerification, Catalogue | `UX-025`, `UX-035` | `BAT-010` | P2 | Pending |
| `BFR-011` | Listing lifecycle and availability | P0 | Catalogue | `UX-022` | `BAT-011` | P2 | Pending |
| `BFR-012` | Property costs and disclosures | P0 | Catalogue | `UX-004` | `BAT-012` | P2 | Pending |
| `BFR-013` | Verification badge semantics | P0 | TrustAndVerification, Catalogue | `UX-004`, `UX-024` | `BAT-013` | P2 | Pending |
| `BFR-014` | Versioned plans and fee quotes | P0 | ServiceBilling, Configuration | `UX-018` | `BAT-014` | P2/P6 | Pending |
| `BFR-015` | Service mandate and representation | P0 | TrustAndVerification, Documents | `UX-031`, `UX-028` | `BAT-015` | P2 | Pending |
| `BFR-016` | Specialist and marketing add-ons | P1 | ServiceBilling, OffersAndDeals | `UX-059` | `BAT-016` | P6 | Pending |
| `BFR-017` | Search, filters and sorting | P0 | Catalogue | `UX-001`, `UX-002` | `BAT-017` | P2 | Pending |
| `BFR-018` | Location privacy and maps | P0 | Catalogue, Visits | `UX-003`, `UX-013` | `BAT-018` | P2 | Pending |
| `BFR-019` | Shortlists, comparison and alerts | P1 | Catalogue, Communications | `UX-006`, `UX-007` | `BAT-019` | P2 | Pending |
| `BFR-020` | Explainable requirement matching | P1 | Catalogue | `UX-010` | `BAT-020` | P2 | Pending |
| `BFR-021` | Enquiry and lead creation | P0 | CRM | `UX-004`, `UX-032` | `BAT-021` | P3 | Pending |
| `BFR-022` | Lead assignment and service levels | P0 | CRM | `UX-032`, `UX-039` | `BAT-022` | P3 | Pending |
| `BFR-023` | Communication and contact disclosure | P0 | CRM, Identity | `UX-016`, `UX-030` | `BAT-023` | P3 | Pending |
| `BFR-024` | Notifications and delivery fallback | P0 | Communications | `UX-048` | `BAT-024` | P3 | Pending |
| `BFR-025` | Visit slots and booking | P0 | Visits | `UX-011`, `UX-012`, `UX-040` | `BAT-025` | P3 | Pending |
| `BFR-026` | Visit conduct and safety | P0 | Visits | `UX-041`, `UX-042`, `UX-061` | `BAT-026` | P3 | Pending |
| `BFR-027` | Visit outcomes and feedback | P0 | Visits | `UX-013`, `UX-042` | `BAT-027` | P3 | Pending |
| `BFR-028` | Versioned offer terms | P0 | OffersAndDeals | `UX-014`, `UX-015` | `BAT-028` | P4 | Pending |
| `BFR-029` | Counters and competing acceptance | P0 | OffersAndDeals | `UX-015`, `UX-027` | `BAT-029` | P4 | Pending |
| `BFR-030` | Property-money evidence | P0 | OffersAndDeals | `UX-045` | `BAT-030` | P4 | Pending |
| `BFR-031` | Shared deal workspace | P0 | OffersAndDeals | `UX-016`, `UX-033`, `UX-034` | `BAT-031` | P4 | Pending |
| `BFR-032` | Required-document engine | P0 | Documents | `UX-028`, `UX-029` | `BAT-032` | P4 | Pending |
| `BFR-033` | Secure document sharing | P0 | Documents | `UX-017`, `UX-030` | `BAT-033` | P4 | Pending |
| `BFR-034` | Professional review and exceptions | P0 | Documents, TrustAndVerification | `UX-036`, `UX-037`, `UX-038` | `BAT-034` | P4 | Pending |
| `BFR-035` | Agreement versions and approvals | P0 | OffersAndDeals, Documents | `UX-016`, `UX-034` | `BAT-035` | P4 | Pending |
| `BFR-036` | Registration and execution tracking | P0 | OffersAndDeals, Documents | `UX-020` | `BAT-036` | P4 | Pending |
| `BFR-037` | Finance and loan coordination | P1 | OffersAndDeals | `UX-058` | `BAT-037` | P4 | Pending |
| `BFR-038` | Possession and completion | P0 | OffersAndDeals | `UX-020`, `UX-061` | `BAT-038` | P5 | Pending |
| `BFR-039` | Rental terms and move-in | P0 | OffersAndDeals, Documents | `UX-014`, `UX-020` | `BAT-039` | P5 | Pending |
| `BFR-040` | Renewal, notice and exit | P1 | OffersAndDeals | `UX-057` | `BAT-040` | P5 | Pending |
| `BFR-041` | Invoice eligibility and issue | P0 | ServiceBilling | `UX-043` | `BAT-041` | P6 | Pending |
| `BFR-042` | Gateway service-fee payment | P0 | ServiceBilling | `UX-019` | `BAT-042` | P6 | Pending |
| `BFR-043` | Refunds, reconciliation and accounting | P0 | ServiceBilling | `UX-043`, `UX-044` | `BAT-043` | P6 | Pending |
| `BFR-044` | CRM work queues | P0 | CRM, OffersAndDeals | `UX-032`, `UX-033` | `BAT-044` | P3/P4 | Pending |
| `BFR-045` | Field calendar and capacity | P1 | Visits | `UX-040`, `UX-041` | `BAT-045` | P3 | Pending |
| `BFR-046` | Tasks, approvals and SLA clocks | P0 | CRM, OffersAndDeals | `UX-039` | `BAT-046` | P3 | Pending |
| `BFR-047` | Support and complaints | P0 | Support | `UX-046` | `BAT-047` | P7 | Pending |
| `BFR-048` | Disputes, holds and appeals | P0 | Support, TrustAndVerification | `UX-044`, `UX-047`, `UX-054` | `BAT-048` | P7 | Pending |
| `BFR-049` | Privacy rights and retention | P0 | Identity, Support | `UX-053` | `BAT-049` | P7 | Pending |
| `BFR-050` | Security events and audit | P0 | Identity, Reporting | `UX-052` | `BAT-050` | P1/P7 | Pending |
| `BFR-051` | Business dashboards and metrics | P0 | Reporting | `UX-049` | `BAT-051` | P7 | Pending |
| `BFR-052` | Exports and scheduled reports | P1 | Reporting | `UX-049` | `BAT-052` | P7 | Pending |
| `BFR-053` | Content, help and search visibility | P1 | Configuration | `UX-055` | `BAT-053` | P7 | Pending |
| `BFR-054` | Master data and policy configuration | P0 | Configuration | `UX-051` | `BAT-054` | P1 | Pending |
| `BFR-055` | Provider integrations and fallback | P0 | Infrastructure, Communications | `UX-062` | `BAT-055` | P1/P7 | Pending |
| `BFR-056` | Account restriction and recovery | P0 | Identity | `UX-054`, `UX-050` | `BAT-056` | P1 | Pending |
| `BFR-057` | Accessible responsive experience | P0 | Angular UI | All `UX-001`..`UX-062` | `BAT-057` | P0–P8 | In Progress |
| `BFR-058` | Language, money and time | P0 | SharedKernel, Angular Utilities | All | `BAT-058` | P0–P1 | In Progress |
| `BFR-059` | Data import and migration | P1 | Catalogue, Configuration | `UX-056` | `BAT-059` | P7 | Pending |
| `BFR-060` | Resilience and user recovery | P0 | API, Angular PWA | All | `BAT-060` | P0–P8 | In Progress |
| `BFR-061` | Production release and training | P0 | DevOps, Configuration | `UX-062` | `BAT-061` | P8 | Pending |

## 2. Document Workflow Controls (`DWF-001`..`DWF-020`), Document Types (`DOC-001`..`DOC-050`), NFRs (`NFR-001`..`NFR-010`), and Acceptance Scenarios (`TAT-001`..`TAT-025`)
All 20 `DWF` controls, 50 `DOC` types, 10 `NFR` targets, and 25 `TAT` scenarios from `OwnerBridge_Implementation_BRD.pdf` are preserved in full scope across Phases 1–8.


## 3. BRD v2.0 Addendum Requirements (`BFR-062` to `BFR-088`)

| ID | Requirement | Priority | Module(s) | Primary Screens | Acceptance | Phase | Status |
|---|---|---|---|---|---|---|---|
| `BFR-062` | Company RERA profile & block on expiry | P0 | Configuration | `S-063`, `S-064` | `BAT-062` | P1 | Pending |
| `BFR-063` | Transaction classification & counsel-approved rules | P0 | Configuration, Catalogue | `UX-023` | `BAT-063` | P1 | Pending |
| `BFR-064` | Compliance display on public pages | P0 | Catalogue, Configuration | `UX-001`, `UX-004` | `BAT-064` | P1/P3 | Pending |
| `BFR-065` | Pre-publication broker-risk score | P0 | TrustAndVerification | `S-065`, `S-066` | `BAT-065` | P2 | Pending |
| `BFR-066` | Contact-graph analysis | P0 | TrustAndVerification | `S-066` | `BAT-066` | P2 | Pending |
| `BFR-067` | Property-history churn (180-day window) | P0 | TrustAndVerification, Catalogue | `S-065`, `S-066` | `BAT-067` | P2 | Pending |
| `BFR-068` | Owner-contact independence check | P0 | TrustAndVerification | `S-069` | `BAT-067` | P2 | Pending |
| `BFR-069` | Listing-churn rate limit per owner | P1 | Catalogue, TrustAndVerification | `UX-023` | `BAT-069` | P2 | Pending |
| `BFR-070` | Broker-appeal workflow (independent reviewer) | P0 | TrustAndVerification, Support | `S-067`, `S-068` | `BAT-068`, `BAT-070` | P2 | Pending |
| `BFR-071` | Mandate/POA legal review before publication | P0 | TrustAndVerification, Documents | `S-070` | `BAT-067` | P2 | Pending |
| `BFR-072` | Representative capacity limits (default 2) | P1 | TrustAndVerification | `UX-060` | `BAT-069` | P2 | Pending |
| `BFR-073` | Owner-side consent for representation | P0 | TrustAndVerification, Identity | `S-069` | `BAT-067` | P2 | Pending |
| `BFR-074` | Indicative loan eligibility & EMI calculator | P1 | OffersAndDeals | `S-071` | `BAT-074` | P6 | Pending |
| `BFR-075` | Partner lender comparison (effective-dated) | P1 | OffersAndDeals, Configuration | `S-072` | `BAT-075` | P6 | Pending |
| `BFR-076` | Lender-specific loan document readiness | P0 | OffersAndDeals, Documents | `S-073` | `BAT-076` | P6 | Pending |
| `BFR-077` | Loan application tracking (sanction != closed) | P1 | OffersAndDeals | `S-074` | `BAT-077` | P6 | Pending |
| `BFR-078` | Loan-facilitation referral-fee disclosure | P0 | OffersAndDeals, Identity | `S-072` | `BAT-078` | P6 | Pending |
| `BFR-079` | Society transfer checklist post-registration | P0 | OffersAndDeals, Documents | `S-075` | `BAT-079` | P8 | Pending |
| `BFR-080` | Society transfer status tracking | P0 | OffersAndDeals | `S-075` | `BAT-080` | P8 | Pending |
| `BFR-081` | Society-specific configuration (Mumbai fallback) | P1 | Configuration | `S-076` | `BAT-081` | P8 | Pending |
| `BFR-082` | Handover G6 closure gate with society transfer | P0 | OffersAndDeals, Documents | `UX-020`, `S-075` | `BAT-082` | P8 | Pending |
| `BFR-083` | Post-possession utility transfer guide | P1 | OffersAndDeals, Configuration | `S-077` | `BAT-083` | P8 | Pending |
| `BFR-084` | Post-possession grievance channel | P0 | Support | `UX-046` | `BAT-084` | P8 | Pending |
| `BFR-085` | Downloadable completion summary | P1 | OffersAndDeals, Documents | `S-078` | `BAT-085` | P8 | Pending |
| `BFR-086` | Company compliance vault (`D-051`..`D-055`) | P0 | Configuration, Documents | `S-064` | `BAT-086` | P1 | Pending |
| `BFR-087` | Compliance dashboard & expired block | P0 | Configuration | `S-063` | `BAT-087` | P1 | Pending |
| `BFR-088` | Audit-ready regulatory export | P1 | Configuration, Reporting | `S-063` | `BAT-088` | P1 | Pending |

## 4. BRD v2.0 Document Types (`D-051` to `D-065`)
`D-051` (Company RERA cert), `D-052` (Designated-person training), `D-053` (Grievance-officer appt), `D-054` (PI insurance), `D-055` (Annual compliance filing), `D-056` (Society share transfer form), `D-057` (Society no-dues), `D-058` (Society transfer NOC), `D-059` (Society membership form), `D-060` (Loan application form), `D-061` (Loan sanction letter), `D-062` (Loan disbursement confirmation), `D-063` (Utility transfer ack), `D-064` (Completion summary), `D-065` (Post-possession grievance record).


## 5. BRD V3.0 Mobile Requirements (`MOB-001` to `MOB-020`) & Engineering-Derived `BAT-E`

| ID | Requirement | Priority | Channels / Modules | Acceptance | Phase | Status |
|---|---|---|---|---|---|---|
| `MOB-001` | Cross-platform Expo TypeScript foundation (Android & iOS) | P0 | `jioghar-mobile` | `MAT-001` | P0A | In Progress |
| `MOB-002` | Customer feature parity across web, Android, iOS | P0 | `jioghar-mobile`, `consumer-web` | `MAT-002` | All | Pending |
| `MOB-003` | Secure native sign-in (memory JWT + SecureStore rotating refresh) | P0 | `Identity`, `jioghar-mobile` | `MAT-003` | P1 | Pending |
| `MOB-004` | Cross-device continuity (server drafts & ETag/If-Match) | P0 | `Catalogue`, `jioghar-mobile` | `MAT-004` | P2 | Pending |
| `MOB-005` | Native navigation, safe areas, deep links | P0 | `jioghar-mobile` | `MAT-005` | P0A/P1 | In Progress |
| `MOB-006` | Native property search, map/list, share | P0 | `Catalogue`, `jioghar-mobile` | `MAT-006` | P3 | Pending |
| `MOB-007` | Native 10-stage owner listing wizard | P0 | `Catalogue`, `jioghar-mobile` | `MAT-007` | P2 | Pending |
| `MOB-008` | Camera & document picker with denied fallback | P0 | `Documents`, `jioghar-mobile` | `MAT-008` | P2/P5 | Pending |
| `MOB-009` | Reliable upload with progress, retry & temp cleanup | P0 | `Documents`, `jioghar-mobile` | `MAT-009` | P2/P5 | Pending |
| `MOB-010` | Secure evidence viewer & revocation cleanup | P0 | `Documents`, `jioghar-mobile` | `MAT-010` | P5 | Pending |
| `MOB-011` | Native push & action centre | P0 | `Communications`, `jioghar-mobile` | `MAT-011` | P4 | Pending |
| `MOB-012` | Visit & offer conflict/retry recovery | P0 | `Visits`, `OffersAndDeals`, `jioghar-mobile` | `MAT-012` | P4/P5 | Pending |
| `MOB-013` | Native transaction workspace (G0–G6) | P0 | `OffersAndDeals`, `Documents`, `jioghar-mobile` | `MAT-013` | P5–P8 | Pending |
| `MOB-014` | Native payment recovery (verified server status only) | P0 | `ServiceBilling`, `jioghar-mobile` | `MAT-014` | P7 | Pending |
| `MOB-015` | Offline resilience (public cache only, no fake offline success) | P0 | `jioghar-mobile` | `MAT-015` | P0A–P10 | Pending |
| `MOB-016` | In-app account deletion & privacy controls | P0 | `Identity`, `Support`, `jioghar-mobile` | `MAT-016` | P1/P9 | Pending |
| `MOB-017` | Accessibility & native UX (TalkBack/VoiceOver, dynamic type) | P0 | `jioghar-mobile` | `MAT-017` | All | Pending |
| `MOB-018` | Mobile telemetry & minimum-version policy | P0 | `Configuration`, `jioghar-mobile` | `MAT-018` | P0A/P10 | Pending |
| `MOB-019` | Signed Android AAB & iOS distribution build | P0 | `jioghar-mobile`, DevOps | `MAT-019` | P10 | Pending |
| `MOB-020` | Real-device joint MVP release sign-off | P0 | All Channels | `MAT-020` | P10 | Pending |

Engineering-derived addendum tests preserved from V3.0 Part IV: `BAT-E067` (180-day property churn), `BAT-E071` (mandate legal review), `BAT-E072` (representative capacity cap), `BAT-E073` (owner-side confirmation expiry).
