export type PotType = 'BARRO' | 'PLASTICO' | 'CERAMICA';

export type SunlightType = 'SOL_DIRECTO' | 'SEMISOMBRA' | 'SOMBRA';

export type Season = 'PRIMAVERA' | 'VERANO' | 'OTONO' | 'INVIERNO';

export type HydrationStatus = 'SEDIENTA' | 'TOCA_HOY' | 'FELIZ';

export type PlantOwner = 'SOFI' | 'ALEX' | 'AMBOS';

export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  sunlightType: SunlightType;
  wateringIntervalDays: number;
  humidityLevel: 'BAJA' | 'MEDIA' | 'ALTA';
  soilType: string;
  isToxicPets: boolean;
  careTips: string;
  defaultImageUrl?: string;
}

export interface CareLog {
  id: string;
  plantId: string;
  actionType: 'RIEGO' | 'ABONO' | 'PODA' | 'TRASPLANTE' | 'POSPONER';
  performedBy: string; // 'Sofi' | 'Alex'
  performedAt: string; // ISO String
  notes?: string;
}

export interface Plant {
  id: string;
  nickname: string;
  speciesId?: string;
  speciesName: string;
  scientificName?: string;
  roomLocation: string;
  potType: PotType;
  sunlightType: SunlightType;
  baseWateringDays: number;
  calculatedWateringDays: number;
  lastWateredAt: string; // ISO String
  nextWateringAt: string; // ISO String
  lastWateredBy?: string; // e.g. 'Sofi', 'Alex'
  owner: PlantOwner;
  photoUrl?: string;
  notes?: string;
  isToxicPets?: boolean;
  careTips?: string;
}

export interface GardenSettings {
  currentSeason: Season;
  customSeasonFactor?: number;
  activeUser: 'Sofi' | 'Alex';
}
