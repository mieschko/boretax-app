import { inject, Injectable } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  user,
} from '@angular/fire/auth';
import { catchError, from, Observable, of, switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private auth = inject(Auth);
  user$ = user(this.auth);

  login(email: string, password: string): Observable<any> {
    return from(signInWithEmailAndPassword(this.auth, email, password));
  }

  signUp(email: string, password: string, name: string): Observable<void> {
    return from(createUserWithEmailAndPassword(this.auth, email, password)).pipe(
      catchError((error) => {
        console.log('createUser Error: ', error);
        return of(null);
      }),
      switchMap((userCredential) => {
        if (!userCredential) return of(undefined);
        return from(updateProfile(userCredential.user, { displayName: name }));
      }),
    );
  }

  logout(): Observable<void> {
    return from(signOut(this.auth));
  }
}
