/**
 * Email domains that can log in with Google.
 * Keep this list the same as isAllowedGoogleUser() in firestore.rules.
 */
export const ALLOWED_GOOGLE_DOMAINS = ['boretax.com'];

export type AccessResult = 'ok' | 'wrong-domain' | 'not-invited';

export interface SignedInUser {
  email: string | null;
  emailVerified: boolean;
  /** How the user signed in this time, for example 'google.com' or 'password'. */
  signInProvider: string;
}

/**
 * Decides if a signed-in user can use the app.
 * A Google user needs a verified email in an allowed domain. Every user needs a profile in users/{uid}, which only the admin creates.
 */
export function checkAccess(user: SignedInUser, hasProfile: boolean): AccessResult {
  if (user.signInProvider === 'google.com') {
    const domain = user.email?.split('@').pop()?.toLowerCase();
    if (!user.emailVerified || !domain || !ALLOWED_GOOGLE_DOMAINS.includes(domain)) {
      return 'wrong-domain';
    }
  }
  return hasProfile ? 'ok' : 'not-invited';
}
