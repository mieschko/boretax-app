import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UserRole } from '../../model/auth.model';

export class AddUserForm extends FormGroup {
  constructor() {
    super({
      name: new FormControl('', [Validators.required, Validators.minLength(2)]),
      lastName: new FormControl('', [Validators.required, Validators.minLength(2)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
      role: new FormControl<UserRole>('readonly' as UserRole, [Validators.required]),
    });
  }

  get nameControl() {
    return this.get('name') as FormControl;
  }

  get lastNameControl() {
    return this.get('lastName') as FormControl;
  }

  get emailControl() {
    return this.get('email') as FormControl;
  }

  get passwordControl() {
    return this.get('password') as FormControl;
  }

  get roleControl() {
    return this.get('role') as FormControl;
  }
}
