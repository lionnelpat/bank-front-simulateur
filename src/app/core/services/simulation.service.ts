import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Produit,
  CalculerEcheanceRequest,
  CalculerCapaciteRequest,
  SimulationResult,
  SoumettreRequest,
  PartagerRequest,
  ZoneAgences
} from '../models/simulation.model';

@Injectable({ providedIn: 'root' })
export class SimulationService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  getProduits(): Observable<Produit[]> {
    return this.http.get<Produit[]>(`${this.base}/simulations/produits`);
  }

  calculerEcheance(req: CalculerEcheanceRequest): Observable<SimulationResult> {
    return this.http.post<SimulationResult>(`${this.base}/simulations/calculer-echeance`, req);
  }

  calculerCapaciteEmprunt(req: CalculerCapaciteRequest): Observable<SimulationResult> {
    return this.http.post<SimulationResult>(`${this.base}/simulations/calculer-capacite-emprunt`, req);
  }

  soumettre(req: SoumettreRequest): Observable<unknown> {
    return this.http.post(`${this.base}/simulations/soumettre`, req);
  }

  partager(req: PartagerRequest): Observable<unknown> {
    return this.http.post(`${this.base}/simulations/partager`, req);
  }

  telechargerPdf(req: CalculerEcheanceRequest): Observable<Blob> {
    return this.http.post(`${this.base}/simulations/pdf`, req, { responseType: 'blob' });
  }

  getZones(): Observable<ZoneAgences[]> {
    return this.http.get<ZoneAgences[]>(`${this.base}/simulations/zones`);
  }
}
