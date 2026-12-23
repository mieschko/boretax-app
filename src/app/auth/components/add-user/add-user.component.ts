import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { LoginService } from '../../services/login.service';
import { AddUserForm } from '../../forms/add-user.form';
import { authErrorMessage } from '../../utils/auth-error-message';

@Component({
  selector: 'app-add-user',
  standalone: true,
  imports: [ReactiveFormsModule, Select],
  templateUrl: './add-user.component.html',
  styleUrl: './add-user.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddUserComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  form = new AddUserForm();
  loading = signal(false);
  errorMessage = signal('');

  roles = [
    { label: 'Admin', value: 'admin' },
    { label: 'Pracownik', value: 'employee' },
    { label: 'Do odczytu', value: 'readonly' },
  ];

  showError(control: AbstractControl): boolean {
    return control.touched && control.invalid;
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    const { email, password, name: firstName, lastName, role } = this.form.getRawValue();

    this.loginService.addUser(email, password, firstName, lastName, role).subscribe({
      next: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Dodano użytkownika',
          detail: `${firstName} ${lastName} (${email}) może się teraz zalogować.`,
        });
        // The toast is in the app root, so it stays visible after the navigation.
        this.router.navigate(['/']).catch(console.error);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(authErrorMessage(err?.code, 'add-user'));
      },
    });
  }

  onCancel() {
    this.router.navigate(['/']);
  }
}
