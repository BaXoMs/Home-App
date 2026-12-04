import { HomeHubAggregatorService, HomeSnapshotInput } from './home-hub-aggregator.service';

describe('HomeHubAggregatorService', () => {
  const aggregator = new HomeHubAggregatorService();

  const sampleSnapshot: HomeSnapshotInput = {
    plants: { sedientas: 1, tocaHoy: 2, felices: 4 },
    aquarium: { tempC: 25.4, lampOn: true, heaterOn: false, status: 'OPTIMO' },
    servers: { rpiOnline: true, proxmoxEcoMode: true, activeServices: 8, totalServices: 8 },
    domotica: { activeLights: 4, activeScene: 'Tarde Cálida' },
    finanzas: { budgetUsedPercent: 68, availableAmount: 6400, nextDueLabel: 'Internet · Día 5' },
    recetas: { featuredRecipe: 'Panqué de Plátano', pausedForUpdates: true },
    mantenimiento: { nextTaskTitle: 'Filtro acuario', assignedTo: 'Mayetezi', pendingCount: 2 },
    camaras: { onlineCameras: 7, totalCameras: 7, lastEventLabel: 'Sin alertas críticas' },
  };

  it('builds live Bento widget summaries for ALL 8 home sections in Inicio', () => {
    const cards = aggregator.buildBentoCards(sampleSnapshot);
    expect(cards).toHaveLength(8);
    expect(cards.map((c) => c.sectionId)).toEqual([
      'plantas',
      'acuarios',
      'servidores',
      'domotica',
      'finanzas',
      'recetas',
      'mantenimiento',
      'camaras',
    ]);

    const recetasCard = cards.find((c) => c.sectionId === 'recetas');
    expect(recetasCard?.headline).toContain('En pausa');

    const acuariosCard = cards.find((c) => c.sectionId === 'acuarios');
    expect(acuariosCard?.headline).toContain('25.4°C');
  });

  it('computes weekly cross-section usage analytics and identifies top used module', () => {
    const analytics = aggregator.computeUsageAnalytics([
      { sectionId: 'plantas', interactions: 14 },
      { sectionId: 'acuarios', interactions: 22 },
      { sectionId: 'domotica', interactions: 19 },
      { sectionId: 'servidores', interactions: 9 },
    ]);
    expect(analytics.totalInteractions).toBe(64);
    expect(analytics.mostActiveSection).toBe('acuarios');
    expect(analytics.breakdown[0].percentage).toBe(34);
  });
});
