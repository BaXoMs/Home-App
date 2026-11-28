import {
  calcAvalanche,
  montoMensual,
  parsearNotificacionBancaria,
  rankingCAT,
} from './finanzas-engine';

describe('AppFinanzas Ported Engine', () => {
  it('computes monthly budget equivalents across frequencies', () => {
    expect(montoMensual(1000, 'quincenal')).toBe(2000);
    expect(montoMensual(1200, 'bimestral')).toBe(600);
  });

  it('parses BBVA and Nu bank notifications automatically', () => {
    const bbva = parsearNotificacionBancaria(
      'BBVA: Compra por $250.00 en OXXO JUAREZ con tu tarjeta *4321'
    );
    expect(bbva?.banco).toBe('BBVA');
    expect(bbva?.monto).toBe(250);
    expect(bbva?.categoria).toBe('Supermercado');
    expect(bbva?.tarjetaTerminacion).toBe('4321');

    const nu = parsearNotificacionBancaria(
      'Compra aprobada en AMAZON.COM por $1,450.00 con tu tarjeta Nu'
    );
    expect(nu?.banco).toBe('Nu');
    expect(nu?.monto).toBe(1450);
    expect(nu?.modalidad).toBe('en_linea');
  });

  it('calculates Avalanche debt payoff savings and CAT ranking', () => {
    const cards = {
      Nu: { s: 8000, l: 25000, m: 450, pngi: 8000, r: 65, cat: 92, co: 15, pa: 25 },
      BBVA: { s: 4500, l: 30000, m: 300, pngi: 4500, r: 42, cat: 58, co: 5, pa: 20 },
    };
    const ranked = rankingCAT(cards);
    expect(ranked[0].nombre).toBe('Nu');

    const avalanche = calcAvalanche(cards, 2500);
    expect(avalanche.mes).toBeGreaterThan(0);
    expect(avalanche.ahorro).toBeGreaterThan(0);
  });
});
