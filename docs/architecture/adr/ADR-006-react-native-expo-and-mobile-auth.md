# ADR-006: React Native (Expo) Mobile App & Standards-Based Native Authentication

- **Status:** Accepted (BRD V3.0 `V3-03`, `V3-04`, `V3-06`)
- **Date:** 2026-12-30
- **Context:** JioGhar BRD V3.0 mandates a joint MVP launch across Angular consumer web, Angular staff web, and a native Android/iOS mobile app sharing one `.NET 10` backend and PostgreSQL database.
- **Decision:**
  1. **Mobile Stack:** Create `apps/jioghar-mobile/` using **Expo SDK 58** (`~58.1.5`, React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3` strict), **Expo Router** (`~58.1.2`), **TanStack Query**, **React Hook Form + Zod**, and **Expo SecureStore**. No WebView/Capacitor wrapper.
  2. **Native Public-Client Authentication (`V3-06`):**
     - Web continues using `HttpOnly` `SameSite=Strict` cookies + CSRF.
     - Native mobile uses first-party OTP verification exchanged for a **short-lived JWT access token (in memory only)** and a **rotating opaque refresh token** stored in **Expo SecureStore** (Android Keystore / iOS Keychain) and **SHA-256 hashed server-side** (`identity.mobile_refresh_tokens`) with reuse detection and token-family revocation on replay, logout, or account restriction.
- **Consequences:** Zero embedded client secrets in the mobile binary, full revocation parity with web sessions, and shared backend resource-based authorization across all 3 clients.
