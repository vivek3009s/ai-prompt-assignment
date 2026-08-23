# Project Instructions

These rules apply to the settings form in this repository. Follow them when changing `index.html`, `app.js`, `settings.js`, or related tests.

## Forms and accessibility

- Every form control (`input`, `select`, `textarea`) must have a matching `id` and a `<label for="...">` that uses that same `id`. Do not rely on wrapping text in a `<label>` without `for`/`id`.
- Theme radios and notification checkboxes must each have their own `id` and a corresponding `for` on the label.
- When a field is invalid, set `aria-invalid="true"` on that control. When it is valid, set `aria-invalid="false"`.
- Each validated field must point at its error element with `aria-describedby` (for example, `#displayName` → `displayName-error`, `#email` → `email-error`).
- Validation error text must live in that described-by element, not only in a page-level status line.

## Settings persistence

- Run `validateSettings` (or equivalent) before any write to `localStorage`.
- Call `localStorage.setItem` only when validation returns `valid: true`. Invalid display name, empty email, or malformed email must not be stored under `app-settings`.
- Failed validation must `preventDefault` on submit and return without writing storage.
- Reset may remove the stored record and restore defaults; it must not write an invalid payload.

## Status and keyboard focus

- After Save, show a user-visible status in `#status` for success (`Settings saved.` with a success class) or error (`Fix the highlighted fields, then try again.` with an error class).
- After Reset, show a user-visible success status (for example, `Settings reset to defaults.`).
- Do not save or reset without updating `#status`. An empty status after a user action is not acceptable.
- Text inputs, selects, radios, checkboxes, and buttons must have a visible `:focus-visible` outline (or equivalent) so keyboard focus is obvious.
