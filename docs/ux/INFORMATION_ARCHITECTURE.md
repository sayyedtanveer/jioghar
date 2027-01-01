# JioGhar — Information Architecture

## 1. Consumer Web (`consumer-web`)
- **Guest / Buyer / Tenant Primary Nav (4 mobile bottom tabs / desktop top bar):**
  1. `Discover` (`/discover`, `/search`, `/map`, `/property/:id`)
  2. `Saved` (`/saved`, `/compare`, `/requirements`)
  3. `Visits` (`/visits`, `/visits/:id`)
  4. `Workspace` (`/workspace`, `/deals/:id`, `/offers`, `/documents`, `/payments`)
- **Owner / Co-owner / Authorized Rep Context Switcher:**
  1. `Overview` (`/owner/overview`)
  2. `Properties` (`/owner/properties`, `/owner/list-property`, `/owner/properties/:id/preview`)
  3. `Documents` (`/owner/documents`, `/owner/sharing`)
  4. `Offers & Visits` (`/owner/offers`, `/owner/visits`)
- **Account & Help:** `/auth/sign-in`, `/account/profile`, `/account/consents`, `/notifications`, `/support`.

## 2. Staff Web (`staff-web`)
- **Desktop Persistent Rail + Mobile Field Agenda:**
  - RM / Ops: `Pipeline` (`/pipeline`), `Leads` (`/leads`), `Deals` (`/deals/:id`), `Visits` (`/visits/dispatch`), `Tasks` (`/tasks`)
  - Field Executive (mobile-first): `Today` (`/field/today`), `Visits` (`/field/visits/:id`), `Custody` (`/field/custody`)
  - Verification / Advocate: `Reviews` (`/reviews`), `Moderation` (`/moderation`), `Legal` (`/legal`)
  - Finance / Support / Admin: `Finance` (`/finance`), `Support` (`/support`), `Trust` (`/trust`), `Reports` (`/reports`), `Admin` (`/admin/config`, `/admin/users`, `/admin/audit`, `/admin/integrations`)
