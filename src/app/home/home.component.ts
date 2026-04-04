import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { LoginService } from '../auth/services/login.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, AsyncPipe],
  template: `
    <div class="home-container">
      <h1>Witaj w Boretax App</h1>
      
      @if (user$ | async; as user) {
        <div class="user-info">
          <p>Zalogowano jako: <strong>{{ user.displayName || user.email }}</strong></p>
          <button (click)="logout()">Wyloguj się</button>
        </div>
      } @else {
        <div class="guest-info">
          <p>Nie jesteś zalogowany.</p>
          <a routerLink="/login" class="btn">Zaloguj się</a>
        </div>
      }
    </div>
  `,
  styles: [`
    .home-container {
      max-width: 600px;
      margin: 50px auto;
      text-align: center;
      padding: 20px;
      border: 1px solid #eee;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }
    .user-info, .guest-info {
      margin-top: 20px;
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
    button {
      padding: 10px 20px;
      background-color: #dc3545;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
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
