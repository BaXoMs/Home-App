import { Plant, CareLog, GardenSettings, Species } from '../../core/domain/entities/plant.entity';
import { IPlantRepository } from '../../core/domain/ports/plant-repository.port';
import { BOTANICAL_CATALOG } from './seed-data';
import { readStorageItem, writeStorageItem } from '../../../../shared/storage/local-store';

const STORAGE_KEYS = {
  PLANTS: '@nuestro_jardin_plants_v2',
  LOGS: '@nuestro_jardin_logs_v2',
  SETTINGS: '@nuestro_jardin_settings_v2',
};

export class AsyncStoragePlantRepository implements IPlantRepository {
  private memoryPlants: Plant[] = [];
  private memoryLogs: CareLog[] = [];
  private memorySettings: GardenSettings = {
    currentSeason: 'OTONO',
    customSeasonFactor: 1.15,
    activeUser: 'Sofi',
  };

  async getAllPlants(): Promise<Plant[]> {
    const data = await readStorageItem(STORAGE_KEYS.PLANTS);
    if (data) {
      try {
        const parsed = JSON.parse(data) as Plant[];
        this.memoryPlants = parsed;
        return parsed;
      } catch {
        // Fallback to memory seed
      }
    }
    return this.memoryPlants;
  }

  async getPlantById(id: string): Promise<Plant | null> {
    const plants = await this.getAllPlants();
    return plants.find((p) => p.id === id) || null;
  }

  async savePlant(plant: Plant): Promise<void> {
    const plants = await this.getAllPlants();
    const index = plants.findIndex((p) => p.id === plant.id);

    if (index >= 0) {
      plants[index] = plant;
    } else {
      plants.unshift(plant);
    }

    this.memoryPlants = plants;
    await writeStorageItem(STORAGE_KEYS.PLANTS, JSON.stringify(plants));
  }

  async deletePlant(id: string): Promise<void> {
    const plants = await this.getAllPlants();
    const filtered = plants.filter((p) => p.id !== id);
    this.memoryPlants = filtered;
    await writeStorageItem(STORAGE_KEYS.PLANTS, JSON.stringify(filtered));
  }

  async getCareLogs(plantId?: string): Promise<CareLog[]> {
    let logs: CareLog[] = this.memoryLogs;
    const data = await readStorageItem(STORAGE_KEYS.LOGS);
    if (data) {
      try {
        logs = JSON.parse(data) as CareLog[];
        this.memoryLogs = logs;
      } catch {
        // Keep memory logs
      }
    }
    if (plantId) {
      return logs.filter((l) => l.plantId === plantId);
    }
    return logs;
  }

  async addCareLog(log: Omit<CareLog, 'id'>): Promise<CareLog> {
    const logs = await this.getCareLogs();
    const newLog: CareLog = {
      ...log,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    };

    logs.unshift(newLog);
    this.memoryLogs = logs;
    await writeStorageItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
    return newLog;
  }

  async getSettings(): Promise<GardenSettings> {
    const data = await readStorageItem(STORAGE_KEYS.SETTINGS);
    if (data) {
      try {
        const parsed = JSON.parse(data) as GardenSettings;
        this.memorySettings = parsed;
        return parsed;
      } catch {
        // Keep memory settings
      }
    }
    return this.memorySettings;
  }

  async updateSettings(settings: Partial<GardenSettings>): Promise<GardenSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    this.memorySettings = updated;
    await writeStorageItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    return updated;
  }

  async getSpeciesCatalog(): Promise<Species[]> {
    return BOTANICAL_CATALOG;
  }
}
