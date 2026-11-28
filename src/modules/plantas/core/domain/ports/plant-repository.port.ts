import { Plant, CareLog, GardenSettings, Species } from '../entities/plant.entity';

export interface IPlantRepository {
  getAllPlants(): Promise<Plant[]>;
  getPlantById(id: string): Promise<Plant | null>;
  savePlant(plant: Plant): Promise<void>;
  deletePlant(id: string): Promise<void>;
  
  getCareLogs(plantId?: string): Promise<CareLog[]>;
  addCareLog(log: Omit<CareLog, 'id'>): Promise<CareLog>;

  getSettings(): Promise<GardenSettings>;
  updateSettings(settings: Partial<GardenSettings>): Promise<GardenSettings>;

  getSpeciesCatalog(): Promise<Species[]>;
}
