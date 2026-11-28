import { MessageService } from 'primeng/api';
import { CookieService } from 'ngx-cookie-service';
import { AuthRequest } from 'src/app/models/interfaces/user/auth/AuthRequest';
import { SignupUserRequest } from './../../models/interfaces/user/SignupUserRequest';
import { UserService } from './../../services/user/user.service';
import { Component, OnDestroy } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnDestroy {
  private destroy$ = new Subject<void>();
  activeCard: 'login' | 'signup' | 'changePassword' = 'login';
  isLoading: boolean = false;

  loginForm = this.formBuilder.group({
    email: ['', Validators.required],
    password: ['', Validators.required],
  });

  signupForm = this.formBuilder.group({
    name: ['', Validators.required],
    email: ['', Validators.required],
    password: ['', Validators.required],
  });

  changePasswordForm = this.formBuilder.group({
    email: ['', Validators.required],
    old_password: ['', Validators.required],
    new_password: ['', Validators.required],
  });

  constructor(
    private formBuilder: FormBuilder,
    private userService: UserService,
    private cookieService: CookieService,
    private messageService: MessageService,
    private router: Router
  ) {}

  switchCard(card: 'login' | 'signup' | 'changePassword'): void {
    if (this.isLoading) {
      return;
    }
    this.activeCard = card;
  }

  onSubmitLoginForm(): void {
    if (this.loginForm.value && this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.userService
        .authUser(this.loginForm.value as AuthRequest)
        .pipe(
          takeUntil(this.destroy$),
          finalize(() => (this.isLoading = false))
        )
        .subscribe({
          next: (response) => {
            if (response) {
              this.cookieService.set('USER_INFO', response?.token);
              this.loginForm.reset();
              this.router.navigate(['/dashboard']);

              this.messageService.add({
                severity: 'success',
                summary: 'Sucesso',
                detail: `Bem-vindo ${response?.name}`,
                life: 2000,
              });
            }
          },
          error: (err) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Erro ao fazer login',
              life: 2000,
            });
            console.log(err);
          },
        });
    }
  }

  onSubmitSignupForm(): void {
    if (this.signupForm.valid && !this.isLoading) {
      this.isLoading = true;
      const signupData: SignupUserRequest = {
        name: this.signupForm.value.name as string,
        email: this.signupForm.value.email as string,
        password: this.signupForm.value.password as string,
      };
      this.userService
        .signupUser(signupData)
        .pipe(
          takeUntil(this.destroy$),
          finalize(() => (this.isLoading = false))
        )
        .subscribe({
          next: (response) => {
            this.signupForm.reset();
            this.activeCard = 'login';
            this.messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Usuario criado com sucesso',
              life: 2000,
            });
          },
          error: (err) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Erro ao criar Usuario',
              life: 2000,
            });
            console.log(err);
          },
        });
    }
  }

  onSubmitChangePasswordForm(): void {
    if (this.changePasswordForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.userService
        .changePassword(this.changePasswordForm.value)
        .pipe(
          takeUntil(this.destroy$),
          finalize(() => (this.isLoading = false))
        )
        .subscribe({
          next: (response) => {
            this.changePasswordForm.reset();
            this.activeCard = 'login';
            this.messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Senha alterada com sucesso!',
              life: 2000,
            });
          },
          error: (err) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Credenciais incorretas ao alterar senha',
              life: 2000,
            });
            console.log(err);
          },
        });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
