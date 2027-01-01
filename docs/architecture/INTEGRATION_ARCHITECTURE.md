# JioGhar — Integration Architecture

Every external dependency sits behind an explicit adapter interface with test/live mode separation, circuit/retry policies, and a documented manual fallback:

| Integration | Adapter Boundary | Failure / Manual Fallback |
|---|---|---|
| **Identity / KYC** | `IIdentityVerificationProvider` | Pending verification task + alternate lawful evidence manual review |
| **Payment Gateway (Razorpay)** | `IPaymentGatewayAdapter` | Raw-body HMAC webhook verification, `x-razorpay-event-id` dedupe, status lookup before retry |
| **Messaging (WhatsApp / SMS / Email)** | `INotificationChannelAdapter` | In-app notification remains authoritative; failed external delivery creates RM follow-up task |
| **Maps / Geocoding** | `IGeocodingProvider` | Approximate public pin only; manual locality correction + list view usable if maps fail |
| **Malware Scanning** | `IMalwareScanner` | Fail-closed (`Quarantined` / `ScanPending`); never serve unscanned files |
| **Object Storage** | `IPrivateObjectStore` | Private bucket with 60s signed URLs; local disk/Azurite in dev only (blocked in prod) |
