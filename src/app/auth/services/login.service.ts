import { inject, Injectable } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  sendPasswordResetEmail,
  reauthenticateWithCredential,
  updatePassword,
  signInWithEmailAndPassword,
  signOut,
  user,
} from '@angular/fire/auth';
import { doc, docData, Firestore, setDoc } from '@angular/fire/firestore';
import { catchError, finalize, from, map, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { deleteApp, initializeApp } from '@angular/fire/app';
import { firebaseConfig } from '../../../config/firebase.config';
import { AppUser, UserRole } from '../../model/auth.model';
import { hideAccountState } from '../utils/hide-account-state';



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
      return docData(userRef) as Observable<AppUser | null>;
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

  login(email: string, password: string): Observable<any> {
    return from(signInWithEmailAndPassword(this.auth, email, password));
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
