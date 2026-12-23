/**
 * What to do with a users/{uid} snapshot.
 * Only the server can say that a profile does not exist: an empty cache at an offline start must not sign out the user.
 */
export function profileState(snapshot: { exists: boolean; fromCache: boolean }): 'profile' | 'wait' | 'no-profile' {
  if (snapshot.exists) return 'profile';
  return snapshot.fromCache ? 'wait' : 'no-profile';
}
