import { AsyncStoragePlantRepository } from './async-storage-plant.repository';

describe('AsyncStoragePlantRepository - Mobile Persistence (TDD)', () => {
  let repo: AsyncStoragePlantRepository;

  beforeEach(() => {
    repo = new AsyncStoragePlantRepository();
  });

  it('debe iniciar con las 7 plantas semilla de Nuestro Jardín', async () => {
    const plants = await repo.getAllPlants();
    expect(plants.length).toBe(7);
    expect(plants[0].nickname).toContain('Doña Blanca');
  });

  it('debe actualizar los datos de una planta y persistirla', async () => {
    const plants = await repo.getAllPlants();
    const firstPlant = plants[0];

    firstPlant.roomLocation = 'Terraza Trasera';
    await repo.savePlant(firstPlant);

    const updated = await repo.getPlantById(firstPlant.id);
    expect(updated?.roomLocation).toBe('Terraza Trasera');
  });

  it('debe retornar el catálogo botánico con más de 30 especies', async () => {
    const catalog = await repo.getSpeciesCatalog();
    expect(catalog.length).toBeGreaterThanOrEqual(30);
  });
});
