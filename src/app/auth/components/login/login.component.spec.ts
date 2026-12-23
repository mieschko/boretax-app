import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { LoginComponent } from './login.component';
import { SignInService } from '../../services/sign-in.service';

function setup(googleResult: Observable<void> = of(undefined)) {
  const loginWithGoogle = vi.fn().mockReturnValue(googleResult);
  TestBed.configureTestingModule({
    imports: [LoginComponent],
    providers: [
      provideRouter([]),
      { provide: SignInService, useValue: { login: vi.fn(), loginWithGoogle } },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const fixture = TestBed.createComponent(LoginComponent);
  fixture.detectChanges();
  const googleButton = () =>
    Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).find((b) =>
      b.textContent?.includes('Google'),
    );
  return { fixture, component: fixture.componentInstance, loginWithGoogle, navigate, googleButton };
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
