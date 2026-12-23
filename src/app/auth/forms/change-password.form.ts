import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';

/** Error 'sameAsCurrent' when the new password is equal to the current password. */
function notSameAsCurrent(control: AbstractControl): ValidationErrors | null {
  const current = control.parent?.get('currentPassword')?.value;
  return control.value && control.value === current ? { sameAsCurrent: true } : null;
}

/** Error 'mismatch' when the confirmation is not equal to the new password. */
function matchesNewPassword(control: AbstractControl): ValidationErrors | null {
  const next = control.parent?.get('newPassword')?.value;
  return control.value && control.value !== next ? { mismatch: true } : null;
}

export class ChangePasswordForm extends FormGroup<{
  currentPassword: FormControl<string>;
  newPassword: FormControl<string>;
  confirmPassword: FormControl<string>;
}> {
  constructor() {
    super({
      currentPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      newPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(6), notSameAsCurrent],
      }),
      confirmPassword: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, matchesNewPassword],
      }),
    });

    // The cross-field rules read a sibling field, so validate again when that sibling changes.
    this.currentPasswordControl.valueChanges.subscribe(() =>
      this.newPasswordControl.updateValueAndValidity({ emitEvent: false }),
    );
    this.newPasswordControl.valueChanges.subscribe(() =>
      this.confirmPasswordControl.updateValueAndValidity({ emitEvent: false }),
    );
  }

  get currentPasswordControl() {
    return this.controls.currentPassword;
  }

  get newPasswordControl() {
    return this.controls.newPassword;
  }

  get confirmPasswordControl() {
    return this.controls.confirmPassword;
  }
}
