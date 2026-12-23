import { inject, Injectable } from '@angular/core';
import {
  Auth,
  deleteUser,
  getAdditionalUserInfo,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  UserCredential,
} from '@angular/fire/auth';
import { doc, docSnapshots, Firestore } from '@angular/fire/firestore';
import { catchError, filter, from, map, Observable, of, switchMap, take, throwError } from 'rxjs';
import { ALLOWED_GOOGLE_DOMAINS, checkAccess } from '../utils/access';

/** Error code when a signed-in user is not allowed to use the app. */
export const NO_ACCESS_CODE = 'app/no-access';

/**
 * Sign-in with email and password or with Google, with the access check.
 * Only the lazy login page uses it, so this code stays out of the initial bundle.
 */
@Injectable({ providedIn: 'root' })
export class SignInService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);

  login(email: string, password: string): Observable<void> {
    return from(signInWithEmailAndPassword(this.auth, email, password)).pipe(
      switchMap((credential) => this.ensureAccess(credential, 'password', false)),
    );
  }

  /**
   * Checks access after a sign-in. On denial it deletes an account that this sign-in just made,
   * signs out, and fails with NO_ACCESS_CODE.
   */
  private ensureAccess(credential: UserCredential, signInProvider: string, isNewUser: boolean): Observable<void> {
    const { user: firebaseUser } = credential;
    // The first answer from the server, not from the cache (docSnapshots is already in the bundle; getDoc is not).
    return docSnapshots(doc(this.firestore, 'users', firebaseUser.uid)).pipe(
      filter((snapshot) => !snapshot.metadata.fromCache),
      take(1),
      map((snapshot) => snapshot.exists()),
      // The rules refuse to read a profile for a person with no access.
      catchError((err) => (err?.code === 'permission-denied' ? of(false) : this.signOutAndFail(err))),
      switchMap((hasProfile) => {
        const access = checkAccess(
          { email: firebaseUser.email, emailVerified: firebaseUser.emailVerified, signInProvider },
          hasProfile,
        );
        if (access === 'ok') return of(undefined);

        const removeNewAccount = isNewUser
          ? deleteUser(firebaseUser).catch((err) => console.error('Error deleting denied user', err))
          : Promise.resolve();
        return from(removeNewAccount).pipe(switchMap(() => this.signOutAndFail({ code: NO_ACCESS_CODE })));
      }),
    );
  }

  private signOutAndFail(err: unknown): Observable<never> {
    return from(signOut(this.auth).catch(console.error)).pipe(switchMap(() => throwError(() => err)));
  }

  /** Signs in with a Google account. Only people the admin added, from an allowed domain, get in. */
  loginWithGoogle(): Observable<void> {
    const provider = new GoogleAuthProvider();
    // Shows only company accounts in the Google window. This is for comfort; checkAccess and the rules enforce it.
    provider.setCustomParameters({ hd: ALLOWED_GOOGLE_DOMAINS[0], prompt: 'select_account' });
    return from(signInWithPopup(this.auth, provider)).pipe(
      switchMap((credential) =>
        this.ensureAccess(credential, 'google.com', getAdditionalUserInfo(credential)?.isNewUser ?? false),
      ),
    );
  }
}
