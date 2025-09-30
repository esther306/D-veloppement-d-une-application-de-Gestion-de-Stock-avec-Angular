import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { VentesService, VentesDto } from '../../core/services/ventes.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-ventes-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section>
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-semibold">Ventes</h2>
        <button (click)="startCreate()" class="px-3 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800">Nouvelle vente</button>
      </div>

      <div class="overflow-x-auto bg-white border rounded-xl shadow-sm">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 font-medium text-gray-700">Code</th>
              <th class="px-4 py-3 font-medium text-gray-700">Commentaire</th>
              <th class="px-4 py-3 font-medium text-gray-700 w-40">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let v of ventes" class="border-t">
              <td class="px-4 py-3">{{ v.code }}</td>
              <td class="px-4 py-3">{{ v.commentaire }}</td>
              <td class="px-4 py-3 space-x-2">
                <button (click)="remove(v)" class="px-2 py-1 rounded border border-red-300 text-red-700 hover:bg-red-50">Supprimer</button>
              </td>
            </tr>
            <tr *ngIf="ventes.length === 0" class="border-t">
              <td colspan="3" class="px-4 py-6 text-center text-gray-500">Aucune vente.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="editing" class="mt-6 bg-white border rounded-xl shadow-sm p-4">
        <h3 class="font-semibold mb-4">Créer une vente</h3>
        <form [formGroup]="form" (ngSubmit)="save()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label for="code" class="block text-sm font-medium text-gray-700 select-none">Code <span class="text-red-600">*</span></label>
            <input id="code" formControlName="code" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('code')?.touched && form.get('code')?.invalid">
              <span *ngIf="form.get('code')?.errors?.['required']">Code requis.</span>
            </div>
          </div>
          <div class="md:col-span-2">
            <label for="commentaire" class="block text-sm font-medium text-gray-700 select-none">Commentaire</label>
            <textarea id="commentaire" formControlName="commentaire" rows="3" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900"></textarea>
          </div>
          <div class="md:col-span-2 flex items-center gap-3 mt-2">
            <button [disabled]="form.invalid || saving" class="px-4 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50">{{ saving ? 'Enregistrement...' : 'Enregistrer' }}</button>
            <button type="button" (click)="cancel()" class="px-4 py-2 rounded-md border hover:bg-gray-50">Annuler</button>
          </div>
        </form>
        <p *ngIf="error" class="mt-3 text-sm text-red-600">{{ error }}</p>
      </div>
    </section>
  `
})
export class VentesListComponent {
  private api = inject(VentesService);
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  ventes: VentesDto[] = [];
  editing = false;
  saving = false;
  error: string | null = null;

  form = this.fb.group({
    code: ['', [Validators.required]],
    commentaire: ['']
  });

  constructor() { this.load(); }

  load() {
    this.api.findAll().subscribe({
      next: (data) => this.ventes = data || [],
      error: (err) => this.error = err?.error?.message || 'Chargement impossible'
    });
  }

  startCreate() { this.form.reset({ code: '', commentaire: '' }); this.editing = true; }

  cancel() { this.editing = false; this.error = null; }

  save() {
    if (this.form.invalid) return;
    this.saving = true; this.error = null;
    const dto: VentesDto = {
      code: this.form.value.code!,
      commentaire: this.form.value.commentaire || undefined,
      dateVente: new Date().toISOString(),
      idEntreprise: this.auth.getEntrepriseId() ?? undefined,
      ligneVentes: []
    };
    this.api.save(dto).subscribe({
      next: () => { this.saving = false; this.editing = false; this.load(); },
      error: (err) => { this.saving = false; this.error = err?.error?.message || 'Erreur enregistrement'; }
    });
  }

  remove(v: VentesDto) {
    if (!v.id) return;
    if (!confirm('Supprimer cette vente ?')) return;
    this.api.delete(v.id).subscribe({
      next: () => this.load(),
      error: (err) => this.error = err?.error?.message || 'Suppression impossible'
    });
  }
}
