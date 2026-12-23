import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { NEVER, Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ChangePasswordComponent } from './change-password.component';
import { LoginService } from '../../services/login.service';

function setup(result: Observable<void> = of(undefined)) {
  const changePassword = vi.fn().mockReturnValue(result);
  const add = vi.fn();
  TestBed.configureTestingModule({
    imports: [ChangePasswordComponent],
    providers: [
      provideRouter([]),
      { provide: LoginService, useValue: { changePassword } },
      { provide: MessageService, useValue: { add } },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(ChangePasswordComponent);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const fillValid = () =>
    component.form.setValue({ currentPassword: 'stare123', newPassword: 'nowe1234', confirmPassword: 'nowe1234' });
  return { fixture, component, changePassword, add, navigate, fillValid };
}

describe('ChangePasswordComponent', () => {
  it('changes the password, shows a toast and goes home', () => {
    const { component, changePassword, add, navigate, fillValid } = setup();
    fillValid();
    component.onSubmit();
    expect(changePassword).toHaveBeenCalledWith('stare123', 'nowe1234');
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success', summary: 'Hasło zmienione' }));
    expect(navigate).toHaveBeenCalledWith(['/']);
  });

  it('does not send an invalid form', () => {
    const { component, changePassword } = setup();
    component.form.setValue({ currentPassword: 'stare123', newPassword: 'nowe1234', confirmPassword: 'inne' });
    component.onSubmit();
    expect(changePassword).not.toHaveBeenCalled();
  });

  it('shows a Polish message for a wrong current password', () => {
    const { component, fixture, navigate, fillValid } = setup(throwError(() => ({ code: 'auth/invalid-credential' })));
    fillValid();
    component.onSubmit();
    fixture.detectChanges();
    expect(navigate).not.toHaveBeenCalled();
    expect(component.loading()).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Obecne hasło jest niepoprawne');
  });

  it('sends only once while a change is in progress', () => {
    const { component, changePassword, fillValid } = setup(NEVER);
    fillValid();
    component.onSubmit();
    component.onSubmit();
    expect(changePassword).toHaveBeenCalledTimes(1);
  });
});
