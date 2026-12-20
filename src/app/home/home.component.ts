import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoginService } from '../auth/services/login.service';
import { RecordListComponent } from '../features/records/components/record-list/record-list.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, RecordListComponent],
  template: `
    @if (user() === undefined) {
      <p class="auth-loading" role="status">Sprawdzanie logowania…</p>
    } @else if (user()) {
      <app-record-list />
    } @else {
      <section class="card guest" aria-labelledby="guest-title">
        <h1 id="guest-title">Witaj w Boretax App</h1>
        <p>Nie jesteś zalogowany. Zaloguj się, aby zobaczyć rejestr obsługi klientów.</p>
        <a routerLink="/login" class="btn btn-primary">Zaloguj się</a>
      </section>
    }
  `,
  styles: [
    `
      .guest {
        width: min(100% - 2rem, 32rem);
        text-align: center;

        p {
          margin: 0.75rem 0 1.5rem;
          color: var(--text-muted);
        }
      }

      .auth-loading {
        margin: 3rem auto;
        text-align: center;
        color: var(--text-muted);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private loginService = inject(LoginService);
  user = this.loginService.user;
}
