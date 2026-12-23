/**
 * Maps Firebase Auth error codes to Polish messages that say what failed and what to do next.
 */
export function authErrorMessage(
  code: string | undefined,
  context: 'login' | 'add-user' | 'reset' | 'change-password',
): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      if (context === 'change-password') return 'Obecne hasło jest niepoprawne.';
      return 'Niepoprawny email lub hasło. Sprawdź dane i spróbuj ponownie.';
    case 'auth/no-current-user':
    case 'auth/requires-recent-login':
      return 'Sesja wygasła. Zaloguj się ponownie i spróbuj jeszcze raz.';
    case 'auth/user-not-found':
      return 'Niepoprawny email lub hasło. Sprawdź dane i spróbuj ponownie.';
    case 'app/no-access':
      return 'Nie masz dostępu do aplikacji. Poproś administratora o dodanie konta.';
    case 'auth/popup-blocked':
      return 'Przeglądarka zablokowała okno logowania Google. Zezwól na wyskakujące okna i spróbuj ponownie.';
    case 'auth/account-exists-with-different-credential':
      return 'Konto z tym adresem już istnieje. Zaloguj się emailem i hasłem.';
    case 'auth/operation-not-allowed':
      return 'Logowanie przez Google jest wyłączone. Skontaktuj się z administratorem.';
    case 'auth/invalid-email':
      return 'Adres email ma niepoprawny format.';
    case 'auth/user-disabled':
      return 'To konto jest zablokowane. Skontaktuj się z administratorem.';
    case 'auth/too-many-requests':
      if (context === 'reset') return 'Wysłano za dużo próśb o link. Odczekaj kilka minut i spróbuj ponownie.';
      return 'Za dużo nieudanych prób. Odczekaj kilka minut i spróbuj ponownie.';
    case 'auth/network-request-failed':
      return 'Brak połączenia z internetem. Sprawdź połączenie i spróbuj ponownie.';
    case 'auth/email-already-in-use':
      return 'Konto z tym adresem email już istnieje.';
    case 'auth/weak-password':
      return 'Hasło jest za słabe. Użyj co najmniej 6 znaków.';
    case 'permission-denied':
      return 'Nie masz uprawnień do tej operacji.';
    case 'auth/missing-email':
      return 'Podaj adres email.';
    default:
      if (context === 'login') return 'Nie udało się zalogować. Spróbuj ponownie za chwilę.';
      if (context === 'reset') return 'Nie udało się wysłać linku. Spróbuj ponownie za chwilę.';
      if (context === 'change-password') return 'Nie udało się zmienić hasła. Spróbuj ponownie za chwilę.';
      return 'Nie udało się dodać użytkownika. Spróbuj ponownie za chwilę.';
  }
}
