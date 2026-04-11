import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from '../../../auth/services/login.service';
import { Menu } from 'primeng/menu';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [Menu],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);

  user = this.loginService.user;
  isAdmin = computed(() => this.user()?.role === 'admin');

  menuItems = computed<MenuItem[]>(() => {
    const items: MenuItem[] = [];
    
    if (this.isAdmin()) {
      items.push({
        label: 'Dodaj użytkownika',
        icon: 'pi pi-user-plus',
        command: () => this.router.navigate(['/add-user'])
      });
    }

    items.push({
      label: 'Wyloguj',
      icon: 'pi pi-sign-out',
      command: () => this.logout()
    });

    return items;
  });

  logout() {
    this.loginService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}
