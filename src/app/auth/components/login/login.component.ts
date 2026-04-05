import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login.service';
import { LoginForm } from '../../forms/login.form';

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
  loading = false;
  errorMessage = signal('');

  onSubmit() {
    if (this.form.valid) {
      this.loading = true;
      this.errorMessage.set('');
      const { email, password } = this.form.value;

      this.loginService.login(email, password).subscribe({
        next: (next) => {
          console.log('next: ', next);
          this.loading = false;
          this.router.navigate(['/']).catch(console.error);
        },
        error: (err) => {
          console.error('Login error:', err.code, err.code === 'auth/invalid-credential');
          this.loading = false;
          if (err.code === 'auth/invalid-credential') {
            this.errorMessage.set('Niepoprawny email lub hasło');
          } else {
            this.errorMessage.set('Nieznany błąd logowania');
          }
        }
      });
    }
  }
}
