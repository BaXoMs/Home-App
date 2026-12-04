import { AsyncStoragePlantRepository } from './async-storage-plant.repository';

describe('AsyncStoragePlantRepository - Mobile Persistence (TDD)', () => {
  let repo: AsyncStoragePlantRepository;

  beforeEach(() => {
    repo = new AsyncStoragePlantRepository();
  });

  it('debe iniciar limpio sin plantas ficticias para carga manual real', async () => {
    const plants = await repo.getAllPlants();
    expect(plants.length).toBe(0);
  });

  it('debe guardar, actualizar y persistir una planta agregada manualmente', async () => {
    await repo.savePlant({
      id: 'p-real-1',
      nickname: 'Monstera Sala',
      speciesName: 'Monstera Deliciosa',
      roomLocation: 'Sala',
      potType: 'BARRO',
      sunlightType: 'SEMISOMBRA',
      baseWateringDays: 7,
      calculatedWateringDays: 7,
      lastWateredAt: new Date().toISOString(),
      nextWateringAt: new Date().toISOString(),
      owner: 'AMBOS',
    });

    const saved = await repo.getPlantById('p-real-1');
    expect(saved?.nickname).toBe('Monstera Sala');

    if (saved) {
      saved.roomLocation = 'Terraza Trasera';
      await repo.savePlant(saved);
    }

    const updated = await repo.getPlantById('p-real-1');
    expect(updated?.roomLocation).toBe('Terraza Trasera');
  });

  it('debe retornar el catálogo botánico con más de 30 especies', async () => {
    const catalog = await repo.getSpeciesCatalog();
    expect(catalog.length).toBeGreaterThanOrEqual(30);
  });
});
