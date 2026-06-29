import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { InputNumber } from 'primeng/inputnumber';
import { Slider } from 'primeng/slider';
import { Select } from 'primeng/select';
import { Button } from 'primeng/button';
import { FloatLabel } from 'primeng/floatlabel';
import { Toast } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { SimulationService } from '../../core/services/simulation.service';
import { ModeCalcul, Produit, SimulationRequest, SimulationResult } from '../../core/models/simulation.model';
import { AmortizationDialog } from './amortization-dialog/amortization-dialog';
import { ShareDialog } from './share-dialog/share-dialog';
import { CreditRequestDialog } from './credit-request-dialog/credit-request-dialog';
import { ContactFormDialog } from './contact-form-dialog/contact-form-dialog';

@Component({
  selector: 'app-simulator',
  standalone: true,
  imports: [
    FormsModule,
    DecimalPipe,
    InputNumber, Slider, Select, Button, FloatLabel, Toast,
    AmortizationDialog, ShareDialog, CreditRequestDialog, ContactFormDialog
  ],
  templateUrl: './simulator.html',
  styleUrl: './simulator.scss',
  providers: [MessageService]
})
export class Simulator implements OnInit {
  private readonly simService = inject(SimulationService);
  private readonly messageService = inject(MessageService);

  readonly loading = signal(false);
  readonly produits = signal<Produit[]>([]);
  readonly result = signal<SimulationResult | null>(null);
  readonly simulation = signal<SimulationRequest | null>(null);

  readonly showAmortization = signal(false);
  readonly showShare = signal(false);
  readonly showCreditRequest = signal(false);
  readonly showContactForm = signal(false);
  readonly downloadingPdf = signal(false);

  readonly modes: { label: string; value: ModeCalcul }[] = [
    { label: 'Calculer la mensualité', value: 'calculer-echeance' },
    { label: 'Calculer la capacité d\'emprunt', value: 'calculer-capacite-emprunt' }
  ];

  produitCode: string | null = null;
  modeCalcul: ModeCalcul = 'calculer-echeance';
  salaire: number | null = null;
  montant = 10000000;
  mensualite = 200000;
  duree = 60;
  taux = 10.0;

  readonly features = [
    {
      icon: 'pi pi-bolt',
      title: 'Simulation instantanée',
      description: 'Résultats immédiats'
    },
    {
      icon: 'pi pi-tag',
      title: 'Taux compétitifs',
      description: 'Meilleurs offres'
    },
    {
      icon: 'pi pi-users',
      title: 'Accompagnement personnalisé',
      description: 'Conseillers experts'
    }
  ];

  ngOnInit() {
    this.simService.getProduits().subscribe({
      next: (produits) => {
        this.produits.set(produits);
        if (produits.length) {
          this.produitCode = produits[0].code;
          this.applyProduitBounds(produits[0]);
        }
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger la liste des produits de crédit.'
        });
      }
    });
  }

  get selectedProduit(): Produit | null {
    return this.produits().find(p => p.code === this.produitCode) ?? null;
  }

  get creditTypeLabel(): string {
    return this.selectedProduit?.libelle ?? '';
  }

  onProduitChange() {
    const produit = this.selectedProduit;
    if (produit) this.applyProduitBounds(produit);
  }

  private applyProduitBounds(produit: Produit) {
    this.duree = this.clamp(this.duree, produit.duree_min_mois, produit.duree_max_mois);
    const tauxDefaut = produit.taux_nominal_defaut ?? (produit.taux_nominal_min + produit.taux_nominal_max) / 2;
    this.taux = this.clamp(this.taux || tauxDefaut, produit.taux_nominal_min, produit.taux_nominal_max);
    this.montant = this.clamp(this.montant, produit.montant_min, produit.montant_max);
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  get tauxEndettement(): number {
    const r = this.result();
    if (!r || !this.salaire || this.salaire <= 0) return 0;
    return (r.montant_echeance / this.salaire) * 100;
  }

  get tauxEndettementStr(): string {
    return this.tauxEndettement.toFixed(1);
  }

  get tauxCouleur(): string {
    return this.tauxEndettement <= 33 ? '#22c55e' : '#ef4444';
  }

  get barreProgression(): number {
    return Math.min(this.tauxEndettement, 100);
  }

  lancer() {
    const produit = this.selectedProduit;
    if (!produit) {
      this.messageService.add({ severity: 'warn', summary: 'Type de crédit requis', detail: 'Veuillez sélectionner un type de crédit.' });
      return;
    }

    if (this.modeCalcul === 'calculer-echeance') {
      if (!this.montant || this.montant <= 0) {
        this.messageService.add({ severity: 'warn', summary: 'Montant requis', detail: 'Veuillez saisir un montant valide.' });
        return;
      }
    } else if (!this.mensualite || this.mensualite <= 0) {
      this.messageService.add({ severity: 'warn', summary: 'Mensualité requise', detail: 'Veuillez saisir une mensualité valide.' });
      return;
    }

    this.loading.set(true);

    const obs = this.modeCalcul === 'calculer-echeance'
      ? this.simService.calculerEcheance({
          code_pays: produit.code_pays,
          produit_code: produit.code,
          montant: this.montant,
          duree_mois: this.duree,
          taux: this.taux
        })
      : this.simService.calculerCapaciteEmprunt({
          code_pays: produit.code_pays,
          produit_code: produit.code,
          mensualite: this.mensualite,
          duree_mois: this.duree,
          taux: this.taux
        });

    obs.subscribe({
      next: (result) => {
        const montant = this.modeCalcul === 'calculer-echeance'
          ? this.montant
          : (result.tableau_amortissement[0]?.capital_debut ?? 0);

        this.result.set(result);
        this.simulation.set({
          code_pays: produit.code_pays,
          produit_code: produit.code,
          mode: this.modeCalcul,
          montant,
          duree_mois: this.duree,
          taux: this.taux,
          ...(this.modeCalcul === 'calculer-capacite-emprunt' ? { mensualite: this.mensualite } : {}),
          ...(this.salaire ? { salaire: this.salaire } : {})
        });
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur de simulation',
          detail: 'Impossible de contacter le serveur. Vérifiez que le microservice est démarré.'
        });
      }
    });
  }

  downloadRecap() {
    const simulation = this.simulation();
    if (!simulation) return;

    this.downloadingPdf.set(true);

    this.simService.telechargerPdf({
      code_pays: simulation.code_pays,
      produit_code: simulation.produit_code,
      montant: simulation.montant,
      duree_mois: simulation.duree_mois,
      taux: simulation.taux
    }).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `simulation-credit-${simulation.produit_code}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
        this.downloadingPdf.set(false);
      },
      error: () => {
        this.downloadingPdf.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur de téléchargement',
          detail: 'Impossible de générer le PDF. Veuillez réessayer dans quelques instants.'
        });
      }
    });
  }

}
