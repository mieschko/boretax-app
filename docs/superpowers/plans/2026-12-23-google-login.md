# Google Login Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Invite-only Google login for `@boretax.com`.
**Architecture:** Pure `checkAccess()` decides access. `LoginService.loginWithGoogle()` uses `signInWithPopup`, reads `users/{uid}`, and on denial deletes a new account and signs out. `user$` signs out a session with no profile. `firestore.rules` repeats the rules on the server.
**Tech Stack:** Angular 21, @angular/fire 20, Vitest.
**Spec:** `docs/superpowers/specs/2026-12-23-google-login-design.md`

## Global Constraints
- Message for no access (code `app/no-access`): "Nie masz dostępu do aplikacji. Poproś administratora o dodanie konta."
- `auth/popup-closed-by-user` and `auth/cancelled-popup-request`: no message.

## Review Focus
- Google user from `boretax.com` without `users/{uid}`: signed out, account deleted, message shown.
- Google user from another domain (picker bypassed): denied.
- Unverified email from Google: denied.
- Existing email/password account logs in with Google: same uid, access kept (depends on Firebase linking setting).
- Rules: a signed-in non-member cannot read or write records or other users.

---

### Task 1: checkAccess
**Files:** Create `src/app/auth/utils/access.ts` (+ spec).
**Produces:** `ALLOWED_GOOGLE_DOMAINS: string[]`; `checkAccess(user: { email: string | null; emailVerified: boolean; providerIds: string[] }, hasProfile: boolean): 'ok' | 'wrong-domain' | 'not-invited'`.
- [ ] Tests: ok; wrong domain; unverified; subdomain trick `x@evil.boretax.com.pl`; uppercase domain; password user from other domain with profile is ok; no profile is not-invited. FAIL → implement → PASS. Commit.

### Task 2: Service, login button, rules
**Files:** Modify `login.service.ts`, `auth-error-message.ts`, `login.component.{ts,html,scss}` (+ spec); Create `firestore.rules`.
**Consumes:** Task 1.
- [ ] Tests (login component, mock service): Google button calls `loginWithGoogle` and navigates `/`; `app/no-access` shows the message; `auth/popup-closed-by-user` shows nothing. FAIL → implement → PASS. Build. Commit.
