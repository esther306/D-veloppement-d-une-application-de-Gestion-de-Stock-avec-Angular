import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="max-w-xl">
      <h2 class="text-xl font-semibold mb-4">Changer le mot de passe</h2>
      <div class="text-sm text-gray-600 mb-3" *ngIf="currentEmail">Connecté en tant que <strong>{{ currentEmail }}</strong></div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label for="motDePasse" class="block text-sm font-medium text-gray-700 select-none">Nouveau mot de passe <span class="text-red-600">*</span></label>
          <input id="motDePasse" type="password" formControlName="motDePasse" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
          <div class="mt-1 text-sm text-red-600" *ngIf="form.get('motDePasse')?.touched && form.get('motDePasse')?.invalid">
            <span *ngIf="form.get('motDePasse')?.errors?.['required']">Requis.</span>
            <span *ngIf="form.get('motDePasse')?.errors?.['minlength']">Minimum 6 caractères.</span>
          </div>
        </div>
        <div>
          <label for="confirmMotDePasse" class="block text-sm font-medium text-gray-700 select-none">Confirmation <span class="text-red-600">*</span></label>
          <input id="confirmMotDePasse" type="password" formControlName="confirmMotDePasse" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
          <div class="mt-1 text-sm text-red-600" *ngIf="form.get('confirmMotDePasse')?.touched && form.get('confirmMotDePasse')?.invalid">
            <span *ngIf="form.get('confirmMotDePasse')?.errors?.['required']">Requis.</span>
            <span *ngIf="form.errors?.['mismatch']">Les mots de passe ne correspondent pas.</span>
          </div>
        </div>
        <button [disabled]="form.invalid || loading" class="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50">
          {{ loading ? 'Mise à jour...' : 'Mettre à jour' }}
        </button>
        <div *ngIf="message" class="mt-3 text-sm text-emerald-700">{{ message }}</div>
        <div *ngIf="error" class="mt-3 text-sm text-red-600">{{ error }}</div>
      </form>
    </section>
  `
})
export class ChangePasswordComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private auth = inject(AuthService);

  loading = false;
  error: string | null = null;
  message: string | null = null;
  userId: number | null = null;
  currentEmail: string | null = null;

  form = this.fb.group({
    motDePasse: ['', [Validators.required, Validators.minLength(6)]],
    confirmMotDePasse: ['', [Validators.required]]
  }, { validators: (group) => {
    const p = group.get('motDePasse')?.value;
    const c = group.get('confirmMotDePasse')?.value;
    return p && c && p !== c ? { mismatch: true } : null;
  }});

  constructor() {
    this.currentEmail = this.auth.getCurrentEmail();
    if (this.currentEmail) {
      this.userService.findByEmail(this.currentEmail).subscribe({
        next: (u) => this.userId = u?.id ?? null,
        error: () => this.userId = null
      });
    }
  }

  onSubmit() {
    if (this.form.invalid || !this.userId) { this.error = !this.userId ? 'Utilisateur introuvable.' : null; return; }
    this.loading = true; this.error = null; this.message = null;
    const dto = {
      id: this.userId!,
      motDePasse: this.form.value.motDePasse!,
      confirmMotDePasse: this.form.value.confirmMotDePasse!
    };
    this.userService.changePassword(dto).subscribe({
      next: () => { this.loading = false; this.message = 'Mot de passe changé avec succès.'; },
      error: (err) => { this.loading = false; this.error = err?.error?.message || 'Échec de la mise à jour.'; }
    });
  }
}
