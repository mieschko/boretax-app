import { FormControl, FormGroup, Validators } from '@angular/forms';

export class LoginForm extends FormGroup {
  constructor() {
    super({
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    });
  }

  get emailControl() {
    return this.get('email') as FormControl;
  }

  get passwordControl() {
    return this.get('password') as FormControl;
  }
}
