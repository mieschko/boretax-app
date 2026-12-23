import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AddUserComponent } from './add-user.component';
import { LoginService } from '../../services/login.service';

function setup(addUserResult = of(undefined as void)) {
  const addUser = vi.fn().mockReturnValue(addUserResult);
  const navigate = vi.fn().mockResolvedValue(true);
  const add = vi.fn();
  TestBed.configureTestingModule({
    imports: [AddUserComponent],
    providers: [
      { provide: LoginService, useValue: { addUser } },
      { provide: Router, useValue: { navigate } },
      { provide: MessageService, useValue: { add } },
    ],
  });
  const component = TestBed.createComponent(AddUserComponent).componentInstance;
  component.form.patchValue({
    email: 'a@b.pl',
    password: 'haslo123',
    name: 'Jan',
    lastName: 'Kowalski',
    role: 'readonly',
  });
  return { component, navigate, add };
}

describe('AddUserComponent', () => {
  it('goes to the home page and shows a toast after a user is added', () => {
    const { component, navigate, add } = setup();
    component.onSubmit();
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }));
    expect(navigate).toHaveBeenCalledWith(['/']);
  });

  it('stays on the page when adding fails', () => {
    const { component, navigate } = setup(throwError(() => ({ code: 'auth/email-already-in-use' })));
    component.onSubmit();
    expect(navigate).not.toHaveBeenCalled();
    expect(component.errorMessage()).toContain('już istnieje');
  });
});
