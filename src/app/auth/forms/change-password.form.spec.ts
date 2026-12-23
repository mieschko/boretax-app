import { ChangePasswordForm } from './change-password.form';

function fill(current: string, next: string, confirm: string) {
  const form = new ChangePasswordForm();
  form.setValue({ currentPassword: current, newPassword: next, confirmPassword: confirm });
  return form;
}

describe('ChangePasswordForm', () => {
  it('is valid when new password is new and confirmed', () => {
    expect(fill('stare123', 'nowe1234', 'nowe1234').valid).toBe(true);
  });

  it('sets mismatch on the confirm field when the passwords differ', () => {
    const form = fill('stare123', 'nowe1234', 'nowe9999');
    expect(form.invalid).toBe(true);
    expect(form.confirmPasswordControl.hasError('mismatch')).toBe(true);
  });

  it('sets sameAsCurrent on the new password field', () => {
    const form = fill('stare123', 'stare123', 'stare123');
    expect(form.newPasswordControl.hasError('sameAsCurrent')).toBe(true);
  });

  it('needs at least 6 chars for the new password', () => {
    expect(fill('stare123', 'abc', 'abc').newPasswordControl.hasError('minlength')).toBe(true);
  });
});

describe('ChangePasswordForm sibling updates', () => {
  it('updates mismatch when the new password changes after the confirmation', () => {
    const form = fill('stare123', 'nowe1234', 'nowe1234');
    form.newPasswordControl.setValue('inne5678');
    expect(form.confirmPasswordControl.hasError('mismatch')).toBe(true);
  });
});
