# JioGhar runtime localization guide (31 December 2026)

## Locale contract

* English (en-IN) is the default; Hinglish (hi-Latn-IN) and Marathi (mr-IN) are user-selectable.
* Shared semantic UI keys live in utilities/src/lib/locale-messages.ts (Angular) and src/shared/ui/locale-messages.ts (native). Keep the files identical; the contract test checks parity and parameters.
* Angular LocaleService uses signals, document language and localStorage key jioghar.ui.language, never authentication or transaction storage. Both applications expose LanguageSelectorComponent.
* Native useI18n uses an external store and Expo SecureStore for the language preference only. It restores on boot without changing navigation or auth, and does not replace the customer query cache. A language change during preference restoration wins.
* Use t('namespace.key', parameters) for static interface wording; use localizeLabel only for known UI labels or controlled projected states. Never pass owner-entered title, address, document body, customer notes, personal names, or raw server messages for automatic translation. Keep API enum/code values and form values invariant.
* Keep money in paise, displayed with Indian grouping and INR; use IST and retain the legal date/time value. Required accessibility labels and recovery text must be localized as well.
* Legal, consent, financial and contractual authoritative text must be approved by appropriate reviewers; do not mechanically translate such text or silently treat explanations as the authoritative version.

## Current coverage and limitations

416 shared three-way entries, with source-level literal key checking. Integrated labels on Angular Consumer/Staff shell and reviewed static controls/templates, native tab/root picker, native discovery, and reviewed static UI across 32 additional native files. This is **partial coverage**, not a full multilingual acceptance: remaining dynamic statuses, compound sentences, API ProblemDetails, metadata, legally controlled content, form errors, journey messages, push/SMS/email and some native menu items must be inventoried and approved. Unknown static keys are tracked and show a localized unavailable-text fallback; unrecognized controlled labels are unchanged pending mappings.

## Test / approval procedure

1. In each application, open an active form/filter and set draft values. Switch all three choices without navigation; verify same route, selected options, auth, scroll and pending async state. Re-open/relaunch to verify local preference.
2. Check all screen variants, keyboard focus, text scaling, 390px and 1440px reference viewports, Marathi wrapping, native sheet/back gesture and screen-reader announcements. Verify network payloads remain the same. Compare screenshots to the supplied reference kit.
3. Confirm developer/owner approves each language's wording and reference match; only then mark Accepted. Legal and outbound-content approvals separately recorded.
4. Local checks: Angular strict compiler, Node localization contract and existing contract tests; native TypeScript and Jest. Runtime browser/device and actual API state also required.

No account-level language sync or localized server delivery is currently claimed.

## 31 December 2026 - Account-language/catalogue and gallery follow-up
628 identical shared keys now. Stable account language protocol uses server en / hi-latn / mr mapped to UI en-IN / hi-Latn-IN / mr-IN. Existing authenticated GET /identity/language establishes remote preference; explicit later choice updates immediately and writes PUT, serialized per session, with strict GET read-back and explicit retry after mismatch/failure. Ignore stale responses after account change; no automatic server mutation for anonymous preference. Server catalogue must return requested language, valid supported languages and bounded dictionaries for filters/matchingReasons/errorCodes/servicePlans. Only known stable codes may be projected onto localized UI text; fallback is local reviewed wording. Language-specific attribute metadata fetch is independent of search form state. Account language persistence and SQL 0047-dependent localized attributes remain live-validation pending. Never automatically send notification/SMS or translate binding legal documents. Partial static/dynamic coverage requires owner language review and exhaustive screen-level audit; no acceptance inferred.
