import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { FloatLabel } from 'primeng/floatlabel';
import { Select } from 'primeng/select';
import { Checkbox } from 'primeng/checkbox';
import { Toast } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { SimulationResult, SimulationRequest, SoumettreRequest, ZoneAgences } from '../../../core/models/simulation.model';
import { SimulationService } from '../../../core/services/simulation.service';

@Component({
  selector: 'app-contact-form-dialog',
  standalone: true,
  imports: [Dialog, Button, InputText, FloatLabel, Select, Checkbox, Toast, FormsModule, DecimalPipe],
  templateUrl: './contact-form-dialog.html',
  providers: [MessageService]
})
export class ContactFormDialog implements OnInit {
  @Input() visible = false;
  @Input() result: SimulationResult | null = null;
  @Input() simulation: SimulationRequest | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onRetour = new EventEmitter<void>();

  private readonly simService = inject(SimulationService);
  private readonly messageService = inject(MessageService);

  nom = '';
  prenom = '';
  telephone = '';
  email = '';
  zoneCode: string | null = null;
  agenceCode: string | null = null;
  cgu_accepted = false;
  sending = false;

  zonesAgences: ZoneAgences[] = [];

  get zones() {
    return this.zonesAgences.map(z => ({ label: z.zone, value: z.zone }));
  }

  get filteredAgences() {
    const zone = this.zonesAgences.find(z => z.zone === this.zoneCode);
    return zone
      ? zone.agences.map(a => ({ label: a.nom, value: a.code_secondaire }))
      : [];
  }

  ngOnInit() {
    this.simService.getZones().subscribe({
      next: (res) => {
        this.zonesAgences = res;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger la liste des zones et agences.'
        });
      }
    });
  }

  get creditTypeLabel(): string {
    return this.simulation?.produit_code === 'CRED_CONSO_SN'
      ? 'Crédit conso'
      : (this.simulation?.produit_code ?? '');
  }

  onZoneChange() {
    this.agenceCode = null;
  }

  retour() {
    this.visibleChange.emit(false);
    this.onRetour.emit();
  }

  envoyer() {
    if (!this.nom || !this.prenom || !this.telephone || !this.email || !this.agenceCode) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Champs requis',
        detail: 'Veuillez remplir tous les champs obligatoires.'
      });
      return;
    }
    if (!this.cgu_accepted) {
      this.messageService.add({
        severity: 'warn',
        summary: 'CGU requises',
        detail: 'Veuillez accepter les conditions générales d\'utilisation.'
      });
      return;
    }
    if (!this.simulation) return;

    this.sending = true;
    const req: SoumettreRequest = {
      simulation: this.simulation,
      prospect: {
        nom: this.nom,
        prenom: this.prenom,
        telephone: this.telephone,
        email: this.email,
        zone_code: this.agenceCode
      }
    };

    this.simService.soumettre(req).subscribe({
      next: () => {
        this.sending = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Demande envoyée',
          detail: 'Votre demande a été soumise. Un conseiller CBAO vous contactera.'
        });
        this.visibleChange.emit(false);
        this.resetForm();
      },
      error: () => {
        this.sending = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Une erreur est survenue. Veuillez réessayer.'
        });
      }
    });
  }

  private resetForm() {
    this.nom = '';
    this.prenom = '';
    this.telephone = '';
    this.email = '';
    this.zoneCode = null;
    this.agenceCode = null;
    this.cgu_accepted = false;
  }
}
