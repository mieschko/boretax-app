# Google login: design

## Intent
Staff log in with their Google Workspace account (`@boretax.com`). Access stays invite-only: the admin adds each person and sets the role.

## Goals
- Button "Zaloguj się przez Google" on the login page. Account picker limited with `hd: 'boretax.com'`.
- After Google sign-in, access needs both: a verified email in `ALLOWED_GOOGLE_DOMAINS` (`boretax.com`), and a `users/{uid}` document (added by the admin).
- No access: delete the new Firebase account (only when it was just created), sign out, show "Nie masz dostępu do aplikacji. Poproś administratora o dodanie konta."
- Email/password login also needs `users/{uid}`. A session without the document signs out (fixes the endless "Sprawdzanie logowania…").
- `firestore.rules` in the repo: data only for members; Google members only from allowed domains; delete only for admin.

## Non-goals
- No change to the add-user form (admin still sets a password).
- No enforcement of the `readonly` role.

## Approaches
1. Invite-only + domain check in app and rules (picked by the user).
2. Domain only, auto-create accounts. Rejected: the admin must set the role.
3. Any Google account. Rejected: data of clients.

## Constraints
- Firebase "one account per email" linking must be on, so Google sign-in keeps the uid of the account the admin made.
- The domain list exists in two places (`access.ts`, `firestore.rules`). Both must change together.
- Current Firestore rules were not available. The new rules are written from the code.
