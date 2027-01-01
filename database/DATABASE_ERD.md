# JioGhar — Database ERD (Module-Owned Schemas)

```mermaid
erDiagram
    CONFIGURATION_SERVICE_ZONES { uuid id PK }
    CONFIGURATION_COMPANY_COMPLIANCE { uuid id PK }
    IDENTITY_USERS { uuid id PK }
    IDENTITY_ROLE_GRANTS { uuid id PK }
    IDENTITY_CONSENTS { uuid id PK }
    IDENTITY_AUDIT_EVENTS { uuid id PK }
    IDENTITY_OTP_CHALLENGES { uuid id PK }
    IDENTITY_MOBILE_REFRESH_TOKENS { uuid id PK }
    CATALOGUE_PROPERTIES { uuid id PK }
    CATALOGUE_LISTINGS { uuid id PK }
    VERIFICATION_BROKER_RISK_CASES { uuid id PK }
    CRM_LEADS { uuid id PK }
    VISITS_VISITS { uuid id PK }
    DOCUMENTS_DOCUMENT_VERSIONS { uuid id PK }
    DEALS_OFFERS { uuid id PK }
    DEALS_DEALS { uuid id PK }
    BILLING_INVOICES { uuid id PK }
    SUPPORT_TICKETS { uuid id PK }

    IDENTITY_USERS ||--o{ IDENTITY_ROLE_GRANTS : has
    IDENTITY_USERS ||--o{ IDENTITY_CONSENTS : grants
    CATALOGUE_PROPERTIES ||--o{ CATALOGUE_LISTINGS : lists
    DEALS_OFFERS ||--o| DEALS_DEALS : creates
```
