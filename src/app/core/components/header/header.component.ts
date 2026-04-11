import { ChangeDetectionStrategy, Component, inject, computed } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../../auth/services/login.service';
import { map } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private loginService = inject(LoginService);
  private router = inject(Router);

  user = this.loginService.user;
  isAdmin = computed(() => this.user()?.role === 'admin');

  logout() {
    this.loginService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}
