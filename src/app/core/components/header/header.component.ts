import { ChangeDetectionStrategy, Component, inject, computed, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../../auth/services/login.service';
import { Menu } from 'primeng/menu';
import { MenuItem, MessageService } from 'primeng/api';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [Menu, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  user = this.loginService.user;
  isAdmin = computed(() => this.user()?.role === 'admin');
  menuOpen = signal(false);

  menuItems = computed<MenuItem[]>(() => {
    const items: MenuItem[] = [];

    if (this.isAdmin()) {
      items.push({
        label: 'Dodaj użytkownika',
        icon: 'pi pi-user-plus',
        command: () => this.router.navigate(['/add-user']),
      });
    }

    items.push({
      label: 'Zmień hasło',
      icon: 'pi pi-key',
      command: () => this.router.navigate(['/change-password']),
    });

    items.push({
      label: 'Wyloguj',
      icon: 'pi pi-sign-out',
      command: () => this.logout(),
    });

    return items;
  });

  logout() {
    this.loginService.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () =>
        this.messageService.add({
          severity: 'error',
          summary: 'Nie udało się wylogować',
          detail: 'Sprawdź połączenie z internetem i spróbuj ponownie.',
        }),
    });
  }
}
