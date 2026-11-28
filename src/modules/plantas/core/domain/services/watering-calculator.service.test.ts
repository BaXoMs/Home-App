import { WateringCalculator } from './watering-calculator.service';
import { Season, PotType } from '../entities/plant.entity';

describe('WateringCalculator - Reglas Matemáticas y de Negocio (TDD)', () => {
  const calculator = new WateringCalculator();

  describe('Cálculo de intervalo de riego según estación y maceta', () => {
    it('debe calcular correctamente el caso de la guía: 7 días base, maceta de barro y verano', () => {
      // 7 * 0.8 * 0.85 = 4.76 => 5 días
      const baseDays = 7;
      const season: Season = 'VERANO';
      const pot: PotType = 'BARRO';

      const interval = calculator.calculateInterval(baseDays, season, pot);
      expect(interval).toBe(5);
    });

    it('debe calcular caso de otoño con maceta de cerámica (factores 1.0 y 1.0)', () => {
      // 6 * 1.0 * 1.0 = 6 días
      const interval = calculator.calculateInterval(6, 'OTONO', 'CERAMICA');
      expect(interval).toBe(6);
    });

    it('debe calcular caso de invierno con maceta de plástico (factores 1.4 y 1.0)', () => {
      // 7 * 1.4 * 1.0 = 9.8 => 10 días
      const interval = calculator.calculateInterval(7, 'INVIERNO', 'PLASTICO');
      expect(interval).toBe(10);
    });

    it('debe respetar un factor personalizado si se suministra', () => {
      // 10 base con factor manual 1.15x y maceta plástico (1.0) => round(10 * 1.15 * 1.0) = 12
      const interval = calculator.calculateInterval(10, 'OTONO', 'PLASTICO', 1.15);
      expect(interval).toBe(12);
    });

    it('nunca debe retornar menos de 1 día entre riegos', () => {
      const interval = calculator.calculateInterval(1, 'VERANO', 'BARRO');
      expect(interval).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Cálculo de próxima fecha de riego', () => {
    it('debe sumar los días calculados a la fecha de último riego', () => {
      const lastWatered = new Date('2026-11-01T10:00:00Z');
      const intervalDays = 6;

      const nextWatering = calculator.calculateNextWateringDate(lastWatered, intervalDays);
      expect(nextWatering.toISOString().startsWith('2026-11-07')).toBe(true);
    });
  });

  describe('Posponer riego (+2 días)', () => {
    it('debe postergar la fecha de riego por la cantidad de días especificada (por defecto 2)', () => {
      const currentNext = new Date('2026-11-09T10:00:00Z');
      const postponed = calculator.postponeWatering(currentNext, 2);

      expect(postponed.toISOString().startsWith('2026-11-11')).toBe(true);
    });
  });

  describe('Semáforo de Hidratación (Clasificación de Estados)', () => {
    const today = new Date('2026-11-09T12:00:00Z');

    it('debe clasificar como SEDIENTA si la fecha de riego venció en un día anterior', () => {
      const yesterday = new Date('2026-11-08T10:00:00Z');
      const result = calculator.getHydrationStatus(yesterday, today);

      expect(result.status).toBe('SEDIENTA');
      expect(result.daysDifference).toBe(-1);
      expect(result.label).toBe('Atrasada 1d');
    });

    it('debe clasificar como TOCA_HOY si la fecha de riego es hoy', () => {
      const todayWatering = new Date('2026-11-09T08:00:00Z');
      const result = calculator.getHydrationStatus(todayWatering, today);

      expect(result.status).toBe('TOCA_HOY');
      expect(result.daysDifference).toBe(0);
      expect(result.label).toBe('Toca hoy');
    });

    it('debe clasificar como FELIZ si la fecha de riego es en el futuro', () => {
      const futureDate = new Date('2026-11-13T10:00:00Z');
      const result = calculator.getHydrationStatus(futureDate, today);

      expect(result.status).toBe('FELIZ');
      expect(result.daysDifference).toBe(4);
      expect(result.label).toBe('En 4 días');
    });
  });

  describe('Anti Doble Riego y Etiquetado de Pareja', () => {
    it('debe indicar "Regó Tú" si el usuario activo es quien regó', () => {
      const label = calculator.getWhoWateredLabel('Sofi', 'Sofi', 7);
      expect(label).toBe('Regó Tú hace 7d');
    });

    it('debe indicar "Regó Ella" o "Regó Él" según corresponda si regó la otra persona', () => {
      const labelFromAlex = calculator.getWhoWateredLabel('Sofi', 'Alex', 5);
      expect(labelFromAlex).toBe('Regó Ella hace 5d');

      const labelFromSofi = calculator.getWhoWateredLabel('Alex', 'Sofi', 5);
      expect(labelFromSofi).toBe('Regó Él hace 5d');
    });

    it('debe manejar el caso de regado hoy', () => {
      const label = calculator.getWhoWateredLabel('Sofi', 'Sofi', 0);
      expect(label).toBe('Regó Tú hoy');
    });
  });
});
