import { checkAccess } from './access';

const google = (email: string | null, emailVerified = true) => ({ email, emailVerified, signInProvider: 'google.com' });
const password = (email: string) => ({ email, emailVerified: false, signInProvider: 'password' });

describe('checkAccess', () => {
  it('lets in a verified boretax.com Google user with a profile', () => {
    expect(checkAccess(google('jan@boretax.com'), true)).toBe('ok');
  });

  it('accepts the domain in any letter case', () => {
    expect(checkAccess(google('Jan@BoreTax.com'), true)).toBe('ok');
  });

  it('denies a Google user from another domain', () => {
    expect(checkAccess(google('jan@gmail.com'), true)).toBe('wrong-domain');
  });

  it('denies a domain that only ends with the allowed text', () => {
    expect(checkAccess(google('jan@notboretax.com'), true)).toBe('wrong-domain');
    expect(checkAccess(google('jan@boretax.com.pl'), true)).toBe('wrong-domain');
  });

  it('denies an unverified Google email', () => {
    expect(checkAccess(google('jan@boretax.com', false), true)).toBe('wrong-domain');
  });

  it('denies a Google user with no email', () => {
    expect(checkAccess(google(null), true)).toBe('wrong-domain');
  });

  it('denies a boretax.com Google user the admin did not add', () => {
    expect(checkAccess(google('jan@boretax.com'), false)).toBe('not-invited');
  });

  it('lets in a password user from another domain with a profile', () => {
    expect(checkAccess(password('henek@mail.com'), true)).toBe('ok');
  });

  it('denies a password user without a profile', () => {
    expect(checkAccess(password('henek@mail.com'), false)).toBe('not-invited');
  });
});
