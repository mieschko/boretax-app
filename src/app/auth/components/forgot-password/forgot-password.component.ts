import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, Injector, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login.service';
import { authErrorMessage } from '../../utils/auth-error-message';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordComponent {
  private loginService = inject(LoginService);
  private route = inject(ActivatedRoute);
  private host = inject(ElementRef<HTMLElement>);
  private injector = inject(Injector);

  form = new FormGroup({
    email: new FormControl(this.route.snapshot.queryParamMap.get('email') ?? '', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  loading = signal(false);
  errorMessage = signal('');
  /** The address the link was sent to, or null before a successful send. */
  sentTo = signal<string | null>(null);

  get emailControl() {
    return this.form.controls.email;
  }

  showEmailError(): boolean {
    return this.emailControl.touched && this.emailControl.invalid;
  }

  onSubmit() {
    const email = this.emailControl.value.trim();
    this.emailControl.setValue(email);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.loading()) return;

    this.loading.set(true);
    this.errorMessage.set('');

    this.loginService.sendPasswordReset(email).subscribe({
      next: () => {
        this.loading.set(false);
        this.sentTo.set(email);
      },
      error: (err: { code?: string }) => {
        this.loading.set(false);
        this.errorMessage.set(authErrorMessage(err?.code, 'reset'));
      },
    });
  }

  /** Shows the form again, so the user can send the link to another address. */
  resetForm() {
    this.sentTo.set(null);
    // The clicked button is gone, so move focus to the field and select the old address.
    afterNextRender(
      () => {
        const input = this.host.nativeElement.querySelector('#reset-email') as HTMLInputElement | null;
        input?.focus();
        input?.select();
      },
      { injector: this.injector },
    );
  }
}
