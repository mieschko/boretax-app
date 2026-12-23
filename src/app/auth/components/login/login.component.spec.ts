import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NEVER, Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { LoginComponent } from './login.component';
import { SignInService } from '../../services/sign-in.service';

function setup(googleResult: Observable<void> = of(undefined)) {
  const loginWithGoogle = vi.fn().mockReturnValue(googleResult);
  const login = vi.fn().mockReturnValue(of(undefined));
  TestBed.configureTestingModule({
    imports: [LoginComponent],
    providers: [
      provideRouter([]),
      { provide: SignInService, useValue: { login, loginWithGoogle } },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(LoginComponent);
  fixture.detectChanges();
  const googleButton = () =>
    Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).find((b) =>
      b.textContent?.includes('Google'),
    );
  return { fixture, component: fixture.componentInstance, loginWithGoogle, login, navigate, googleButton };
}

describe('LoginComponent Google login', () => {
  it('logs in with Google and goes home', () => {
    const { fixture, loginWithGoogle, navigate, googleButton } = setup();
    googleButton()!.click();
    fixture.detectChanges();
    expect(loginWithGoogle).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/']);
  });

  it('shows the no-access message', () => {
    const { fixture, navigate, googleButton } = setup(throwError(() => ({ code: 'app/no-access' })));
    googleButton()!.click();
    fixture.detectChanges();
    expect(navigate).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Nie masz dostępu do aplikacji. Poproś administratora o dodanie konta.',
    );
  });

  it('shows nothing when the user closes the Google window', () => {
    const { fixture, component, googleButton } = setup(throwError(() => ({ code: 'auth/popup-closed-by-user' })));
    googleButton()!.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
    expect(component.loading()).toBe(false);
  });
});

describe('LoginComponent while the Google window is open', () => {
  it('still lets the user log in with email and password', () => {
    const { fixture, component, login, googleButton } = setup(NEVER);
    googleButton()!.click();
    fixture.detectChanges();

    const submit = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(submit.disabled).toBe(false);
    expect(submit.textContent).toContain('Zaloguj się');

    component.form.setValue({ email: 'jan@mail.com', password: 'haslo123' });
    component.onSubmit();
    expect(login).toHaveBeenCalledWith('jan@mail.com', 'haslo123');
  });

  it('blocks a second Google click and says it waits for the Google window', () => {
    const { fixture, loginWithGoogle, googleButton } = setup(NEVER);
    googleButton()!.click();
    fixture.detectChanges();
    expect(googleButton()!.disabled).toBe(true);
    expect(googleButton()!.textContent).toContain('Czekam na okno Google');
    googleButton()!.click();
    expect(loginWithGoogle).toHaveBeenCalledTimes(1);
  });
});
