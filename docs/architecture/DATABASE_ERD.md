# JioGhar — Logical Database ERD (Core Aggregates)

```mermaid
erDiagram
    USERS ||--o{ ROLE_GRANTS : has
    USERS ||--o{ CONSENT_RECORDS : grants
    USERS ||--o{ SESSIONS : owns
    PROPERTIES ||--o{ PROPERTY_PARTIES : involves
    PROPERTIES ||--o{ LISTINGS : has
    LISTINGS ||--o{ LISTING_REVISIONS : versions
    LISTINGS ||--o{ MANDATES : governed_by
    LISTINGS ||--o{ VISITS : schedules
    LISTINGS ||--o{ OFFERS : receives
    OFFERS ||--o{ OFFER_REVISIONS : versions
    OFFERS ||--o| DEALS : creates
    DEALS ||--o{ CHECKLIST_INSTANCES : instantiates
    CHECKLIST_INSTANCES ||--o{ REQUIREMENT_INSTANCES : contains
    REQUIREMENT_INSTANCES ||--o{ DOCUMENT_VERSIONS : satisfied_by
    DOCUMENT_VERSIONS ||--o{ DOCUMENT_REVIEWS : reviewed_by
    DOCUMENT_VERSIONS ||--o{ ACCESS_GRANTS : shared_via
    DEALS ||--o{ INVOICES : bills
    INVOICES ||--o{ PAYMENT_ORDERS : collects
    DEALS ||--o{ EXTERNAL_FUNDS_RECORDS : tracks
```
