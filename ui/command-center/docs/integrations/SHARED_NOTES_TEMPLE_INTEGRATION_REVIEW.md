# MysticOS Ghi Chú Chung — Temple Integration Review

- Status: Read-only repository review; design findings only
- Date: 2026-11-18
- Branch: `main`
- Scope: active Temple composition, pointer ownership, existing visual tokens and test coverage
- Related: [UX/UI Specification](./SHARED_NOTES_UI_UX_SPEC.md), [Implementation Plan](./SHARED_NOTES_IMPLEMENTATION_PLAN.md)

## 1. Source files inspected on main

| File | Observed blob SHA |
|---|---|
| `src/ui/mystic-space/layout/SpatialTempleShellSurface.tsx` | `dacc61bf168c671023d18045f95c255e80578759` |
| `src/ui/mystic-space/layout/MysticOSSpatialCompositionRoot.tsx` | `7774cd2a09569ffbee7724449a7228d740977437` |
| `src/ui/mystic-space/layout/MysticOSWorldComposition.tsx` | `306fe2e70b84bd2c9a9b5408420f13e95f26e30b` |
| `src/ui/mystic-space/layout/__tests__/SpatialTempleShellSurface.test.tsx` | `02c8baca6bfef828e08a89cc47fa206138b7105c` |
| `src/design/tokens/colors.ts` | `ece44767e18f978bab6090a84263ab47f874ca8c` |
| `src/design/tokens/spacing.ts` | `66d140b2285ff4f4daefeb5865f111f2e7a57b49` |
| `src/design/theme/ThemeProvider.tsx` | empty file at inspected revision |
| `src/design/theme/useTheme.ts` | empty file at inspected revision |
| `src/design/tokens/typography.ts` | empty file at inspected revision |
| `src/design/tokens/shadows.ts` | empty file at inspected revision |
| `src/index.css` | `2a3a121bf805cc9e6d23ebf68c55654737f8c15a` |
| `src/App.css` | `ef29af7c39e7b723904802c2ec038fdb23e766f8` |

The review is a source inspection only. No application was launched and no visual/browser test was run.

## 2. Confirmed composition and pointer ownership

Current mounted path:

```text
App
  -> MysticOSSpatialCompositionRoot
      -> MysticOSWorldComposition
          -> TempleRealSurfaceActivation
              -> SpatialTempleShellSurface (only while Temple placement is visible)
                  -> command surface layer
                  -> Council consultation layer
```

Findings:
- `MysticOSSpatialCompositionRoot` lazy-loads the Temple shell and mounts it only when a visible Temple placement exists.
- `MysticOSWorldComposition` deliberately does not render a second Temple shell.
- `SpatialTempleShellSurface` is the owner of the active command and Council consultation layers.
- The outer spatial shell and command layer use `pointerEvents: none`.
- The Council consultation layer opts into `pointerEvents: auto`, uses `zIndex: 30`, and is placed at `top: 84px; right: 24px`.
- Existing test coverage asserts the command layer remains pointer-transparent and the Council layer remains interactive at its current z-index and position.

### Integration decision recommended

Add the Ghi Chú Chung launcher and overlay as sibling descendants owned by `SpatialTempleShellSurface`. Do not put the feature inside `MysticCommandSurface`, do not render another Temple shell, and do not change the pointer behavior of the outer shell or existing command/Council layers.

The launcher and overlay must explicitly opt into pointer interaction. When the overlay is closed, its backdrop and full-screen hit target must be unmounted or non-interactive; it must not intercept Reality Canvas input.

The exact launcher anchor is not proven by source inspection alone. It must be visually checked against the actual Temple runtime and the existing command header before implementation. Avoid the Council panel's current top-right footprint. Do not assume a legacy Sidebar is available.

## 3. Existing design-token findings

The active token modules inspected are currently minimal:

```ts
export const Colors = {
  background: "#050816",
  surface: "#0E1324",
  primary: "#6AF0FF",
  secondary: "#7A5CFF",
  success: "#00E676",
  warning: "#FFC107",
  danger: "#FF5252",
  text: "#F5F7FA",
};
```

```ts
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};
```

The theme provider/hooks, typography token module and shadow token module are empty at the inspected revision. Therefore:
- Reuse the existing color and spacing values as the starting palette.
- Do not claim that a complete centralized theme provider, typography scale, shadow system or reusable glass-surface primitive already exists.
- Use feature-scoped styles and explicit CSS variables/classes for Ghi Chú Chung until a real shared theme contract exists.
- Do not expand global `index.css` or `App.css` for feature-only styling.

## 4. Global CSS considerations

- `App.css` establishes the active dark application canvas and sets `html`, `body` and `#root` to full width/height.
- `index.css` also contains generic root, heading, typography and light/dark system-color rules.
- Because these styles are global, Ghi Chú Chung should scope selectors beneath a unique feature root (for example, `.shared-notes-overlay`) and avoid unscoped `h1`, `button`, `input`, `textarea` or `* ` overrides.
- The overlay should explicitly set its own typography, foreground/background, color-scheme, box sizing and focus styles so the generic global styles do not make the editor inconsistent.

## 5. Overlay layering proposal

Proposed stacking inside the existing Temple shell (final numeric values to be checked against the full runtime):
1. Existing command surface remains unchanged.
2. Existing Council consultation remains unchanged while the notes overlay is closed.
3. Launcher is a small, dedicated interactive control, with a hit area limited to the control itself.
4. When open, the notes overlay is a sibling full-screen layer with a clearly defined higher stacking context and `pointerEvents: auto`.
5. The overlay backdrop, dialog/workspace and all controls are owned by the feature; close removes the blocking layer and returns focus to the launcher.

While open, the overlay intentionally owns pointer and keyboard interaction. While closed, it must not own the full-screen pointer area. The feature must not modify Reality Canvas camera/orbit handlers.

## 6. Accessibility, motion and failure behavior

Implementation requirements:
- Use a semantic dialog or equivalent accessible full-screen application surface with an accessible title.
- Move focus into the overlay on open; contain focus while modal; return focus to the launcher on close.
- Support Escape when no confirmation or destructive flow is active.
- Respect `prefers-reduced-motion`; avoid requiring Framer Motion if a small CSS transition is sufficient.
- Keep open/close transitions around 140–220 ms and animate opacity/transform only.
- Provide a visible lazy-load fallback and an error boundary/failure state; failure must not unmount the existing command or Council surfaces.
- Ensure keyboard interaction works even if pointer events are disabled on ancestor layers.

## 7. Required regression tests before implementation is considered complete

Extend the existing Temple-shell test suite to verify:
- Outer shell remains `pointerEvents: none`.
- Command layer remains `pointerEvents: none`.
- Council layer retains its current position, z-index and `pointerEvents: auto`.
- Launcher is interactive without making the entire shell interactive.
- Closed overlay does not intercept pointer input.
- Open overlay covers the intended viewport and owns interaction.
- Closing restores focus to the launcher and does not reset underlying mounted surfaces.
- Reduced-motion mode disables nonessential transforms.
- Lazy-load failure leaves the command and Council layers available.

These are proposed tests; none were executed in this read-only review.

## 8. Remaining design decisions before coding

1. Confirm the launcher anchor visually in the actual Temple runtime, ensuring no overlap with the command header or Council consultation.
2. Confirm whether the desktop overlay uses a three-column layout at the target resolution and define the collapse breakpoint from the actual app viewport.
3. Confirm minimum supported viewport dimensions and browser zoom behavior.
4. Decide the exact focus-entry target and close behavior for dirty-but-locally-saved notes.
5. Review the feature-local palette against an actual runtime screenshot; current source inspection cannot establish the final visual appearance.

## 9. Scope and safety boundary

This review does not authorize source-code changes, Cloudflare Worker/D1 creation, deployment, production service startup, real-data use or changes to security decisions. It records a recommended integration strategy and test requirements only.
