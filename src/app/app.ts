import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly navItems = [
    { label: 'Accueil', icon: 'pi pi-chart-bar', route: '/' },
    { label: 'Consultations', icon: 'pi pi-file-edit', route: '/consultations' },
    { label: 'Opérations', icon: 'pi pi-arrow-right-arrow-left', route: '/operations' },
    { label: 'Transferts', icon: 'pi pi-arrows-h', route: '/transferts' },
    { label: 'Documents', icon: 'pi pi-file', route: '/documents' },
    { label: 'Services', icon: 'pi pi-th-large', route: '/services' },
  ];

  readonly user = { name: 'Mohammad Diop' };
}
