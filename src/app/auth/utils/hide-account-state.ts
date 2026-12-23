import { catchError, Observable, of, OperatorFunction, throwError } from 'rxjs';

/** Firebase errors that would show if an account exists or is blocked. */
const ACCOUNT_STATE_CODES = ['auth/user-not-found', 'auth/user-disabled'];

/**
 * Gives one undefined value for errors that show the account state,
 * so the caller shows the same success message for every address.
 */
export function hideAccountState<T>(): OperatorFunction<T, T | undefined> {
  return (source: Observable<T>) =>
    source.pipe(
      catchError((err) => (ACCOUNT_STATE_CODES.includes(err?.code) ? of(undefined) : throwError(() => err))),
    );
}
