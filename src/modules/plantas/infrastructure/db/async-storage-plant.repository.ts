import { Plant, CareLog, GardenSettings, Species } from '../../core/domain/entities/plant.entity';
import { IPlantRepository } from '../../core/domain/ports/plant-repository.port';
import { BOTANICAL_CATALOG, INITIAL_USER_PLANTS } from './seed-data';

const STORAGE_KEYS = {
  PLANTS: '@nuestro_jardin_plants_v1',
  LOGS: '@nuestro_jardin_logs_v1',
  SETTINGS: '@nuestro_jardin_settings_v1',
};

export class AsyncStoragePlantRepository implements IPlantRepository {
  private memoryPlants: Plant[] = [...INITIAL_USER_PLANTS];
  private memoryLogs: CareLog[] = [
    {
      id: 'log-seed-1',
      plantId: 'p-1',
      actionType: 'RIEGO',
      performedBy: 'Sofi',
      performedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Riego con agua filtrada',
    },
    {
      id: 'log-seed-2',
      plantId: 'p-2',
      actionType: 'RIEGO',
      performedBy: 'Alex',
      performedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Riego abundante hasta que drenó',
    },
    {
      id: 'log-seed-3',
      plantId: 'p-3',
      actionType: 'RIEGO',
      performedBy: 'Sofi',
      performedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Rociado foliar en hojas',
    },
  ];
  private memorySettings: GardenSettings = {
    currentSeason: 'OTONO',
    customSeasonFactor: 1.15,
    activeUser: 'Sofi',
  };

  private hasWebStorage(): boolean {
    try {
      return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
    } catch {
      return false;
    }
  }

  private async readItem(key: string): Promise<string | null> {
    if (this.hasWebStorage()) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    }
    return null;
  }

  private async writeItem(key: string, value: string): Promise<void> {
    if (this.hasWebStorage()) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        // Ignore storage quota errors
      }
    }
  }

  async getAllPlants(): Promise<Plant[]> {
    if (this.hasWebStorage()) {
      const data = await this.readItem(STORAGE_KEYS.PLANTS);
      if (data) {
        return JSON.parse(data);
      }
      await this.writeItem(STORAGE_KEYS.PLANTS, JSON.stringify(INITIAL_USER_PLANTS));
      return [...INITIAL_USER_PLANTS];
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

    await this.writeItem(STORAGE_KEYS.PLANTS, JSON.stringify(plants));
    this.memoryPlants = plants;
  }

  async deletePlant(id: string): Promise<void> {
    const plants = await this.getAllPlants();
    const filtered = plants.filter((p) => p.id !== id);
    await this.writeItem(STORAGE_KEYS.PLANTS, JSON.stringify(filtered));
    this.memoryPlants = filtered;
  }

  async getCareLogs(plantId?: string): Promise<CareLog[]> {
    let logs: CareLog[] = this.memoryLogs;
    if (this.hasWebStorage()) {
      const data = await this.readItem(STORAGE_KEYS.LOGS);
      if (data) {
        logs = JSON.parse(data);
      } else {
        await this.writeItem(STORAGE_KEYS.LOGS, JSON.stringify(this.memoryLogs));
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
    await this.writeItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
    this.memoryLogs = logs;
    return newLog;
  }

  async getSettings(): Promise<GardenSettings> {
    if (this.hasWebStorage()) {
      const data = await this.readItem(STORAGE_KEYS.SETTINGS);
      if (data) {
        return JSON.parse(data);
      }
      await this.writeItem(STORAGE_KEYS.SETTINGS, JSON.stringify(this.memorySettings));
    }
    return this.memorySettings;
  }

  async updateSettings(settings: Partial<GardenSettings>): Promise<GardenSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...settings };
    await this.writeItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    this.memorySettings = updated;
    return updated;
  }

  async getSpeciesCatalog(): Promise<Species[]> {
    return BOTANICAL_CATALOG;
  }
}
