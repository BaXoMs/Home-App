import { IPlantRepository } from '../domain/ports/plant-repository.port';
import { WateringCalculator } from '../domain/services/watering-calculator.service';
import { Plant } from '../domain/entities/plant.entity';

export class WaterPlantUseCase {
  constructor(
    private readonly repository: IPlantRepository,
    private readonly calculator: WateringCalculator
  ) {}

  async execute(plantId: string, performedBy: string, notes?: string): Promise<Plant> {
    const plant = await this.repository.getPlantById(plantId);
    if (!plant) {
      throw new Error(`Planta no encontrada: ${plantId}`);
    }

    const settings = await this.repository.getSettings();
    const now = new Date();

    const intervalDays = this.calculator.calculateInterval(
      plant.baseWateringDays,
      settings.currentSeason,
      plant.potType,
      settings.customSeasonFactor
    );

    const nextDate = this.calculator.calculateNextWateringDate(now, intervalDays);

    const updatedPlant: Plant = {
      ...plant,
      lastWateredAt: now.toISOString(),
      nextWateringAt: nextDate.toISOString(),
      lastWateredBy: performedBy,
      calculatedWateringDays: intervalDays,
    };

    await this.repository.savePlant(updatedPlant);

    await this.repository.addCareLog({
      plantId: plant.id,
      actionType: 'RIEGO',
      performedBy,
      performedAt: now.toISOString(),
      notes: notes || `Regada por ${performedBy}. Próximo ciclo en ${intervalDays} días.`,
    });

    return updatedPlant;
  }
}
