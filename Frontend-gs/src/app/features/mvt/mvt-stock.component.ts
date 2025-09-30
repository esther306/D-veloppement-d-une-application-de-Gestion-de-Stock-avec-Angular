import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MvtStkService, MvtStkDto } from '../../core/services/mvtstk.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-mvt-stock',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section>
      <h2 class="text-xl font-semibold mb-4">Mouvements de stock</h2>

      <form [formGroup]="queryForm" (ngSubmit)="load()" class="flex items-end gap-3 mb-4">
        <div>
          <label for="articleId" class="block text-sm font-medium text-gray-700 select-none">ID Article</label>
          <input id="articleId" type="number" formControlName="articleId" class="mt-1 block w-40 rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
        </div>
        <button class="px-3 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800">Charger</button>
      </form>

      <div class="mb-3 text-sm" *ngIf="stock !== null">Stock réel: <span class="font-semibold">{{ stock }}</span></div>

      <div class="overflow-x-auto bg-white border rounded-xl shadow-sm mb-6">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 font-medium text-gray-700">Date</th>
              <th class="px-4 py-3 font-medium text-gray-700">Type</th>
              <th class="px-4 py-3 font-medium text-gray-700">Quantité</th>
              <th class="px-4 py-3 font-medium text-gray-700">Source</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let m of mouvements" class="border-t">
              <td class="px-4 py-3">{{ m.dateMvt }}</td>
              <td class="px-4 py-3">{{ m.typeMvt }}</td>
              <td class="px-4 py-3">{{ m.quantite }}</td>
              <td class="px-4 py-3">{{ m.sourceMvt }}</td>
            </tr>
            <tr *ngIf="mouvements.length === 0" class="border-t">
              <td colspan="4" class="px-4 py-6 text-center text-gray-500">Aucun mouvement.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <form [formGroup]="entreeForm" (ngSubmit)="doEntree()" class="bg-white border rounded-xl shadow-sm p-4">
          <h3 class="font-semibold mb-3">Entrée</h3>
          <div>
            <label class="block text-sm font-medium text-gray-700 select-none">Quantité</label>
            <input type="number" formControlName="quantite" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
          </div>
          <button [disabled]="entreeForm.invalid" class="mt-3 px-3 py-2 rounded-md bg-emerald-600 text-white hover:bg-emerald-700">Valider</button>
        </form>

        <form [formGroup]="sortieForm" (ngSubmit)="doSortie()" class="bg-white border rounded-xl shadow-sm p-4">
          <h3 class="font-semibold mb-3">Sortie</h3>
          <div>
            <label class="block text-sm font-medium text-gray-700 select-none">Quantité</label>
            <input type="number" formControlName="quantite" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
          </div>
          <button [disabled]="sortieForm.invalid" class="mt-3 px-3 py-2 rounded-md bg-rose-600 text-white hover:bg-rose-700">Valider</button>
        </form>

        <form [formGroup]="correctionForm" (ngSubmit)="doCorrection()" class="bg-white border rounded-xl shadow-sm p-4">
          <h3 class="font-semibold mb-3">Correction</h3>
          <div>
            <label class="block text-sm font-medium text-gray-700 select-none">Quantité (+/-)</label>
            <input type="number" formControlName="quantite" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
          </div>
          <button [disabled]="correctionForm.invalid" class="mt-3 px-3 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700">Valider</button>
        </form>
      </div>

      <p *ngIf="error" class="mt-4 text-sm text-red-600">{{ error }}</p>
    </section>
  `
})
export class MvtStockComponent {
  private api = inject(MvtStkService);
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  queryForm = this.fb.group({ articleId: [0, [Validators.required]] });
  entreeForm = this.fb.group({ quantite: [0, [Validators.required, Validators.min(0.000001)]] });
  sortieForm = this.fb.group({ quantite: [0, [Validators.required, Validators.min(0.000001)]] });
  correctionForm = this.fb.group({ quantite: [0, [Validators.required]] });

  mouvements: MvtStkDto[] = [];
  stock: number | null = null;
  error: string | null = null;

  load() {
    this.error = null;
    const id = Number(this.queryForm.value.articleId || 0);
    if (!id) { this.mouvements = []; this.stock = null; return; }
    this.api.stockReelArticle(id).subscribe({ next: (s) => this.stock = s, error: (e) => this.error = e?.error?.message || 'Erreur stock' });
    this.api.mvtStkArticle(id).subscribe({ next: (list) => this.mouvements = list || [], error: (e) => this.error = e?.error?.message || 'Erreur liste' });
  }

  doEntree() {
    const id = Number(this.queryForm.value.articleId || 0);
    if (!id || this.entreeForm.invalid) return;
    const dto: MvtStkDto = {
      article: { id },
      quantite: Number(this.entreeForm.value.quantite || 0),
      typeMvt: 'ENTREE',
      dateMvt: new Date().toISOString(),
      idEntreprise: this.auth.getEntrepriseId() ?? undefined
    } as any;
    this.api.entree(dto).subscribe({ next: () => this.load(), error: (e) => this.error = e?.error?.message || 'Erreur entrée' });
  }

  doSortie() {
    const id = Number(this.queryForm.value.articleId || 0);
    if (!id || this.sortieForm.invalid) return;
    const dto: MvtStkDto = {
      article: { id },
      quantite: Number(this.sortieForm.value.quantite || 0),
      typeMvt: 'SORTIE',
      dateMvt: new Date().toISOString(),
      idEntreprise: this.auth.getEntrepriseId() ?? undefined
    } as any;
    this.api.sortie(dto).subscribe({ next: () => this.load(), error: (e) => this.error = e?.error?.message || 'Erreur sortie' });
  }

  doCorrection() {
    const id = Number(this.queryForm.value.articleId || 0);
    if (!id || this.correctionForm.invalid) return;
    const q = Number(this.correctionForm.value.quantite || 0);
    const dto: MvtStkDto = {
      article: { id },
      quantite: Math.abs(q),
      typeMvt: q >= 0 ? 'CORRECTION_POS' : 'CORRECTION_NEG',
      dateMvt: new Date().toISOString(),
      idEntreprise: this.auth.getEntrepriseId() ?? undefined
    } as any;
    const call = q >= 0 ? this.api.correctionPos(dto) : this.api.correctionNeg(dto);
    call.subscribe({ next: () => this.load(), error: (e) => this.error = e?.error?.message || 'Erreur correction' });
  }
}
