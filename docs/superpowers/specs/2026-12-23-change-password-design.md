# Change password: design

## Intent
A logged-in user changes the own password from the app.

## Goals
- Menu item "Zmień hasło" in the header for each logged-in user.
- Page `/change-password`: fields "Obecne hasło", "Nowe hasło" (min 6 chars, not equal to current), "Powtórz nowe hasło".
- Reauthenticate with the current password, then `updatePassword`.
- On success: toast "Hasło zmienione", go to `/`. The user stays logged in.
- Polish errors (wrong current password, too many requests, weak password, network).
- `authGuard`: only logged-in users; others go to `/login`.

## Non-goals
- No password change for another user. No email confirmation.

## Approaches
1. Reauthenticate on the same form, then update (picked). One step for the user, no `requires-recent-login` error.
2. Update first, ask for the password only on `requires-recent-login`. Two paths, more states.
3. Send a reset email to the logged-in user. Slower, leaves the app.

## Constraints
- Same style and accessibility pattern as the login page. Errors through `authErrorMessage` with context `change-password`.
