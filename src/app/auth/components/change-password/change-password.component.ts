import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { LoginService } from '../../services/login.service';
import { ChangePasswordForm } from '../../forms/change-password.form';
import { authErrorMessage } from '../../utils/auth-error-message';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangePasswordComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  form = new ChangePasswordForm();
  loading = signal(false);
  errorMessage = signal('');

  showError(control: AbstractControl): boolean {
    return control.touched && control.invalid;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.loading()) return;

    this.loading.set(true);
    this.errorMessage.set('');
    const { currentPassword, newPassword } = this.form.getRawValue();

    this.loginService.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Hasło zmienione',
          detail: 'Przy następnym logowaniu użyj nowego hasła.',
        });
        this.router.navigate(['/']).catch(console.error);
      },
      error: (err: { code?: string }) => {
        this.loading.set(false);
        this.errorMessage.set(authErrorMessage(err?.code, 'change-password'));
      },
    });
  }
}
