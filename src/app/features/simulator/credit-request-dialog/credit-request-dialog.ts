import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { Toast } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-credit-request-dialog',
  standalone: true,
  imports: [Dialog, Toast],
  templateUrl: './credit-request-dialog.html',
  providers: [MessageService]
})
export class CreditRequestDialog {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onRetour = new EventEmitter<void>();

  constructor(private messageService: MessageService) {}

  close() {
    this.visibleChange.emit(false);
  }

  dejaClient() {

    this.messageService.add({
      severity: 'info',
      summary: 'Redirection',
      detail: 'Redirection vers la page de connexion CBAO NET',
      life: 3500
    });
    setTimeout(() => this.close(), 3600);
    window.location.href = 'https://www.cbaonet.sn/client/login/auth';
  }

  devenirClient() {
    this.messageService.add({
      severity: 'info',
      summary: 'Redirection',
      detail: 'Redirection vers la page Entrée en Relation Client',
      life: 3500
    });
    setTimeout(() => this.close(), 3600);
    window.location.href = 'https://devenirclient.cbaobank.com/';
  }
}
