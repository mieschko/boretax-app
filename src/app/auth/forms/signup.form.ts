import { FormControl, FormGroup, Validators } from '@angular/forms';

export class SignUpForm extends FormGroup {
  constructor() {
    super({
      name: new FormControl('', [Validators.required, Validators.minLength(2)]),
      email: new FormControl('', [Validators.required, Validators.email]),
      password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    });
  }

  get nameControl() {
    return this.get('name') as FormControl;
  }

  get emailControl() {
    return this.get('email') as FormControl;
  }

  get passwordControl() {
    return this.get('password') as FormControl;
  }
}
