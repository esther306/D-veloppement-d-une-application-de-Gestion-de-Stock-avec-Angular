import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ArticleService } from '../../core/services/article.service';
import { CategoryService } from '../../core/services/category.service';
import { ArticleDto } from '../../models/article.models';
import { CategoryDto } from '../../models/category.models';
import { LigneVenteDto } from '../../models/ligne-vente.models';
import { LigneCommandeClientDto } from '../../models/ligne-commande-client.models';
import { LigneCommandeFournisseurDto } from '../../models/ligne-commande-fournisseur.models';
import { AuthService } from '../../core/services/auth.service';
import { PhotoService } from '../../core/services/photo.service';

@Component({
  selector: 'app-articles-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section>
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-semibold">Articles</h2>
        <button (click)="startCreate()" class="px-3 py-2 rounded-md bg-gray-900 text-white hover:bg-gray-800">Nouvel article</button>
      </div>

      <div class="bg-white border rounded-xl shadow-sm p-4 mb-4">
        <form [formGroup]="searchForm" class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 select-none">Rechercher par code</label>
            <div class="mt-1 flex gap-2">
              <input formControlName="code" type="text" placeholder="Code article" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
              <button type="button" (click)="searchByCode()" class="px-3 py-2 rounded-md border hover:bg-gray-50">Chercher</button>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 select-none">Filtrer par catégorie</label>
            <div class="mt-1 flex gap-2">
              <select formControlName="categoryId" class="block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900">
                <option [ngValue]="undefined">Toutes</option>
                <option *ngFor="let c of categories" [ngValue]="c.id">{{ c.designation }}</option>
              </select>
              <button type="button" (click)="filterByCategory()" class="px-3 py-2 rounded-md border hover:bg-gray-50">Filtrer</button>
            </div>
          </div>
          <div class="flex items-end">
            <button type="button" (click)="resetFilters()" class="px-3 py-2 rounded-md border hover:bg-gray-50">Réinitialiser</button>
          </div>
        </form>
      </div>

      <div class="overflow-x-auto bg-white border rounded-xl shadow-sm">
        <table class="min-w-full text-left text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 font-medium text-gray-700">Photo</th>
              <th class="px-4 py-3 font-medium text-gray-700">Code</th>
              <th class="px-4 py-3 font-medium text-gray-700">Désignation</th>
              <th class="px-4 py-3 font-medium text-gray-700">Prix HT</th>
              <th class="px-4 py-3 font-medium text-gray-700">TVA</th>
              <th class="px-4 py-3 font-medium text-gray-700">Prix TTC</th>
              <th class="px-4 py-3 font-medium text-gray-700">Catégorie</th>
              <th class="px-4 py-3 font-medium text-gray-700 w-40">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let a of articles" class="border-t">
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <img *ngIf="a.photo; else noPhotoA" [src]="a.photo" alt="photo" class="h-12 w-12 rounded object-cover border" />
                  <ng-template #noPhotoA>
                    <div class="h-12 w-12 rounded bg-gray-100 border flex items-center justify-center text-gray-400">—</div>
                  </ng-template>
                  <label class="px-2 py-1 rounded border hover:bg-gray-50 cursor-pointer">
                    <input type="file" accept="image/*" class="hidden" (change)="onArticlePhotoChange(a, $event)" />
                    Importer
                  </label>
                </div>
              </td>
              <td class="px-4 py-3">{{ a.codeArticle }}</td>
              <td class="px-4 py-3">{{ a.designation }}</td>
              <td class="px-4 py-3">{{ a.prixUnitaireHt }}</td>
              <td class="px-4 py-3">{{ a.tauxTva }}</td>
              <td class="px-4 py-3">{{ a.prixUnitaireTtc }}</td>
              <td class="px-4 py-3">{{ a.category?.designation }}</td>
              <td class="px-4 py-3 space-x-2">
                <button (click)="startEdit(a)" class="px-2 py-1 rounded border hover:bg-gray-50">Éditer</button>
                <button (click)="remove(a)" class="px-2 py-1 rounded border border-red-300 text-red-700 hover:bg-red-50">Supprimer</button>
                <button (click)="showHistory(a)" class="px-2 py-1 rounded border border-indigo-300 text-indigo-700 hover:bg-indigo-50">Historique</button>
              </td>
            </tr>
            <tr *ngIf="articles.length === 0" class="border-t">
              <td colspan="8" class="px-4 py-6 text-center text-gray-500">Aucun article.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="selectedArticle" class="mt-6 space-y-6">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">Historique: {{ selectedArticle?.codeArticle }} - {{ selectedArticle?.designation }}</h3>
          <button (click)="closeHistory()" class="px-3 py-1.5 rounded-md border hover:bg-gray-50">Fermer</button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div class="px-4 py-2 border-b font-medium">Ventes</div>
            <table class="min-w-full text-left text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-3 py-2">Quantité</th>
                  <th class="px-3 py-2">PU</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let l of ventesHistory" class="border-t">
                  <td class="px-3 py-2">{{ l.quantite }}</td>
                  <td class="px-3 py-2">{{ l.prixUnitaire }}</td>
                </tr>
                <tr *ngIf="ventesHistory.length === 0" class="border-t">
                  <td colspan="2" class="px-3 py-4 text-center text-gray-500">Aucune vente</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div class="px-4 py-2 border-b font-medium">Cmd Clients</div>
            <table class="min-w-full text-left text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-3 py-2">Quantité</th>
                  <th class="px-3 py-2">PU</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let l of cmdClientHistory" class="border-t">
                  <td class="px-3 py-2">{{ l.quantite }}</td>
                  <td class="px-3 py-2">{{ l.prixUnitaire }}</td>
                </tr>
                <tr *ngIf="cmdClientHistory.length === 0" class="border-t">
                  <td colspan="2" class="px-3 py-4 text-center text-gray-500">Aucune ligne</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div class="px-4 py-2 border-b font-medium">Cmd Fournisseurs</div>
            <table class="min-w-full text-left text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-3 py-2">Quantité</th>
                  <th class="px-3 py-2">PU</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let l of cmdFournisseurHistory" class="border-t">
                  <td class="px-3 py-2">{{ l.quantite }}</td>
                  <td class="px-3 py-2">{{ l.prixUnitaire }}</td>
                </tr>
                <tr *ngIf="cmdFournisseurHistory.length === 0" class="border-t">
                  <td colspan="2" class="px-3 py-4 text-center text-gray-500">Aucune ligne</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div *ngIf="editing" class="mt-6 bg-white border rounded-xl shadow-sm p-4">
        <h3 class="font-semibold mb-4">{{ form.value.id ? 'Modifier' : 'Créer' }} un article</h3>
        <form [formGroup]="form" (ngSubmit)="save()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="hidden" formControlName="id" />
          <div>
            <label for="codeArticle" class="block text-sm font-medium text-gray-700 select-none">Code <span class="text-red-600">*</span></label>
            <input id="codeArticle" formControlName="codeArticle" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('codeArticle')?.touched && form.get('codeArticle')?.invalid">
              <span *ngIf="form.get('codeArticle')?.errors?.['required']">Code requis.</span>
            </div>
          </div>
          <div>
            <label for="designation" class="block text-sm font-medium text-gray-700 select-none">Désignation <span class="text-red-600">*</span></label>
            <input id="designation" formControlName="designation" type="text" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('designation')?.touched && form.get('designation')?.invalid">
              <span *ngIf="form.get('designation')?.errors?.['required']">Désignation requise.</span>
            </div>
          </div>
          <div>
            <label for="prixUnitaireHt" class="block text-sm font-medium text-gray-700 select-none">Prix HT</label>
            <input id="prixUnitaireHt" formControlName="prixUnitaireHt" type="number" step="0.01" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('prixUnitaireHt')?.touched && form.get('prixUnitaireHt')?.invalid">
              <span *ngIf="form.get('prixUnitaireHt')?.errors?.['required']">Prix HT requis.</span>
              <span *ngIf="form.get('prixUnitaireHt')?.errors?.['min']">Doit être ≥ 0.</span>
            </div>
          </div>
          <div>
            <label for="tauxTva" class="block text-sm font-medium text-gray-700 select-none">TVA</label>
            <input id="tauxTva" formControlName="tauxTva" type="number" step="0.01" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900" />
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('tauxTva')?.touched && form.get('tauxTva')?.invalid">
              <span *ngIf="form.get('tauxTva')?.errors?.['required']">TVA requise.</span>
              <span *ngIf="form.get('tauxTva')?.errors?.['min']">Doit être ≥ 0.</span>
            </div>
          </div>
          <div>
            <label for="prixUnitaireTtc" class="block text-sm font-medium text-gray-700 select-none">Prix TTC</label>
            <input id="prixUnitaireTtc" formControlName="prixUnitaireTtc" type="number" step="0.01" [readonly]="true" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900 bg-gray-50" />
            <div class="mt-1 text-sm text-gray-500">Calculé automatiquement: HT × (1 + TVA/100)</div>
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('prixUnitaireTtc')?.touched && form.get('prixUnitaireTtc')?.invalid">
              <span *ngIf="form.get('prixUnitaireTtc')?.errors?.['required']">Prix TTC requis.</span>
              <span *ngIf="form.get('prixUnitaireTtc')?.errors?.['min']">Doit être ≥ 0.</span>
            </div>
          </div>
          <div>
            <label for="categoryId" class="block text-sm font-medium text-gray-700 select-none">Catégorie <span class="text-red-600">*</span></label>
            <select id="categoryId" [value]="form.value.categoryId" (change)="onCategoryChange($event)" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-gray-900 focus:ring-gray-900">
              <option [value]="null">--</option>
              <option *ngFor="let c of categories" [value]="c.id">{{ c.designation }}</option>
            </select>
            <div class="mt-1 text-sm text-red-600" *ngIf="form.get('categoryId')?.touched && form.get('categoryId')?.invalid">
              <span *ngIf="form.get('categoryId')?.errors?.['required']">Catégorie requise.</span>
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
export class ArticlesListComponent {
  private api = inject(ArticleService);
  private categoriesApi = inject(CategoryService);
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private photoApi = inject(PhotoService);

  categories: CategoryDto[] = [];
  articles: ArticleDto[] = [];
  searchForm = this.fb.group({ code: [''], categoryId: [undefined as number | undefined] });
  editing = false;
  saving = false;
  error: string | null = null;

  selectedArticle: ArticleDto | null = null;
  ventesHistory: LigneVenteDto[] = [];
  cmdClientHistory: LigneCommandeClientDto[] = [];
  cmdFournisseurHistory: LigneCommandeFournisseurDto[] = [];

  form = this.fb.group({
    id: [undefined as number | undefined],
    codeArticle: ['', [Validators.required]],
    designation: ['', [Validators.required]],
    prixUnitaireHt: [0 as number | undefined, [Validators.required, Validators.min(0)]],
    tauxTva: [0 as number | undefined, [Validators.required, Validators.min(0)]],
    prixUnitaireTtc: [0 as number | undefined, [Validators.required, Validators.min(0)]],
    categoryId: [undefined as number | undefined, [Validators.required]]
  });

  constructor() {
    this.load();
    this.categoriesApi.findAll().subscribe({ next: (data) => this.categories = data || [] });
    this.form.get('prixUnitaireHt')?.valueChanges.subscribe(() => this.computeTtc());
    this.form.get('tauxTva')?.valueChanges.subscribe(() => this.computeTtc());
  }

  load() {
    this.api.findAll().subscribe({
      next: (data) => this.articles = data || [],
      error: (err) => this.error = err?.error?.message || 'Chargement impossible'
    });
  }

  searchByCode() {
    const code = (this.searchForm.value.code || '').trim();
    if (!code) { this.load(); return; }
    this.api.findByCode(code).subscribe({
      next: (a) => this.articles = a ? [a] : [],
      error: () => this.articles = []
    });
  }

  filterByCategory() {
    const id = this.searchForm.value.categoryId as number | undefined;
    if (!id) { this.load(); return; }
    this.api.findAllByCategory(id).subscribe({
      next: (list) => this.articles = list || [],
      error: () => this.articles = []
    });
  }

  resetFilters() {
    this.searchForm.reset({ code: '', categoryId: undefined });
    this.load();
  }

  startCreate() {
    this.form.reset({ id: undefined, codeArticle: '', designation: '', prixUnitaireHt: undefined, tauxTva: undefined, prixUnitaireTtc: undefined, categoryId: undefined });
    this.editing = true;
  }

  startEdit(a: ArticleDto) {
    this.form.patchValue({
      id: a.id,
      codeArticle: a.codeArticle || '',
      designation: a.designation || '',
      prixUnitaireHt: a.prixUnitaireHt as any,
      tauxTva: a.tauxTva as any,
      prixUnitaireTtc: a.prixUnitaireTtc as any,
      categoryId: a.category?.id as any
    });
    this.computeTtc();
    this.editing = true;
  }

  onCategoryChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    const id = value ? Number(value) : undefined;
    this.form.patchValue({ categoryId: id });
  }

  cancel() {
    this.editing = false;
    this.error = null;
  }

  save() {
    if (this.form.invalid) return;
    this.saving = true;
    this.error = null;
    const v = this.form.value;
    const dto: ArticleDto = {
      id: v.id as any,
      codeArticle: v.codeArticle!,
      designation: v.designation!,
      prixUnitaireHt: v.prixUnitaireHt as any,
      tauxTva: v.tauxTva as any,
      prixUnitaireTtc: v.prixUnitaireTtc as any,
      idEntreprise: this.auth.getEntrepriseId() ?? undefined,
      category: v.categoryId ? { id: v.categoryId } as any : undefined
    };
    this.api.save(dto).subscribe({
      next: () => { this.saving = false; this.editing = false; this.load(); },
      error: (err) => { this.saving = false; this.error = err?.error?.message || 'Erreur enregistrement'; }
    });
  }

  remove(a: ArticleDto) {
    if (!a.id) return;
    if (!confirm('Supprimer cet article ?')) return;
    this.api.delete(a.id).subscribe({
      next: () => this.load(),
      error: (err) => this.error = err?.error?.message || 'Suppression impossible'
    });
  }

  showHistory(a: ArticleDto) {
    if (!a.id) return;
    this.selectedArticle = a;
    this.ventesHistory = [];
    this.cmdClientHistory = [];
    this.cmdFournisseurHistory = [];
    this.api.historiqueVentes(a.id).subscribe({ next: (d) => this.ventesHistory = d || [] });
    this.api.historiqueCommandeClient(a.id).subscribe({ next: (d) => this.cmdClientHistory = d || [] });
    this.api.historiqueCommandeFournisseur(a.id).subscribe({ next: (d) => this.cmdFournisseurHistory = d || [] });
  }

  closeHistory() {
    this.selectedArticle = null;
    this.ventesHistory = [];
    this.cmdClientHistory = [];
    this.cmdFournisseurHistory = [];
  }

  private computeTtc() {
    const ht = Number(this.form.get('prixUnitaireHt')?.value ?? 0);
    const tva = Number(this.form.get('tauxTva')?.value ?? 0);
    if (Number.isFinite(ht) && Number.isFinite(tva)) {
      const ttc = +(ht * (1 + (tva / 100))).toFixed(2);
      this.form.patchValue({ prixUnitaireTtc: ttc }, { emitEvent: false });
    }
  }

  onArticlePhotoChange(a: ArticleDto, e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files && input.files.length ? input.files[0] : null;
    if (!file || !a.id) { if (input) input.value = ''; return; }
    const title = a.codeArticle || a.designation || 'article';
    this.photoApi.upload('article', a.id, file, title).subscribe({
      next: () => { this.load(); if (input) input.value = ''; },
      error: (err) => { this.error = err?.error?.message || 'Téléversement impossible'; if (input) input.value = ''; }
    });
  }
}
