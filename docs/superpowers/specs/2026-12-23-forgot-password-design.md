# Forgot password: design

## Intent
A user who forgot the password must get an email with a link to set a new password. The user starts this from the login page.

## Goals
- A link "Nie pamiętasz hasła?" below the login form.
- A new page `/forgot-password` with one email field and the button "Wyślij link".
- Firebase `sendPasswordResetEmail` sends the email. The Firebase page sets the new password.
- The email language is Polish (`auth.languageCode = 'pl'`).

## Non-goals
- No own backend and no own page for the new password.
- No password change for a logged-in user. No password reset by an admin.

## Anti-goals
- The page must not show if an account exists for an email. After a send, always show the same message.

## Constraints
- Use the current login page style (`.card`, `.field`, `.form-alert`) and the accessibility pattern (`aria-invalid`, `aria-describedby`, `role="alert"`).
- Show errors in Polish through `authErrorMessage`.

## Approaches
1. Separate page `/forgot-password` (picked). Clear navigation, simple focus and accessibility.
2. A form inside the login page. More state on one page, harder focus control.
3. Own email from a server. The project has no backend.

## Decisions
- If the login form has an email, the link passes it as a query parameter `email`.
- `auth/user-not-found` counts as success, so the message is the same.
- The email template text is set in Firebase Console (Authentication → Templates). This is not in code.

## Left to the builder
- Exact copy of labels and messages, in Polish.
