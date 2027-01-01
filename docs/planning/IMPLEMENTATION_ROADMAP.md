# JioGhar — Implementation Roadmap (BRD V3.0 Joint Web, Android & iOS MVP)

| Phase | Scope | Key BRD IDs | Status |
|---|---|---|---|
| **Phase 0** | Foundation remediation: Native Windows dev (no Docker), Angular 19 workspace, .NET 10 Modular Monolith, PostgreSQL 17.5 | `NFR-001`..`NFR-010` | Implemented — Awaiting DB Creds |
| **Phase 0A** | Native Mobile Foundation: `apps/jioghar-mobile` (Expo SDK + Expo Router + TanStack Query + SecureStore + Native Design System + Jest) | `MOB-001`, `MOB-005`, `MOB-015`, `MOB-017`, `MOB-018` | In Progress |
| **Phase 1** | Identity (Web Cookie+CSRF & Mobile PKCE/Refresh Token), Roles, Service Zones, Company Compliance Vault, Claims Policy | `BFR-001`–`004`, `050`, `054`, `056`, `062`–`064`, `086`–`088`, `MOB-003`, `MOB-016` | In Progress |
| **Phase 2** | Supply, 10-Stage Owner Wizard, Co-owners/POA, G0/G1 Docs, Proactive Broker Exclusion & Appeals | `BFR-005`–`015`, `065`–`073`, `DWF-001`–`006`, `MOB-004`, `007`–`009` | In Progress |
| **Phase 3** | Discovery, Search, Filters, Map/List, SEO Public Routes, Shortlists, Compare, Buyer Requirements | `BFR-017`–`020`, `MOB-006` | Planned |
| **Phase 4** | CRM Leads, Assignment, SLA, Messaging, Push Notifications, Visits, Field Agenda, Key Custody | `BFR-021`–`027`, `044`–`046`, `MOB-011`, `012` | In Progress (Backend Core) |
| **Phase 5** | Offers, Counters, Atomic Deal Reservation, Unified Deal Workspace, G2+ Restricted Docs & Sharing | `BFR-028`–`035`, `DWF-007`–`010`, `MOB-010`, `012`, `013` | In Progress (Backend Core) |
| **Phase 6** | Legal Review, Home Loan Facilitation (`BFR-074`–`078`), Agreement Versions, G3–G5, Registration | `BFR-034`–`037`, `074`–`078` | In Progress (Loan Calc) |
| **Phase 7** | Service Billing, Razorpay Checkout, Webhooks, Reconciliation, Refunds, External Funds Evidence | `BFR-030`, `041`–`043`, `MOB-014` | In Progress (Domain Core) |
| **Phase 8** | Handover G6, Society Transfer (`BFR-079`–`082`), Post-Possession Utilities & Grievances (`BFR-083`–`085`), Rental Renewal/Exit | `BFR-038`–`040`, `079`–`085` | In Progress (Domain Core) |
| **Phase 9** | Admin, Governance, Support, Privacy Requests, Retention, Reporting, Exports, CMS | `BFR-047`–`059` | Planned |
| **Phase 10** | Hardening, Load/Security/WCAG, Restore Rehearsal, Signed Android AAB, iOS TestFlight, Real-Device UAT | `BFR-060`–`061`, `TAT-001`–`025`, `MOB-019`, `020` | Planned |
