# JioGhar — Security Architecture

## 1. Authentication & Session Strategy
```mermaid
sequenceDiagram
    participant U as Browser (Consumer / Staff)
    participant API as JioGhar.Api
    participant DB as PostgreSQL (identity)

    U->>API: POST /api/v1/auth/otp/challenge (mobile/email)
    API->>DB: Store hashed OTP + rate-limit window
    API-->>U: 202 Accepted (masked target, expiry)
    U->>API: POST /api/v1/auth/otp/verify
    API->>DB: Validate OTP, create Session record
    API-->>U: 200 OK + HttpOnly Secure SameSite=Strict Cookie + CSRF Token
    U->>API: Mutation + Cookie + X-CSRF-Token header
    API->>API: Validate Cookie, Session Revocation, CSRF, Resource AuthZ
```
- **No `localStorage` tokens:** Browser sessions use `HttpOnly`, `Secure`, `SameSite=Strict` cookies with CSRF protection.
- **Staff MFA & Step-Up:** Staff logins require MFA; privileged role grants, bulk exports, refund approvals, and emergency access require recent step-up auth.
- **Immediate Revocation:** Offboarding or account restriction revokes active sessions and checks revocation on privileged endpoints.

## 2. Resource-Based Authorization & Data Protection
- Every endpoint enforces `IAuthorizationHandler` checking: authenticated identity + role + ownership/assignment/branch/service-zone + consent/grant + business state.
- **No Admin Bypass:** Administrators cannot waive legal gates, self-approve documents, or delete financial records.
- **Document Security:** Private object storage; upload to quarantine -> malware scan -> private vault; 60-second max signed URLs; no raw Aadhaar/PAN in general CRM tables or logs; public listings hide exact flat numbers and private coordinates.
