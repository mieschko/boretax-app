import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login.service';
import { LoginForm } from '../../forms/login.form';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="login-container">
      <h2>Logowanie</h2>
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-field">
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" placeholder="Wprowadź email" />
          @if (form.emailControl.touched && form.emailControl.invalid) {
            <div class="error">
              @if (form.emailControl.errors?.['required']) {
                <span>Email jest wymagany.</span>
              }
              @if (form.emailControl.errors?.['email']) {
                <span>Niepoprawny format email.</span>
              }
            </div>
          }
        </div>

        <div class="form-field">
          <label for="password">Hasło</label>
          <input id="password" type="password" formControlName="password" placeholder="Wprowadź hasło" />
          @if (form.passwordControl.touched && form.passwordControl.invalid) {
            <div class="error">
              @if (form.passwordControl.errors?.['required']) {
                <span>Hasło jest wymagane.</span>
              }
              @if (form.passwordControl.errors?.['minlength']) {
                <span>Hasło musi mieć co najmniej 6 znaków.</span>
              }
            </div>
          }
        </div>

        <button type="submit" [disabled]="form.invalid || loading">
          {{ loading ? 'Logowanie...' : 'Zaloguj się' }}
        </button>

        @if (errorMessage) {
          <div class="error-general">
            {{ errorMessage }}
          </div>
        }

        <div class="signup-link">
          Nie masz konta? <a routerLink="/signup">Zarejestruj się</a>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .login-container {
      max-width: 400px;
      margin: 50px auto;
      padding: 20px;
      border: 1px solid #ccc;
      border-radius: 8px;
    }
    .form-field {
      margin-bottom: 15px;
    }
    label {
      display: block;
      margin-bottom: 5px;
    }
    input {
      width: 100%;
      padding: 8px;
      box-sizing: border-box;
    }
    .error {
      color: red;
      font-size: 12px;
      margin-top: 5px;
    }
    .error-general {
      color: red;
      margin-top: 15px;
      text-align: center;
    }
    button {
      width: 100%;
      padding: 10px;
      background-color: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    button:disabled {
      background-color: #ccc;
    }
    .signup-link {
      margin-top: 15px;
      text-align: center;
      font-size: 14px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);

  form = new LoginForm();
  loading = false;
  errorMessage = '';

  onSubmit() {
    if (this.form.valid) {
      this.loading = true;
      this.errorMessage = '';
      const { email, password } = this.form.value;

      this.loginService.login(email, password).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = 'Błąd logowania: ' + (err.message || 'Nieznany błąd');
        }
      });
    }
  }
}
