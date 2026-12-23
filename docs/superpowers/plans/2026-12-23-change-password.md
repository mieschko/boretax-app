# Change Password Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** A logged-in user changes the own password on `/change-password`.
**Architecture:** `LoginService.changePassword` reauthenticates with `EmailAuthProvider.credential` and calls `updatePassword`. `authGuard` waits for the first Firebase auth state. The page uses a form with a cross-field validator.
**Tech Stack:** Angular 21, @angular/fire 20, Vitest.
**Spec:** `docs/superpowers/specs/2026-12-23-change-password-design.md`

## Global Constraints
- Error context `'change-password'`; `auth/invalid-credential` and `auth/wrong-password` give "Obecne hasło jest niepoprawne."

## Review Focus
- Guard on page reload: must wait for Firebase auth state, not send a logged-in user to `/login`.
- New password equal to the current one: field error.
- Confirmation does not match: field error on the confirm field.
- Double submit: one call only.
- Wrong current password: Polish message, fields stay, user stays logged in.

---

### Task 1: Form, service, errors and guard
**Files:** Create `src/app/auth/forms/change-password.form.ts` (+ spec), `src/app/core/guards/auth.guard.ts`; Modify `login.service.ts`, `auth-error-message.ts`.
**Produces:** `ChangePasswordForm` with controls `currentPassword`, `newPassword`, `confirmPassword`, group errors `sameAsCurrent`, `mismatch`; `LoginService.changePassword(current: string, next: string): Observable<void>`; `authGuard: CanActivateFn`.
- [ ] Tests for form: mismatch, sameAsCurrent, valid case. Run → FAIL. Implement. Run → PASS. Commit.

### Task 2: Page, route, menu item
**Files:** Create `src/app/auth/components/change-password/*` (+ spec); Modify `app.routes.ts`, `header.component.ts`.
**Consumes:** Task 1 interfaces.
- [ ] Tests: success calls `changePassword(current, next)`, shows toast, navigates `['/']`; invalid form does not call; error `auth/invalid-credential` shows "Obecne hasło jest niepoprawne"; second submit while loading does not call again. Run → FAIL. Implement. Run → PASS. Browser check. Commit.
