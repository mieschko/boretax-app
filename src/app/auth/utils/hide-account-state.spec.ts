import { firstValueFrom, throwError } from 'rxjs';
import { hideAccountState } from './hide-account-state';

describe('hideAccountState', () => {
  it.each(['auth/user-not-found', 'auth/user-disabled'])('turns %s into success', async (code) => {
    // The caller shows the success message on 'next', so one value must come.
    await expect(firstValueFrom(throwError(() => ({ code })).pipe(hideAccountState<void>()))).resolves.toBeUndefined();
  });

  it('keeps other errors', async () => {
    await expect(
      firstValueFrom(throwError(() => ({ code: 'auth/network-request-failed' })).pipe(hideAccountState())),
    ).rejects.toEqual({ code: 'auth/network-request-failed' });
  });
});
