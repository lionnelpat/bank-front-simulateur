import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { FloatLabel } from 'primeng/floatlabel';
import { Checkbox } from 'primeng/checkbox';
import { Toast } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { SimulationRequest } from '../../../core/models/simulation.model';
import { SimulationService } from '../../../core/services/simulation.service';

@Component({
  selector: 'app-share-dialog',
  standalone: true,
  imports: [Dialog, Button, InputText, FloatLabel, Checkbox, Toast, FormsModule],
  templateUrl: './share-dialog.html',
  providers: [MessageService]
})
export class ShareDialog {
  @Input() visible = false;
  @Input() simulation: SimulationRequest | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onRetour = new EventEmitter<void>();

  private readonly simService = inject(SimulationService);
  private readonly messageService = inject(MessageService);

  nom = '';
  prenom = '';
  email = '';
  cgu_accepted = false;
  sending = false;

  retour() {
    this.visibleChange.emit(false);
    this.onRetour.emit();
  }

  envoyer() {
    if (!this.nom || !this.prenom || !this.email) {
      this.messageService.add({ severity: 'warn', summary: 'Champs requis', detail: 'Veuillez remplir tous les champs obligatoires.' });
      return;
    }
    if (!this.cgu_accepted) {
      this.messageService.add({ severity: 'warn', summary: 'CGU requises', detail: 'Veuillez accepter les conditions générales d\'utilisation.' });
      return;
    }
    if (!this.simulation) return;

    this.sending = true;
    this.simService.partager({
      nom: this.nom,
      prenom: this.prenom,
      email: this.email,
      cgu_accepted: this.cgu_accepted,
      simulation: this.simulation
    }).subscribe({
      next: () => {
        this.sending = false;
        this.messageService.add({ severity: 'success', summary: 'Email envoyé', detail: 'Les résultats ont été envoyés avec succès.' });
        this.visibleChange.emit(false);
        this.resetForm();
      },
      error: () => {
        this.sending = false;
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Une erreur est survenue. Veuillez réessayer.' });
      }
    });
  }

  private resetForm() {
    this.nom = '';
    this.prenom = '';
    this.email = '';
    this.cgu_accepted = false;
  }
}
