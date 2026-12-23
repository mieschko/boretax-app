import { profileState } from './profile-state';

describe('profileState', () => {
  it('uses a profile that exists, also from the cache', () => {
    expect(profileState({ exists: true, fromCache: true })).toBe('profile');
    expect(profileState({ exists: true, fromCache: false })).toBe('profile');
  });

  it('waits when only the cache says there is no profile (offline start)', () => {
    expect(profileState({ exists: false, fromCache: true })).toBe('wait');
  });

  it('signs out when the server says there is no profile', () => {
    expect(profileState({ exists: false, fromCache: false })).toBe('no-profile');
  });
});
