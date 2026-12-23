import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { ForgotPasswordComponent } from './forgot-password.component';
import { LoginService } from '../../services/login.service';

function setup(queryEmail: string | null = null) {
  const sendPasswordReset = vi.fn().mockReturnValue(of(undefined));
  TestBed.configureTestingModule({
    imports: [ForgotPasswordComponent],
    providers: [
      provideRouter([]),
      { provide: LoginService, useValue: { sendPasswordReset } },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(queryEmail ? { email: queryEmail } : {}) } },
      },
    ],
  });
  const fixture = TestBed.createComponent(ForgotPasswordComponent);
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance, sendPasswordReset };
}

describe('ForgotPasswordComponent', () => {
  it('prefills email from query param', () => {
    const { component } = setup('a@b.pl');
    expect(component.form.value.email).toBe('a@b.pl');
  });

  it('does not send when email invalid', () => {
    const { component, sendPasswordReset } = setup();
    component.form.setValue({ email: 'nie-email' });
    component.onSubmit();
    expect(sendPasswordReset).not.toHaveBeenCalled();
  });

  it('sends trimmed email and shows success', () => {
    const { component, fixture, sendPasswordReset } = setup();
    component.form.setValue({ email: ' a@b.pl ' });
    component.onSubmit();
    fixture.detectChanges();
    expect(sendPasswordReset).toHaveBeenCalledTimes(1);
    expect(sendPasswordReset).toHaveBeenCalledWith('a@b.pl');
    expect(component.sentTo()).toBe('a@b.pl');
    expect(fixture.nativeElement.textContent).toContain('Jeśli konto z adresem a@b.pl istnieje');
  });

  it('shows Polish error on failure', () => {
    const { component, fixture, sendPasswordReset } = setup();
    sendPasswordReset.mockReturnValue(throwError(() => ({ code: 'auth/network-request-failed' })));
    component.form.setValue({ email: 'a@b.pl' });
    component.onSubmit();
    fixture.detectChanges();
    expect(component.sentTo()).toBeNull();
    expect(component.loading()).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Brak połączenia z internetem');
  });
});

describe('ForgotPasswordComponent extra', () => {
  it('focuses and selects the email field after "Wyślij na inny adres"', async () => {
    const { component, fixture } = setup();
    document.body.appendChild(fixture.nativeElement);
    component.form.setValue({ email: 'a@b.pl' });
    component.onSubmit();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.actions button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('#reset-email') as HTMLInputElement;
    expect(document.activeElement).toBe(input);
    fixture.nativeElement.remove();
  });
});

describe('authErrorMessage reset context', () => {
  it('does not say "nieudanych prób" for too-many-requests', async () => {
    const { authErrorMessage } = await import('../../utils/auth-error-message');
    const msg = authErrorMessage('auth/too-many-requests', 'reset');
    expect(msg).not.toContain('nieudanych');
    expect(msg).toContain('Odczekaj kilka minut');
  });
});
