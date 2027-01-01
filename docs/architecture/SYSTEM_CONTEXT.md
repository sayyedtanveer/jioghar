# JioGhar — System Context

```mermaid
flowchart LR
    Guest["Guest Visitor"] -->|Browse public listings| JG["JioGhar Platform"]
    Owner["Owner / Co-owner / Rep"] -->|List property, upload docs, approve offers| JG
    Buyer["Buyer / Tenant"] -->|Search, enquire, visit, offer, track deal| JG
    Staff["Internal Staff\n(RM, Verifier, Field, Finance, Support, Ops, Admin)"] -->|Operate queues, reviews, visits, billing| JG
    Specialist["External Specialist\n(Advocate, CA/Tax, Lender)"] -->|Scoped case review & findings| JG

    JG -->|KYC verification| KYC["Identity / KYC Provider"]
    JG -->|Service fee checkout & webhooks| PGW["Payment Gateway (Razorpay)"]
    JG -->|Transactional alerts| MSG["WhatsApp / SMS / Email"]
    JG -->|Geocoding & approximate pins| MAPS["Maps / Geocoding Provider"]
    JG -->|Private encrypted storage| OBJ["Private Object Storage"]
    JG -->|Malware scanning| AV["Malware Scanner"]
```

## Key Context Boundaries
- **Geography:** Mumbai initial launch; Thane / Navi Mumbai / MMR enabled independently via `Configuration` service zones.
- **Time & Money:** Storage in UTC (`DateOnly` for legal milestones), display in IST (`Asia/Kolkata`). Currency in integer **paise** (`INR`).
- **Regulatory:** DPDP privacy controls, Maharashtra Rent Control Act s.55, Mumbai Police tenant information submission (never "Police NOC"), Income-tax Act 2025 Form 141 effective-dated rules.
