# JioGhar — Navigation Map

```mermaid
flowchart TD
    Landing["UX-001 Discovery Landing"] --> Search["UX-002 Search Results"]
    Search --> Map["UX-003 Map View"]
    Search --> Detail["UX-004 Property Detail"]
    Detail --> Gallery["UX-005 Gallery"]
    Detail --> Compare["UX-007 Compare"]
    Detail --> Auth{"Authenticated?"}
    Auth -->|No| SignIn["UX-008 Sign In / OTP\n(preserves returnUrl)"]
    SignIn --> VisitReq["UX-011 Visit Request"]
    Auth -->|Yes| VisitReq
    VisitReq --> MyVisits["UX-012 My Visits"]
    Detail --> OfferNew["UX-014 Offer Composer"]
    OfferNew --> DealWS["UX-016 Buyer Deal Workspace"]
    DealWS --> DocRoom["UX-017 Buyer Doc Room"]
    DealWS --> Handover["UX-020 Registration & Handover"]
```
