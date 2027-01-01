# JioGhar — Frontend Coding Standards (Angular / TypeScript Strict)

1. **Strict Mode:** `"strict": true`, `"noImplicitAny": true`, `"strictTemplates": true` in `tsconfig.json`.
2. **Standalone & Lazy:** All components are `standalone: true`; all feature routes use `loadComponent` / `loadChildren`. No `NgModules`.
3. **Signals + RxJS:** Use `signal()` / `computed()` for component and feature state; use `takeUntilDestroyed()` for RxJS subscriptions; never nest `.subscribe()` calls.
4. **Separation of Concerns:** Presentation components receive `@Input()`/`input()` and emit `output()`. Only `data-access` services call `api-client`.
5. **Accessibility & Mobile:** Semantic HTML, `44×44px` minimum touch targets, `aria-describedby` for form errors, zero horizontal scroll at `390px`.
6. **Security:** Zero `localStorage` tokens, zero offline caching of private documents or authenticated API responses.
