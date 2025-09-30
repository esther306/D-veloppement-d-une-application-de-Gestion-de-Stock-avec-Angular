import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FournisseurService } from '../../core/services/fournisseur.service';
import { FournisseurDto } from '../../models/fournisseur.models';
import { AuthService } from '../../core/services/auth.service';
import { PhotoService } from '../../core/services/photo.service';

@Component({
  selector: 'app-fournisseurs-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section>
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-semibold">Fournisseurs</h2>
        <button (click)="startCreate()" class="px-3 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800">Nouveau fournisseur</button>
      </div>

      <div class="overflow-x-auto bg-white border rounded-xl shadow-sm">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 font-medium text-gray-700">Photo</th>
              <th class="px-4 py-3 font-medium text-gray-700">Nom</th>
              <th class="px-4 py-3 font-medium text-gray-700">Prénom</th>
              <th class="px-4 py-3 font-medium text-gray-700">Email</th>
              <th class="px-4 py-3 font-medium text-gray-700">Téléphone</th>
              <th class="px-4 py-3 font-medium text-gray-700 w-40">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let f of fournisseurs" class="border-t">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <img *ngIf="f.photo; else noPhotoF" [src]="f.photo" alt="photo" class="h-12 w-12 rounded object-cover border" />
                  <ng-template #noPhotoF>
                    <div class="h-12 w-12 rounded bg-gray-100 border flex items-center justify-center text-gray-400">—</div>
                  </ng-template>
                  <label class="px-2 py-1 rounded border hover:bg-gray-50 cursor-pointer">
                    <input type="file" accept="image/*" class="hidden" (change)="onFournisseurPhotoChange(f, $event)" />
                    Importer
                  </label>
                </div>
              </td>
              <td class="px-4 py-3">{{ f.nom }}</td>
              <td class="px-4 py-3">{{ f.prenom }}</td>
              <td class="px-4 py-3">{{ f.mail }}</td>
              <td class="px-4 py-3">{{ f.numTel }}</td>
              <td class="px-4 py-3 space-x-2">
                <button (click)="startEdit(f)" class="px-2 py-1 rounded border hover:bg-gray-50">Éditer</button>
                <button (click)="remove(f)" class="px-2 py-1 rounded border border-red-300 text-red-700 hover:bg-red-50">Supprimer</button>
              </td>
            </tr>
            <tr *ngIf="fournisseurs.length === 0" class="border-t">
              <td colspan="6" class="px-4 py-6 text-center text-gray-500">Aucun fournisseur.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="editing" class="mt-6 bg-white border rounded-xl shadow-sm p-4">
        <h3 class="font-semibold mb-4">{{ form.value.id ? 'Modifier' : 'Créer' }} un fournisseur</h3>
        <form [formGroup]="form" (ngSubmit)="save()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="hidden" formControlName="id" />
          <div>
            <label for="nom" class="block text-sm font-medium text-gray-700 select-none">Nom <span class="text-red-600">*</span></label>
            <input id="nom" formControlName="nom" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('nom')?.touched && form.get('nom')?.invalid">
              <span *ngIf="form.get('nom')?.errors?.['required']">Nom requis.</span>
            </div>
          </div>
          <div>
            <label for="prenom" class="block text-sm font-medium text-gray-700 select-none">Prénom</label>
            <input id="prenom" formControlName="prenom" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
          </div>
          <div>
            <label for="mail" class="block text-sm font-medium text-gray-700 select-none">Email</label>
            <input id="mail" formControlName="mail" type="email" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
          </div>
          <div>
            <label for="numTel" class="block text-sm font-medium text-gray-700 select-none">Téléphone</label>
            <input id="numTel" formControlName="numTel" type="tel" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
          </div>

          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 select-none">Adresse</label>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-1">
              <input placeholder="Adresse 1" formControlName="adresse1" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
              <input placeholder="Adresse 2" formControlName="adresse2" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
              <input placeholder="Ville" formControlName="ville" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
              <input placeholder="Code postal" formControlName="codePostale" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
              <input placeholder="Pays" formControlName="pays" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 md:col-span-2" />
            </div>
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
export class FournisseursListComponent {
  private api = inject(FournisseurService);
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private photoApi = inject(PhotoService);

  fournisseurs: FournisseurDto[] = [];
  editing = false;
  saving = false;
  error: string | null = null;

  form = this.fb.group({
    id: [undefined as number | undefined],
    nom: ['', [Validators.required]],
    prenom: [''],
    mail: [''],
    numTel: [''],
    adresse1: [''],
    adresse2: [''],
    ville: [''],
    codePostale: [''],
    pays: ['']
  });

  constructor() { this.load(); }

  load() {
    this.api.findAll().subscribe({
      next: (data) => this.fournisseurs = data || [],
      error: (err) => this.error = err?.error?.message || 'Chargement impossible'
    });
  }

  startCreate() {
    this.form.reset({ id: undefined, nom: '', prenom: '', mail: '', numTel: '', adresse1: '', adresse2: '', ville: '', codePostale: '', pays: '' });
    this.editing = true;
  }

  startEdit(f: FournisseurDto) {
    this.form.patchValue({
      id: f.id,
      nom: f.nom || '',
      prenom: f.prenom || '',
      mail: f.mail || '',
      numTel: f.numTel || '',
      adresse1: f.adresse?.adresse1 || '',
      adresse2: f.adresse?.adresse2 || '',
      ville: f.adresse?.ville || '',
      codePostale: f.adresse?.codePostale || '',
      pays: f.adresse?.pays || ''
    });
    this.editing = true;
  }

  cancel() { this.editing = false; this.error = null; }

  save() {
    if (this.form.invalid) return;
    this.saving = true; this.error = null;
    const v = this.form.value;
    const dto: FournisseurDto = {
      id: v.id as any,
      nom: v.nom!, prenom: v.prenom || undefined,
      mail: v.mail || undefined, numTel: v.numTel || undefined,
      adresse: {
        adresse1: v.adresse1 || undefined,
        adresse2: v.adresse2 || undefined,
        ville: v.ville || undefined,
        codePostale: v.codePostale || undefined,
        pays: v.pays || undefined,
      },
      idEntreprise: this.auth.getEntrepriseId() ?? undefined
    };
    this.api.save(dto).subscribe({
      next: () => { this.saving = false; this.editing = false; this.load(); },
      error: (err) => { this.saving = false; this.error = err?.error?.message || 'Erreur enregistrement'; }
    });
  }

  remove(f: FournisseurDto) {
    if (!f.id) return;
    if (!confirm('Supprimer ce fournisseur ?')) return;
    this.api.delete(f.id).subscribe({
      next: () => this.load(),
      error: (err) => this.error = err?.error?.message || 'Suppression impossible'
    });
  }

  onFournisseurPhotoChange(f: FournisseurDto, e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files && input.files.length ? input.files[0] : null;
    if (!file || !f.id) { if (input) input.value = ''; return; }
    const title = `${f.nom || ''} ${f.prenom || ''}`.trim() || 'fournisseur';
    this.photoApi.upload('fournisseur', f.id, file, title).subscribe({
      next: () => { this.load(); if (input) input.value = ''; },
      error: (err) => { this.error = err?.error?.message || 'Téléversement impossible'; if (input) input.value = ''; }
    });
  }
}
