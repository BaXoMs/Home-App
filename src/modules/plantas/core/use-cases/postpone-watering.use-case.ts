import { IPlantRepository } from '../domain/ports/plant-repository.port';
import { Plant } from '../domain/entities/plant.entity';

export class PostponeWateringUseCase {
  constructor(private readonly repository: IPlantRepository) {}

  async execute(plantId: string, performedBy: string, additionalDays: number = 2): Promise<Plant> {
    const plant = await this.repository.getPlantById(plantId);
    if (!plant) {
      throw new Error(`Planta no encontrada: ${plantId}`);
    }

    const currentNext = new Date(plant.nextWateringAt);
    const postponedDate = new Date(currentNext);
    postponedDate.setDate(postponedDate.getDate() + additionalDays);

    const updatedPlant: Plant = {
      ...plant,
      nextWateringAt: postponedDate.toISOString(),
    };

    await this.repository.savePlant(updatedPlant);

    await this.repository.addCareLog({
      plantId: plant.id,
      actionType: 'POSPONER',
      performedBy,
      performedAt: new Date().toISOString(),
      notes: `Riego pospuesto +${additionalDays} días por ${performedBy} (sustrato aún húmedo).`,
    });

    return updatedPlant;
  }
}
