import { inject, Injectable } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  getAdditionalUserInfo,
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  UserCredential,
  sendPasswordResetEmail,
  reauthenticateWithCredential,
  updatePassword,
  signInWithEmailAndPassword,
  signOut,
  user,
} from '@angular/fire/auth';
import { doc, docData, Firestore, getDoc, setDoc } from '@angular/fire/firestore';
import { catchError, finalize, from, map, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { deleteApp, initializeApp } from '@angular/fire/app';
import { firebaseConfig } from '../../../config/firebase.config';
import { AppUser, UserRole } from '../../model/auth.model';
import { hideAccountState } from '../utils/hide-account-state';
import { ALLOWED_GOOGLE_DOMAINS, checkAccess } from '../utils/access';

/** Error code when a signed-in user is not allowed to use the app. */
export const NO_ACCESS_CODE = 'app/no-access';



const addUserInstance = initializeApp(firebaseConfig, 'AddUserInstance');

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private user$ = user(this.auth).pipe(
    switchMap((firebaseUser) => {
      if (!firebaseUser) return of(null);

      const userRef = doc(this.firestore, `users/${firebaseUser.uid}`);
      return (docData(userRef) as Observable<AppUser | undefined>).pipe(
        // No profile means the admin did not add this person (or removed them): sign out.
        catchError(() => of(undefined)),
        tap((profile) => {
          if (!profile) signOut(this.auth).catch(console.error);
        }),
        map((profile) => profile ?? null),
      );
    }),
  );

  user = toSignal(this.user$);

  /** True when a user is logged in. The first value comes after Firebase reads the saved session. */
  loggedIn$: Observable<boolean> = user(this.auth).pipe(map((firebaseUser) => !!firebaseUser));
  
  

  // W rzeczywistości dane ról trzymamy w Firestore w kolekcji 'users'
  // Mock ról dla bieżącej sesji (dla celów demonstracyjnych)
  private userRoles: Record<string, UserRole> = {
    'henek.dwutlenek@mail.com': 'admin',
  };

  getCurrentUserRole(): Observable<UserRole> {
    return this.user$.pipe(
      switchMap((user) => {
        if (!user) return of('readonly' as UserRole);
        return of(user.role || 'readonly');
      }),
    );
  }

  login(email: string, password: string): Observable<void> {
    return from(signInWithEmailAndPassword(this.auth, email, password)).pipe(
      switchMap((credential) => this.ensureAccess(credential, 'password')),
    );
  }

  /** Signs in with a Google account. Only people the admin added, from an allowed domain, get in. */
  loginWithGoogle(): Observable<void> {
    const provider = new GoogleAuthProvider();
    // Shows only company accounts in the Google window. This is for comfort; checkAccess and the rules enforce it.
    provider.setCustomParameters({ hd: ALLOWED_GOOGLE_DOMAINS[0], prompt: 'select_account' });
    return from(signInWithPopup(this.auth, provider)).pipe(
      switchMap((credential) => this.ensureAccess(credential, 'google.com')),
    );
  }

  /**
   * Checks access after a sign-in. On denial it deletes an account that this sign-in just made,
   * signs out, and fails with NO_ACCESS_CODE.
   */
  private ensureAccess(credential: UserCredential, signInProvider: string): Observable<void> {
    const { user: firebaseUser } = credential;
    return from(getDoc(doc(this.firestore, 'users', firebaseUser.uid))).pipe(
      map((snapshot) => snapshot.exists()),
      // The rules refuse to read a profile for a person with no access.
      catchError((err) => (err?.code === 'permission-denied' ? of(false) : this.signOutAndFail(err))),
      switchMap((hasProfile) => {
        const access = checkAccess(
          { email: firebaseUser.email, emailVerified: firebaseUser.emailVerified, signInProvider },
          hasProfile,
        );
        if (access === 'ok') return of(undefined);

        const removeNewAccount = getAdditionalUserInfo(credential)?.isNewUser
          ? deleteUser(firebaseUser).catch((err) => console.error('Error deleting denied user', err))
          : Promise.resolve();
        return from(removeNewAccount).pipe(switchMap(() => this.signOutAndFail({ code: NO_ACCESS_CODE })));
      }),
    );
  }

  private signOutAndFail(err: unknown): Observable<never> {
    return from(signOut(this.auth).catch(console.error)).pipe(switchMap(() => throwError(() => err)));
  }

  addUser(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    role: UserRole,
  ): Observable<void> {
    const appName = `AddUserInstance-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const addUserInstance = initializeApp(firebaseConfig, appName);
    const secondaryAuth = getAuth(addUserInstance);

    return from(createUserWithEmailAndPassword(secondaryAuth, email, password)).pipe(
      catchError((err) => {
        console.error('Error creating user with Firebase Auth', err.message);
        return throwError(() => err);
      }),
      switchMap((userCredential) => {
        const uid = userCredential.user.uid;

        const userData: AppUser = {
          uid,
          email,
          firstName,
          lastName,
          displayName: `${firstName} ${lastName}`,
          role,
          createdAt: new Date().toISOString(),
          createdBy: 'developer',
        };

        return from(setDoc(doc(this.firestore, 'users', uid), userData)).pipe(
          tap(() => console.log('user added to Firestore')),
          map(() => userCredential),
        );
      }),
      switchMap((userCredential) =>
        from(secondaryAuth.signOut()).pipe(
          tap(() => console.log('secondary auth signed out')),
          map(() => userCredential),
        ),
      ),
      map(() => undefined),
      catchError((err) => {
        console.error('Error adding user', err);
        return throwError(() => err);
      }),
      finalize(() => {
        deleteApp(addUserInstance).catch((err) => {
          console.error('Error deleting secondary Firebase app', err);
        });
      }),
    );
  }

  /**
   * Sends a password reset email in Polish.
   * Errors that show the account state count as success, so the caller cannot tell if an account exists.
   */
  sendPasswordReset(email: string): Observable<void> {
    this.auth.languageCode = 'pl';
    return from(sendPasswordResetEmail(this.auth, email)).pipe(hideAccountState(), map(() => undefined));
  }

  /** Confirms the current password, then sets the new password. The user stays logged in. */
  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    const firebaseUser = this.auth.currentUser;
    if (!firebaseUser?.email) {
      return throwError(() => ({ code: 'auth/no-current-user' }));
    }
    const credential = EmailAuthProvider.credential(firebaseUser.email, currentPassword);
    return from(reauthenticateWithCredential(firebaseUser, credential)).pipe(
      switchMap(() => from(updatePassword(firebaseUser, newPassword))),
    );
  }

  logout(): Observable<void> {
    return from(signOut(this.auth));
  }
}
