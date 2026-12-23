# Forgot Password Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A user who forgot the password requests a reset email from the login page.

**Architecture:** `LoginService.sendPasswordReset` calls Firebase `sendPasswordResetEmail` with `auth.languageCode = 'pl'`. A new standalone page `/forgot-password` uses it. The login page links to it and passes the typed email.

**Tech Stack:** Angular 21 (standalone, signals, OnPush), @angular/fire 20, Vitest via `@angular/build:unit-test`.

**Spec:** `docs/superpowers/specs/2026-12-23-forgot-password-design.md`

## Global Constraints
- Same message after every successful send, also for `auth/user-not-found`: "Jeśli konto z adresem {email} istnieje, wysłaliśmy na nie link do ustawienia nowego hasła. Sprawdź też folder spam."
- Use `.card`, `.field`, `.form-alert`, `aria-invalid`, `aria-describedby`, `role="alert"` like the login page.
- Errors come from `authErrorMessage(code, 'reset')`.

## Review Focus
- Email with spaces around it: trim before send.
- Double click on submit: button disabled while loading, one call only.
- `auth/user-not-found`: success message, not an error.
- `?email=` with invalid text: field prefilled, normal validation.
- Network error: Polish message, form stays usable.

---

### Task 1: Service method and error context

**Files:**
- Modify: `src/app/auth/services/login.service.ts`
- Modify: `src/app/auth/utils/auth-error-message.ts`

**Interfaces:**
- Produces: `LoginService.sendPasswordReset(email: string): Observable<void>`; `authErrorMessage(code, context: 'login' | 'add-user' | 'reset')`.

- [ ] Step 1: Add `sendPasswordReset`. Set `this.auth.languageCode = 'pl'`, call `sendPasswordResetEmail`, map `auth/user-not-found` to success.
- [ ] Step 2: Add `'reset'` context. In reset context, default text is "Nie udało się wysłać linku. Spróbuj ponownie za chwilę."
- [ ] Step 3: `ng build` passes.

### Task 2: Forgot password page, route and login link

**Files:**
- Create: `src/app/auth/components/forgot-password/forgot-password.component.{ts,html,scss}`
- Create: `src/app/auth/components/forgot-password/forgot-password.component.spec.ts`
- Modify: `src/app/app.routes.ts`, `src/app/auth/components/login/login.component.{html,scss}`

**Interfaces:**
- Consumes: `LoginService.sendPasswordReset`, `authErrorMessage(..., 'reset')`.
- Produces: `ForgotPasswordComponent` with signals `loading`, `errorMessage`, `sentTo: string | null`.

- [ ] Step 1: Write tests with a mock `LoginService`:
  - `prefills email from query param`: `?email=a@b.pl` gives field value `a@b.pl`.
  - `does not send when email invalid`: `sendPasswordReset` not called.
  - `sends trimmed email and shows success`: `' a@b.pl '` calls with `'a@b.pl'`, `sentTo()` is `'a@b.pl'`.
  - `shows Polish error on failure`: error `auth/network-request-failed` gives the network message.
- [ ] Step 2: Run `ng test --watch=false`. Expected: new tests FAIL.
- [ ] Step 3: Build the component, route `forgot-password`, link "Nie pamiętasz hasła?" with `[queryParams]` from the login email.
- [ ] Step 4: Run `ng test --watch=false`. Expected: new tests PASS (old `app.spec.ts` fails as on main).
- [ ] Step 5: Check in the browser at 1280 and 390px. Commit.
