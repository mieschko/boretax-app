import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { LoginService } from '../auth/services/login.service';
import { RecordListComponent } from '../features/records/components/record-list/record-list.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, AsyncPipe, RecordListComponent],
  template: `
    <div class="home-container">
      @if (user$ | async; as user) {
        <app-record-list />
      } @else {
        <div class="guest-info">
          <h1>Witaj w Boretax App</h1>
          <p>Nie jesteś zalogowany.</p>
          <a routerLink="/login" class="btn">Zaloguj się</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .home-container {
      max-width: 1200px;
      margin: 50px auto;
      text-align: center;
      padding: 20px;
    }
    .guest-info {
      margin-top: 20px;
      margin-bottom: 2rem;
      border: 1px solid #eee;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      padding: 40px;
    }
    .btn {
      display: inline-block;
      padding: 10px 20px;
      background-color: #007bff;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      margin-top: 10px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private loginService = inject(LoginService);
  user$ = this.loginService.user$;

  logout() {
    this.loginService.logout().subscribe();
  }
}
