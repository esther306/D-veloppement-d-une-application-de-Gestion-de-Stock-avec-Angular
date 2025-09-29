import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-[80vh] grid grid-cols-1 md:grid-cols-[240px_1fr]">
      <aside class="border-r bg-white">
        <div class="p-4 font-semibold">Backoffice</div>
        <nav class="px-2 pb-4 text-sm space-y-1">
          <a routerLink="articles" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Articles</a>
          <a routerLink="categories" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Catégories</a>
          <a routerLink="clients" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Clients</a>
          <a routerLink="fournisseurs" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Fournisseurs</a>
          <a routerLink="commandes-clients" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Cmd. Clients</a>
          <a routerLink="commandes-fournisseurs" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Cmd. Fournisseurs</a>
          <a routerLink="mvt-stock" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Mouvements Stock</a>
          <a routerLink="ventes" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Ventes</a>
          <a routerLink="photos" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Photos</a>
          <a routerLink="change-password" routerLinkActive="bg-gray-100" class="block px-3 py-2 rounded">Mot de passe</a>
        </nav>
      </aside>
      <section class="p-4">
        <router-outlet />
      </section>
    </div>
  `
})
export class DashboardLayoutComponent {}
