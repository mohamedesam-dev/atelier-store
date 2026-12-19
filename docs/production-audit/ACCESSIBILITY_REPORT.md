# Accessibility and responsive evidence

## What passed

The production browser run recorded zero violations from the selected axe-core 4.14.1 WCAG A and AA tags on ten Chrome route samples at 390px. The baseline also returned zero on its six sampled routes. This tool did not flag the broken destinations or the observed collection overflow. Automated results cover a subset of WCAG.

Playwright measured document width at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 CSS pixels. Ten routes in each of Chrome, Firefox and WebKit yielded 300 checks without horizontal overflow. Images were explicitly decoded at 390 and 1440. Keyboard Enter and Escape, search, sign-in and registration, bag actions and footer disclosure behavior passed in the three tested engines.

## Changes and visual inspection

* The [original Men page](screenshots/before-chromium-collections-men-390.jpg) captured a 576px document in a 390px viewport. Its photo extended 186px beyond the header. The [corrected page](screenshots/after-chromium-collections-men-390.jpg) aligns the photo with the viewport.
* The [desktop product detail](screenshots/after-chromium-products-leather-biker-jacket-1440.jpg) preserves the two-column photo and information layout, clear purchase control and related items. The [mobile home](screenshots/after-chromium-home-390.jpg) retains the original photography, typography and stacked actions.
* The menu now supports keyboard dismissal, closes on navigation, handles focus loss in WebKit and exposes account and search below the desktop breakpoint. The skip target is focusable. Status messages announce bag and form changes. Form borders, secondary text and image overlays have stronger contrast. Product fallbacks keep images paired with their own alt text.
* The screenshots folder contains 12 baseline captures and 32 final captures. Representative images were visually inspected. Width checks are automated, with no claim that each possible state was visually inspected.

## NOT VERIFIED

No formal WCAG 2.2 AA conformance claim. A human review is still needed for screen reader output and focus order, zoom and reflow, forced colors, touch devices, image-dependent contrast, text spacing, translations, and the accessibility of future checkout and recovery screens.
