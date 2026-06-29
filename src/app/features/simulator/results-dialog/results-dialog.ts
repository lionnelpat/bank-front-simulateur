import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { SimulationResult, SimulationRequest } from '../../../core/models/simulation.model';

@Component({
  selector: 'app-results-dialog',
  standalone: true,
  imports: [Dialog, Button, TableModule, DecimalPipe],
  templateUrl: './results-dialog.html',
  styleUrls: ['./results-dialog.scss']
})
export class ResultsDialog {
  @Input() visible = false;
  @Input() result: SimulationResult | null = null;
  @Input() simulation: SimulationRequest | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onDemander = new EventEmitter<void>();
  @Output() onContacter = new EventEmitter<void>();

  close() {
    this.visibleChange.emit(false);
  }

  demander() {
    this.visibleChange.emit(false);
    this.onDemander.emit();
  }

  contacter() {
    this.visibleChange.emit(false);
    this.onContacter.emit();
  }
}
