import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { Router } from '@angular/router';
import { LoginService } from '../../services/login.service';
import { AddUserForm } from '../../forms/add-user.form';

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

  form = new AddUserForm();
  loading = false;
  errorMessage = signal('');

  roles = [
    { label: 'Admin', value: 'admin' },
    { label: 'Pracownik', value: 'employee' },
    { label: 'Do odczytu', value: 'readonly' }
  ];

  onSubmit() {
    if (this.form.valid) {
      this.loading = true;
      this.errorMessage.set('');
      const { email, password, name: firstName, lastName, role } = this.form.getRawValue();

      this.loginService.addUser(email, password, firstName, lastName, role).subscribe({
        next: () => {
          this.loading = false;
          alert('Użytkownik został pomyślnie dodany.');
          this.form.reset({ role: 'readonly' });
        },
        error: (err) => {
          console.error('Error adding user:', err);
          this.loading = false;
          this.errorMessage.set('Błąd podczas dodawania użytkownika: ' + (err.message || 'Nieznany błąd'));
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/']);
  }
}
