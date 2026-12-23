import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SignInService } from '../../services/sign-in.service';
import { LoginForm } from '../../forms/login.form';
import { authErrorMessage } from '../../utils/auth-error-message';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private signInService = inject(SignInService);
  private router = inject(Router);

  form = new LoginForm();
  loading = signal(false);
  /** True while the Google window is open. Firebase reports a closed window only after about 10 s, so it must not block the password form. */
  googlePending = signal(false);
  errorMessage = signal('');

  showError(control: AbstractControl): boolean {
    return control.touched && control.invalid;
  }

  onGoogleLogin() {
    if (this.googlePending()) return;
    this.googlePending.set(true);
    this.errorMessage.set('');

    this.signInService.loginWithGoogle().subscribe({
      next: () => {
        this.googlePending.set(false);
        this.router.navigate(['/']).catch(console.error);
      },
      error: (err: { code?: string }) => {
        this.googlePending.set(false);
        // Closing the Google window is the user's choice, not an error.
        if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') return;
        this.errorMessage.set(authErrorMessage(err?.code, 'login'));
      },
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      // Show the field errors instead of a silently disabled button.
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    const { email, password } = this.form.value;

    this.signInService.login(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/']).catch(console.error);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(authErrorMessage(err?.code, 'login'));
      },
    });
  }
}
