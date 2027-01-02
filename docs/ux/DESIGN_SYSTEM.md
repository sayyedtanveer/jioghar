# JioGhar — Design System Tokens (`docs/ux/DESIGN_SYSTEM.md`)

| Token | CSS Variable | Value | Usage |
|---|---|---|---|
| Canvas | `--jg-bg-canvas` | `#F7F7F2` | Application background |
| Surface | `--jg-bg-surface` | `#FFFFFF` | Cards, dialogs, forms |
| Primary Ink | `--jg-text-primary` | `#142D35` | Headings & primary body |
| Secondary Ink | `--jg-text-secondary` | `#52666B` | Supporting labels |
| Primary Action | `--jg-color-primary` | `#136B60` | Primary buttons, active nav |
| Action Hover | `--jg-color-primary-hover` | `#0C5148` | Hover/pressed state |
| Success Surface | `--jg-surface-success` | `#E8F3ED` | Passed checks (with icon+text) |
| Warning Surface / Ink | `--jg-surface-warning` / `--jg-text-warning` | `#FFF6DE` / `#855D13` | Pending / conditional |
| Error Ink | `--jg-text-error` | `#AD3636` | Validation & rejection |
| Brand accent (decorative only) | `--jg-brand-gold` | `#C49B63` | Champagne Gold; edges and ornamental details only |
| Legacy semantic accent | `--jg-color-accent` | `#BD5738` | Existing semantic emphasis, not a brand color |
| Border | `--jg-border-subtle` | `#DCE5DF` | Card separators |
| Control border | `--jg-control-border` | `#758D80` | Input and secondary control boundary, >= 3:1 on white |
| Radii | `--jg-radius-control/card/dialog` | `10px / 16px / 24px` | Consistent hierarchy |
| Spacing | `--jg-space-1..8` | `4, 8, 12, 16, 24, 32, 48, 64px` | Layout & component spacing |

## Approved premium 2027 direction (2 January 2027)
- Brand visual balance: Warm Ivory 60%, Emerald Green 30%, Champagne Gold 10% as a design guide, not a literal allocation. Ink and accessible neutral surfaces remain necessary. The gold token must not communicate state or be used as small text.
- Web: `--jg-type-display` (compact 32–40 px, discovery hero up to 52 px), heading (24/20 px), body 16 px, caption 14 px. Native: `JioGharTypography` display 32, heading 20, body 16, caption 14 in scalable dp/sp. Preserve platform font scaling, multilingual wrapping and existing responsive structures.
- Spacing: `JioGharSpacing` and the compatible `--jg-space-*` aliases. 4/8/16/24/32/48/64 grid; 12px remains a legacy compact layout exception. 44px desktop, 48px mobile target for shared controls, with operating-system safe areas.
- Use opaque surfaces for text-heavy cards/tables; glass on navigation, sticky search and filter panels only, 12px maximum blur and safe opaque fallback. Native uses opaque surfaces and native elevation. Use reduced-motion preferences and retain no-animation fallback.
- Accessible contrast check: primary action white/emerald 6.36:1; muted text on white 6.05:1; control border on white 3.57:1. Gold is exempt only as decoration. Full screen-level accessibility and native device evidence are still required.
- Category photography is illustrative, reused from the existing web assets on native. Real property cards, media, prices, verification evidence, admin metrics and grants remain server-authoritative.
