import { Plant, CareLog, GardenSettings } from '../domain/entities/plant.entity';
import { IPlantRepository } from '../domain/ports/plant-repository.port';
import { WateringCalculator } from '../domain/services/watering-calculator.service';
import { WaterPlantUseCase } from './water-plant.use-case';
import { PostponeWateringUseCase } from './postpone-watering.use-case';

// In-Memory Repository Mock para TDD
class InMemoryPlantRepository implements IPlantRepository {
  private plants: Map<string, Plant> = new Map();
  private logs: CareLog[] = [];
  private settings: GardenSettings = {
    currentSeason: 'OTONO',
    customSeasonFactor: 1.15,
    activeUser: 'Sofi',
  };

  async getAllPlants(): Promise<Plant[]> {
    return Array.from(this.plants.values());
  }

  async getPlantById(id: string): Promise<Plant | null> {
    return this.plants.get(id) || null;
  }

  async savePlant(plant: Plant): Promise<void> {
    this.plants.set(plant.id, plant);
  }

  async deletePlant(id: string): Promise<void> {
    this.plants.delete(id);
  }

  async getCareLogs(plantId?: string): Promise<CareLog[]> {
    if (plantId) {
      return this.logs.filter((l) => l.plantId === plantId);
    }
    return this.logs;
  }

  async addCareLog(log: Omit<CareLog, 'id'>): Promise<CareLog> {
    const newLog: CareLog = { ...log, id: `log-${Date.now()}` };
    this.logs.unshift(newLog);
    return newLog;
  }

  async getSettings(): Promise<GardenSettings> {
    return this.settings;
  }

  async updateSettings(settings: Partial<GardenSettings>): Promise<GardenSettings> {
    this.settings = { ...this.settings, ...settings };
    return this.settings;
  }

  async getSpeciesCatalog() {
    return [];
  }
}

describe('Use Cases - Gestión de Riego y Cuidados (TDD)', () => {
  let repository: InMemoryPlantRepository;
  let calculator: WateringCalculator;
  let waterPlantUseCase: WaterPlantUseCase;
  let postponeUseCase: PostponeWateringUseCase;

  const mockPlant: Plant = {
    id: 'p-test',
    nickname: 'Monstera Test',
    speciesName: 'Costilla de Adán',
    roomLocation: 'Sala',
    potType: 'BARRO',
    sunlightType: 'SEMISOMBRA',
    baseWateringDays: 7,
    calculatedWateringDays: 7,
    lastWateredAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    nextWateringAt: new Date().toISOString(),
    lastWateredBy: 'Alex',
    owner: 'SOFI',
  };

  beforeEach(async () => {
    repository = new InMemoryPlantRepository();
    await repository.savePlant({ ...mockPlant });
    calculator = new WateringCalculator();
    waterPlantUseCase = new WaterPlantUseCase(repository, calculator);
    postponeUseCase = new PostponeWateringUseCase(repository);
  });

  it('WaterPlantUseCase debe registrar el riego por el usuario activo, recalcular el próximo riego y guardar log', async () => {
    const updated = await waterPlantUseCase.execute('p-test', 'Sofi');

    expect(updated.lastWateredBy).toBe('Sofi');
    const lastWateredDate = new Date(updated.lastWateredAt);
    expect(Date.now() - lastWateredDate.getTime()).toBeLessThan(5000);

    // En otoño con factor 1.15 y maceta barro (0.85): round(7 * 1.15 * 0.85) = 7
    expect(updated.calculatedWateringDays).toBe(7);

    // Próximo riego debe ser hoy + 7 días
    const nextDate = new Date(updated.nextWateringAt);
    expect(nextDate.getTime()).toBeGreaterThan(lastWateredDate.getTime());

    // Debe haber registrado el log
    const logs = await repository.getCareLogs('p-test');
    expect(logs.length).toBe(1);
    expect(logs[0].actionType).toBe('RIEGO');
    expect(logs[0].performedBy).toBe('Sofi');
  });

  it('PostponeWateringUseCase debe postergar 2 días la fecha de riego sin alterar días calculados base', async () => {
    const originalNext = new Date(mockPlant.nextWateringAt).getTime();
    const updated = await postponeUseCase.execute('p-test', 'Alex', 2);

    const newNext = new Date(updated.nextWateringAt).getTime();
    const diffDays = Math.round((newNext - originalNext) / (1000 * 60 * 60 * 24));
    expect(diffDays).toBe(2);

    const logs = await repository.getCareLogs('p-test');
    expect(logs.length).toBe(1);
    expect(logs[0].actionType).toBe('POSPONER');
    expect(logs[0].performedBy).toBe('Alex');
  });
});
