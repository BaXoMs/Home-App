import {
  computeProductCosting,
  convertRecipeBatch,
  INITIAL_LEDGER_DATA,
  parseFreeformPurchases,
} from './recipe-ledger.service';

describe('ReceApp Ported Ledger & Converter Engine', () => {
  it('parses freeform ingredient purchases and auto-categorizes them', () => {
    const items = parseFreeformPurchases('harina selecta 250, bolsas kraft 90, gas 320');
    expect(items).toHaveLength(3);
    expect(items[0].category).toBe('Insumos');
    expect(items[1].category).toBe('Empaque');
    expect(items[2].category).toBe('Servicios');
  });

  it('computes per-piece cost and suggested price with target margin', () => {
    const concha = INITIAL_LEDGER_DATA.products[0];
    const report = computeProductCosting(concha, INITIAL_LEDGER_DATA);
    expect(report.costPerPiece).toBeGreaterThan(0);
    expect(report.suggestedPrice).toBeGreaterThan(report.costPerPiece);
  });

  it('converts natural Spanish batch requests like "voy a hacer 48 conchas"', () => {
    const result = convertRecipeBatch('voy a hacer 48 conchas', INITIAL_LEDGER_DATA);
    expect(result).not.toBeNull();
    expect(result?.factor).toBe(2);
    expect(result?.scaledIngredients[0].amount).toBe(2000);
  });
});
