import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login.service';
import { SignUpForm } from '../../forms/signup.form';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignupComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);

  form = new SignUpForm();
  loading = false;
  errorMessage = signal('');

  onSubmit() {
    if (this.form.valid) {
      this.loading = true;
      this.errorMessage.set('');
      const { email, password, name } = this.form.value;

      this.loginService.signUp(email, password, name).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/']).catch(console.error);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage.set('Błąd rejestracji: ' + (err.message || 'Nieznany błąd'));
        }
      });
    }
  }
}
