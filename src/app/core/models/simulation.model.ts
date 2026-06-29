export type ModeCalcul = 'calculer-echeance' | 'calculer-capacite-emprunt';

export interface Produit {
  code: string;
  code_pays: string;
  libelle_pays: string;
  libelle: string;
  montant_min: number;
  montant_max: number;
  duree_min_mois: number;
  duree_max_mois: number;
  taux_nominal_min: number;
  taux_nominal_max: number;
  taux_nominal_defaut?: number;
}

export interface CalculerEcheanceRequest {
  code_pays: string;
  produit_code: string;
  montant: number;
  duree_mois: number;
  taux: number;
}

export interface CalculerCapaciteRequest {
  code_pays: string;
  produit_code: string;
  mensualite: number;
  duree_mois: number;
  taux: number;
}

export interface Agence {
  code: string;
  code_secondaire: string;
  nom: string;
}

export interface ZoneAgences {
  zone: string;
  nb_agences: number;
  agences: Agence[];
}

export interface SimulationRequest {
  code_pays: string;
  produit_code: string;
  mode: ModeCalcul;
  montant: number;
  duree_mois: number;
  taux: number;
  mensualite?: number;
  salaire?: number;
}

export interface AmortissementRow {
  ligne: number;
  capital_debut: number;
  interets: number;
  amortissement: number;
  capital_fin: number;
  echeance: number;
}

export interface SimulationResult {
  montant_echeance: number;
  montant_total_credit: number;
  montant_total_interets: number;
  tableau_amortissement: AmortissementRow[];
}

export interface Prospect {
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
  zone_code: string;
}

export interface SoumettreRequest {
  simulation: SimulationRequest;
  prospect: Prospect;
}

export interface PartagerRequest {
  nom: string;
  prenom: string;
  email: string;
  cgu_accepted: boolean;
  simulation: SimulationRequest;
}
