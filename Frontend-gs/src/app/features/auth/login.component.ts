import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-[70vh] flex items-center justify-center px-4">
      <div class="w-full max-w-md bg-white border rounded-xl shadow-sm p-6">
        <h2 class="text-2xl font-semibold mb-6">Log in</h2>
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label for="login" class="block text-sm font-medium text-gray-700 select-none cursor-pointer">Login</label>
            <input id="login" formControlName="login" type="text" autocomplete="username" class="pointer-events-auto mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" placeholder="email or username" />
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('login')?.touched && form.get('login')?.invalid">
              <span *ngIf="form.get('login')?.errors?.['required']">Login est requis.</span>
              <span *ngIf="form.get('login')?.errors?.['minlength']">Minimum 3 caractères.</span>
            </div>
          </div>
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 select-none cursor-pointer">Password</label>
            <input id="password" formControlName="password" type="password" autocomplete="current-password" class="pointer-events-auto mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('password')?.touched && form.get('password')?.invalid">
              <span *ngIf="form.get('password')?.errors?.['required']">Mot de passe requis.</span>
              <span *ngIf="form.get('password')?.errors?.['minlength']">Minimum 4 caractères.</span>
            </div>
          </div>
          <button [disabled]="form.invalid || loading" class="w-full inline-flex items-center justify-center px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50">
            {{ loading ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>
        <p class="text-sm text-gray-600 mt-4">Don't have an account? <a routerLink="/register" class="text-gray-900 underline">Sign up</a></p>
        <p *ngIf="error" class="text-sm text-red-600 mt-3">{{ error }}</p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = false;
  error: string | null = null;

  form = this.fb.group({
    login: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(4)]]
  });

  onSubmit(): void {
    this.error = null;
    if (this.form.invalid) return;
    this.loading = true;
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
    this.auth.login(this.form.value as any).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Login failed. Please check your credentials.';
      }
    });
  }
}
