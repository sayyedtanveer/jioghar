# JioGhar — UX Acceptance Criteria (`NFR-004`, `BFR-057`)

Every screen and vertical slice must pass:
1. **No Dead Controls:** Every primary button invokes a real API or navigation action.
2. **All 10 UI States Implemented:** Loading skeleton, Empty state with next action, Field-level invalid input + summary, Recoverable failure with draft preserved, Offline banner (no fake offline success), Permission denied (no data leak), Pending external response, Stale/conflict (`412`) reload prompt, Destructive confirmation, Success with next step.
3. **Mobile Usability (`320px`, `390px`):** Zero horizontal overflow in forms, zero clipped sticky buttons, `44×44px` touch targets.
4. **Accessibility (WCAG 2.2 AA):** Keyboard-only navigation, visible focus ring, dialog focus trap & restore, `aria-live` error announcements, color + icon + text for all statuses.
5. **Privacy & Security:** No `localStorage` tokens, no cached private documents in service worker, masked contact numbers unless granted.
