import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Dialog } from 'primeng/dialog';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { SimulationResult } from '../../../core/models/simulation.model';

@Component({
  selector: 'app-amortization-dialog',
  standalone: true,
  imports: [Dialog, Button, TableModule, DecimalPipe],
  templateUrl: './amortization-dialog.html',
})
export class AmortizationDialog {
  @Input() visible = false;
  @Input() result: SimulationResult | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();

  close() {
    this.visibleChange.emit(false);
  }
}
