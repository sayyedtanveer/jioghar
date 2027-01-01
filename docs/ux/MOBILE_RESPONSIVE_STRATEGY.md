# JioGhar — Mobile-First Responsive Strategy

- **Target Viewports:** `320px`, `360px`, `390px`, `430px` (phones); `768px`, `1024px` (tablets); `1280px`, `1440px` (desktops).
- **Zero Horizontal Scroll:** Standard forms and customer journeys must fit cleanly at `320px` and `390px` with `16px–20px` gutters.
- **Navigation:**
  - `consumer-web`: Fixed 4-item bottom navigation bar on `<768px` (`Discover`, `Saved`, `Visits`, `Workspace`) with safe-area padding (`env(safe-area-inset-bottom)`); top bar on `>=768px`.
  - `staff-web`: Persistent collapsible rail on `>=1024px`; mobile agenda & bottom sheet for Field Executives.
- **Tables -> Cards:** Data tables transform into labeled key-value cards below `768px`.
- **Filter Sheets & Dialogs:** Search filters open as full-screen/bottom sheets on mobile; wizards use sticky bottom primary action bars that do not overlap form inputs when the virtual keyboard opens.
- **Touch Targets:** Minimum `44×44px` hit area on all interactive controls (`BFR-057`).
