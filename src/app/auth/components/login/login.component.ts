import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login.service';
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
  private loginService = inject(LoginService);
  private router = inject(Router);

  form = new LoginForm();
  loading = signal(false);
  errorMessage = signal('');

  showError(control: AbstractControl): boolean {
    return control.touched && control.invalid;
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

    this.loginService.login(email, password).subscribe({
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
