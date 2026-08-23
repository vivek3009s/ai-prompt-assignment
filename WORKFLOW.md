# Prompt-quality comparison: settings form

This note compares two implementations of the same settings page in `ai-prompt-assignment`. Round 1 used the vague prompt “Build a settings form.” Round 2 used a detailed prompt with requirements, constraints, planning, implementation, testing, and verification. The git diff from `round-1-vague` to `round-2-precise` is **7 files changed, 385 insertions, and 113 deletions**. Elapsed time was not formally recorded in git history, so this write-up does not invent timings.

## What changed

Round 1 already shipped a working, dependency-free page (`index.html`, `styles.css`, `app.js`) with display name, email, time zone, light/dark/system theme, notification checkboxes, Save/Reset, `localStorage`, and client-side validation. Round 2 did not start over. It split storage and validation into `settings.js`, switched `app.js` to an ES module, added `package.json` with `"type": "module"` and a `node --test` script, and added `tests/settings.test.js`. Markup gained an empty state, explicit `for`/`id` labels, `aria-describedby`, `aria-invalid`, themed radio `id`s, and a mobile breakpoint that stacks the action buttons. CSS added invalid borders, `focus-visible` on radios and checkboxes, and success/error status classes (`.success` instead of Round 1’s `.ok`).

## Correctness, validation, and edge cases

Both branches block native submit with `novalidate` and `preventDefault`, require a non-empty display name, check email format, and persist only after validation. Round 2 made that contract testable: `saveSettings` returns without writing when invalid, `loadSettings` reports an empty record, and `resetSettings` removes `app-settings` and returns `getDefaults()`. Round 1 mixed DOM wiring with that logic, so the same paths could only be checked by hand. A remaining gap in both branches is that time zone is marked `aria-required="true"` in Round 2 but is still not validated in `validateSettings`; the language field also remains even though the Round 2 prompt did not ask for it.

## Accessibility and review

Round 1 wrapped inputs in `<label>` but did not wire errors to fields or set `aria-invalid`. Theme radios had no `id`s. Focus styles missed radios and checkboxes. Round 2 addressed those points and added an empty banner plus live status. During the Round 2 accessibility review, error containers were first given `role="alert"` while they were always in the DOM and often empty. Persistent empty alerts can produce noisy or confusing screen-reader output. That was a real assistant mistake; the review pass replaced `role="alert"` with `aria-live="polite"` on `#displayName-error` and `#email-error`. Review effort was therefore higher in Round 2, but it was aimed at named gaps rather than rediscovering the whole form.

## Testing and which approach was better

Round 1 had no automated tests. Round 2 added `tests/settings.test.js`; **9 tests passed with 0 failures**, covering required fields, bad email, no write on invalid save, restore, empty defaults, and reset. Round 2 was the better approach for this project because the precise prompt forced planning, extraction of `settings.js`, and a verification step the vague prompt never asked for. The feature set was already close after Round 1; the detailed prompt is what turned assumptions into checkable behavior and caught the empty-alert accessibility error before calling the work done.
