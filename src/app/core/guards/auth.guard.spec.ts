import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';
import { authGuard } from './auth.guard';
import { LoginService } from '../../auth/services/login.service';

function run(loggedIn: boolean) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: LoginService, useValue: { loggedIn$: of(loggedIn) } }],
  });
  const result = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
  return firstValueFrom(result as Observable<boolean | UrlTree>);
}

describe('authGuard', () => {
  it('lets a logged-in user in', async () => {
    expect(await run(true)).toBe(true);
  });

  it('sends a guest to /login', async () => {
    const result = await run(false);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
  });
});
