# 001 — Fix the AI label tooltip's hover motion

- **Status**: DONE (applied to `content/nerd-tea-project`; frame probe shows no jump on hover-out)
- **Commit**: 5e4b5c2
- **Severity**: HIGH
- **Category**: Easing & duration (merged with Interruptibility, Physicality & origin, Accessibility, Cohesion & tokens — every finding sits on one class string)
- **Estimated scope**: 2 files, 2 edits (one class string, one token line)

## Problem

The post header shows an AI label ("Written with AI assistance" or
"Summarised by AI") with a tooltip that opens on hover or focus. It is
rendered by `src/components/post/PostMetadata.astro`, used on every post
(`src/layouts/PostLayout.astro`) and every project page
(`src/pages/projects/[slug].astro`). The tooltip's motion has five faults,
all in one class string:

```astro
<!-- src/components/post/PostMetadata.astro:89-93 — current -->
<span
  id="llm-assisted-note"
  role="tooltip"
  class="bg-popover text-popover-foreground border-border pointer-events-none invisible absolute left-0 top-full z-10 mt-2 w-80 max-w-[85vw] translate-y-1 rounded-[5px] border p-4 text-[13px] leading-relaxed opacity-0 shadow-lg transition-[opacity,transform,visibility] delay-100 duration-150 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus:visible group-focus:translate-y-0 group-focus:opacity-100 motion-reduce:transition-none"
>
```

1. **The slide never animates, and on hover-out the tooltip visibly jumps
   4px down (HIGH).** This is Tailwind v4: `translate-y-1` sets the CSS
   `translate` property, not `transform`. The compiled CSS proves it:
   `.translate-y-1{--tw-translate-y:calc(var(--spacing)*1);translate:var(--tw-translate-x)var(--tw-translate-y)}`.
   The transition lists `opacity,transform,visibility`, so `translate`
   changes instantly. On hover-in the jump is hidden (opacity 0). On
   hover-out the box drops 4px at once while still fully opaque, then waits
   100ms, then fades.
2. **Weak, generic easing on an entrance (MEDIUM).** No easing class is
   set, so it falls back to Tailwind's default
   `--default-transition-timing-function: cubic-bezier(.4,0,.2,1)`. An
   entering or exiting element should use a strong ease-out:
   `cubic-bezier(0.23, 1, 0.32, 1)`.
3. **Symmetric timing: the hide waits too (MEDIUM).** `delay-100` and
   `duration-150` apply in both directions. The 100ms delay is right for
   showing on hover, because it stops the tooltip flashing when the pointer
   only crosses the label. Hiding should respond at once and faster.
   Keyboard focus is deliberate, so it needs no delay either.
4. **No origin; it doesn't come from its trigger (LOW).** It only rises.
   A tooltip should grow out of the spot it points from: the arrow at
   `left-5` (1.25rem) with `size-2` (0.5rem) has its tip at
   `1.5rem 0` of the tooltip box.
5. **Reduced motion removes the fade as well (MEDIUM).**
   `motion-reduce:transition-none` makes the tooltip pop in and out. Under
   reduced motion, drop the movement (translate, scale) but keep the
   opacity fade.

## Target

One easing token, then the tooltip's class string with these motion values:

| State | Transition properties | Duration | Delay | Easing |
| --- | --- | --- | --- | --- |
| Showing on hover | opacity, translate, scale, visibility | 150ms | 100ms | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Showing on keyboard focus | same | 150ms | 0ms | same |
| Hiding | same | 100ms | 0ms | same |

- Rest state: `opacity: 0`, `translate: 0 0.25rem` (`translate-y-1`),
  `scale: 0.97`, `transform-origin: 1.5rem 0`, `visibility: hidden`.
- Open state: `opacity: 1`, `translate: 0 0`, `scale: 1`, `visibility: visible`.
- `prefers-reduced-motion: reduce`: rest state has `translate: 0 0` and
  `scale: 1`, so only opacity and visibility change; the fade stays.

```css
/* target token, in src/styles/globals.css inside the existing `@theme inline { … }` block */
--ease-out-strong: cubic-bezier(0.23, 1, 0.32, 1);
```

```astro
<!-- target: src/components/post/PostMetadata.astro, the tooltip's class string -->
class="bg-popover text-popover-foreground border-border pointer-events-none invisible absolute left-0 top-full z-10 mt-2 w-80 max-w-[85vw] origin-[1.5rem_0] translate-y-1 scale-[0.97] rounded-[5px] border p-4 text-[13px] leading-relaxed opacity-0 shadow-lg transition-[opacity,translate,scale,visibility] duration-100 ease-out-strong group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-hover:delay-100 group-hover:duration-150 group-focus:visible group-focus:translate-y-0 group-focus:scale-100 group-focus:opacity-100 group-focus:duration-150 motion-reduce:translate-y-0 motion-reduce:scale-100"
```

Why each piece works in Tailwind v4:

- `transition-[opacity,translate,scale,visibility]`: v4's `translate-*` and
  `scale-*` utilities set the individual `translate` and `scale`
  properties, so those names must be in the list. `transform` is unused
  here and is dropped.
- A transition uses the timing of the state it moves *to*. So the base
  `duration-100` (no delay) applies when hiding, and
  `group-hover:delay-100 group-hover:duration-150` applies when showing on
  hover. `group-focus:duration-150` with no delay applies when showing on
  focus.
- `transform-origin` also applies to the individual `scale` property;
  `origin-[1.5rem_0]` compiles to `transform-origin: 1.5rem 0`.
- `ease-out-strong` is generated from the `--ease-out-strong` theme token.
  It sets `--tw-ease`, which the arbitrary `transition-[…]` utility reads.
- `group-hover:` in v4 is already wrapped in `@media (hover: hover)`, so
  touch screens get no false hover. A tap focuses the label (it has
  `tabindex="0"`), and `group-focus:` opens the tooltip.

## Repo conventions to follow

- Styling is Tailwind v4 utilities in the markup; theme tokens live in the
  `@theme inline { … }` block at the top of `src/styles/globals.css`
  (it holds `--color-*`, `--radius-*`, `--animate-accordion-up`). Add the
  easing token there, after `--radius-sm: calc(var(--radius) - 4px);`.
- Colours stay as theme variables; do not touch any colour class.
- Exemplar of a reduced-motion rule in this repo:
  `src/styles/globals.css`, the `link-card` utility's
  `@media (prefers-reduced-motion: reduce)` block (drops the `translate`
  lift, keeps the colour change).

## Steps

1. In `src/styles/globals.css`, inside `@theme inline { … }`, after the line
   `  --radius-sm: calc(var(--radius) - 4px);`, add a blank line and:
   ```css
     /* Strong ease-out for UI entering or leaving (tooltips, popovers) */
     --ease-out-strong: cubic-bezier(0.23, 1, 0.32, 1);
   ```
2. In `src/components/post/PostMetadata.astro`, on the `<span id="llm-assisted-note" role="tooltip" …>`
   element, replace the whole `class="…"` value (shown in **Problem**)
   with the target class string from **Target**, exactly as written.
   Change nothing else in the file.

## Boundaries

- Do NOT touch the trigger `<span … tabindex="0">`, its label underline
  (`group-hover:underline`), the arrow `<span … rotate-45 …>`, the tooltip
  text, or any other element.
- Do NOT change the `link-card` utility, its curve
  `cubic-bezier(0.2, 0.8, 0.2, 1)`, or any other `ease-*`, `duration-*` or
  `transition` in the repo. Consolidating curves is out of scope.
- Do NOT override Tailwind's built-in `--ease-out`; add the new name
  `--ease-out-strong` only.
- Do NOT add dependencies, JavaScript or `@keyframes`.
- Do NOT run `bun run format` on the whole repo; if you format, run
  Prettier on the two edited files only.
- If the current class string does not match the one in **Problem** (drift
  since commit `5e4b5c2`), STOP and report instead of improvising.

## Verification

- **Mechanical**:
  - `bun run test` passes (48 tests at the commit stamp).
  - `bun run build` ends with `Complete!`.
  - In the built CSS (`dist/client/_astro/globals.*.css`) these rules exist:
    - `transition-property:opacity,translate,scale,visibility`
    - an `.ease-out-strong` rule containing `cubic-bezier(.23,1,.32,1)`
    - `.origin-\[1\.5rem_0\]{transform-origin:1.5rem 0}`
  - `grep -n "motion-reduce:transition-none" src/components/post/PostMetadata.astro` finds nothing.
- **Feel check**: run `bun run dev`, open `/posts/mac-dock-lag` (it has
  the "Summarised by AI" label) at a desktop width:
  - Hover the label: after a short beat (~100ms) the tooltip rises 4px and
    grows from 97% out of its arrow in 150ms. It settles fast and never
    overshoots.
  - Move the pointer off: the tooltip fades and sinks back at once in
    100ms, with no wait and **no 4px jump while it is still opaque**.
  - Sweep the pointer across the label quickly: the tooltip does not flash.
  - Hover in and out rapidly: each change continues from where the box
    is (a transition, not a restart).
  - DevTools → Animations panel at 10% playback: `translate`, `scale` and
    `opacity` move together; the scale pivots at the arrow tip (top left),
    not at the centre.
  - Press Tab until the label has focus: the tooltip opens with no delay.
    Press Tab again: it hides in 100ms.
  - DevTools → Rendering → emulate `prefers-reduced-motion: reduce`: the
    tooltip only fades in and out, with no rise and no growth.
  - At 390px wide (device mode, touch): tapping the label opens the
    tooltip; tapping elsewhere closes it.
  - Repeat one hover on a project page, e.g. `/projects/wordle`
    ("Written with AI assistance"), which uses the same component.
- **Done when**: both edits are in, the mechanical checks pass, and the
  hover-out shows no jump at 10% playback.
