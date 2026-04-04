import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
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
  errorMessage = '';

  onSubmit() {
    if (this.form.valid) {
      this.loading = true;
      this.errorMessage = '';
      const { email, password } = this.form.value;

      this.loginService.login(email, password).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/']).catch(console.error);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = 'Błąd logowania: ' + (err.message || 'Nieznany błąd');
        }
      });
    }
  }
}
