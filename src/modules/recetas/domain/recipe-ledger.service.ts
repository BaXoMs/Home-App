export type PurchaseCategory = 'Insumos' | 'Empaque' | 'Servicios' | 'Otros';

export interface RecipeIngredient {
  id: string;
  name: string;
  amount: number;
  unit: string;
}

export interface ProductItem {
  id: string;
  name: string;
  yieldPieces: number;
  targetMargin: number;
  ingredients: RecipeIngredient[];
}

export interface Purchase {
  id: string;
  name: string;
  category: PurchaseCategory;
  amount: number;
  assignedTo: string;
  date: string;
}

export interface Sale {
  id: string;
  product: string;
  qty: number;
  price: number;
  date: string;
}

export interface LedgerData {
  products: ProductItem[];
  purchases: Purchase[];
  sales: Sale[];
}

export interface ProductCosting {
  productId: string;
  productName: string;
  yieldPieces: number;
  targetMargin: number;
  ownPurchases: number;
  allocatedGeneral: number;
  totalCost: number;
  costPerPiece: number;
  suggestedPrice: number;
  profitPerPiece: number;
  unitsSold: number;
  revenue: number;
  estimatedProfit: number;
}

export interface ConversionResult {
  product: ProductItem;
  requestedQty: number;
  factor: number;
  scaledIngredients: Array<{ name: string; amount: number; unit: string }>;
  totalCostEstimate: number;
  suggestedSaleTotal: number;
  estimatedProfitTotal: number;
}

export const INITIAL_LEDGER_DATA: LedgerData = {
  products: [
    {
      id: 'prod-concha',
      name: 'Concha',
      yieldPieces: 24,
      targetMargin: 0.45,
      ingredients: [
        { id: 'i1', name: 'Harina de trigo', amount: 1000, unit: 'g' },
        { id: 'i2', name: 'Azúcar estándar', amount: 250, unit: 'g' },
        { id: 'i3', name: 'Mantequilla', amount: 200, unit: 'g' },
        { id: 'i4', name: 'Huevos', amount: 4, unit: 'pza' },
        { id: 'i5', name: 'Levadura fresca', amount: 40, unit: 'g' },
        { id: 'i6', name: 'Leche tibia', amount: 350, unit: 'ml' },
        { id: 'i7', name: 'Sal fina', amount: 10, unit: 'g' },
      ],
    },
    {
      id: 'prod-cuernito',
      name: 'Cuernito',
      yieldPieces: 20,
      targetMargin: 0.5,
      ingredients: [
        { id: 'i1', name: 'Harina de trigo', amount: 800, unit: 'g' },
        { id: 'i2', name: 'Mantequilla para empaste', amount: 350, unit: 'g' },
        { id: 'i3', name: 'Azúcar', amount: 120, unit: 'g' },
        { id: 'i4', name: 'Levadura seca', amount: 15, unit: 'g' },
        { id: 'i5', name: 'Leche fría', amount: 400, unit: 'ml' },
        { id: 'i6', name: 'Sal fina', amount: 12, unit: 'g' },
      ],
    },
    {
      id: 'prod-bolillo',
      name: 'Bolillo',
      yieldPieces: 30,
      targetMargin: 0.4,
      ingredients: [
        { id: 'i1', name: 'Harina de trigo', amount: 1000, unit: 'g' },
        { id: 'i2', name: 'Agua', amount: 600, unit: 'ml' },
        { id: 'i3', name: 'Levadura seca', amount: 15, unit: 'g' },
        { id: 'i4', name: 'Sal fina', amount: 18, unit: 'g' },
        { id: 'i5', name: 'Azúcar', amount: 10, unit: 'g' },
        { id: 'i6', name: 'Manteca vegetal', amount: 30, unit: 'g' },
      ],
    },
  ],
  purchases: [
    {
      id: 'pur-1',
      name: 'Bulto de harina 25kg',
      category: 'Insumos',
      amount: 450,
      assignedTo: 'General',
      date: new Date().toISOString(),
    },
    {
      id: 'pur-2',
      name: 'Recarga tanque de Gas',
      category: 'Servicios',
      amount: 320,
      assignedTo: 'General',
      date: new Date().toISOString(),
    },
    {
      id: 'pur-3',
      name: 'Caja de mantequilla 5kg',
      category: 'Insumos',
      amount: 380,
      assignedTo: 'Concha',
      date: new Date().toISOString(),
    },
  ],
  sales: [
    { id: 'sal-1', product: 'Concha', qty: 18, price: 16, date: new Date().toISOString() },
    { id: 'sal-2', product: 'Bolillo', qty: 25, price: 8, date: new Date().toISOString() },
  ],
};

export function categorizePurchase(name: string): PurchaseCategory {
  const n = name.toLowerCase().trim();
  if (/harina|azucar|azúcar|huevo|manteca|mantequilla|levadura|sal|leche|chocolate|canela|vainilla/i.test(n)) {
    return 'Insumos';
  }
  if (/bolsa|caja|etiqueta|papel|charola|domo|celofan/i.test(n)) {
    return 'Empaque';
  }
  if (/gas|luz|agua|electricidad|recarga|internet|renta|flete/i.test(n)) {
    return 'Servicios';
  }
  return 'Otros';
}

export function parseFreeformPurchases(
  text: string,
  defaultAssignedTo: string = 'General'
): Purchase[] {
  if (!text || !text.trim()) return [];
  const chunks = text.split(/[,\n]+/).map((c) => c.trim()).filter(Boolean);
  const purchases: Purchase[] = [];

  for (const chunk of chunks) {
    const match = chunk.match(/^(.*?)(?:[\s$:]+)(\d+(?:\.\d+)?)$/);
    if (match) {
      const rawName = match[1].trim() || 'Insumo sin nombre';
      const amount = parseFloat(match[2]) || 0;
      if (amount > 0) {
        purchases.push({
          id: `pur-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          name: rawName,
          category: categorizePurchase(rawName),
          amount,
          assignedTo: defaultAssignedTo,
          date: new Date().toISOString(),
        });
      }
    }
  }
  return purchases;
}

export function computeProductCosting(
  product: ProductItem,
  data: LedgerData
): ProductCosting {
  const ownPurchases = data.purchases
    .filter((p) => p.assignedTo.toLowerCase() === product.name.toLowerCase())
    .reduce((sum, p) => sum + p.amount, 0);

  const generalPurchases = data.purchases
    .filter((p) => p.assignedTo.toLowerCase() === 'general')
    .reduce((sum, p) => sum + p.amount, 0);

  const numProducts = Math.max(1, data.products.length);
  const allocatedGeneral = generalPurchases / numProducts;
  const totalCost = ownPurchases + allocatedGeneral;
  const yieldPieces = Math.max(1, product.yieldPieces || 1);
  const costPerPiece = totalCost / yieldPieces;
  const margin = Math.min(0.95, Math.max(0.05, product.targetMargin || 0.4));
  const suggestedPrice = costPerPiece / (1 - margin);
  const profitPerPiece = suggestedPrice - costPerPiece;

  const productSales = data.sales.filter(
    (s) => s.product.toLowerCase() === product.name.toLowerCase()
  );
  const unitsSold = productSales.reduce((sum, s) => sum + s.qty, 0);
  const revenue = productSales.reduce((sum, s) => sum + s.qty * s.price, 0);
  const estimatedProfit = revenue - costPerPiece * unitsSold;

  return {
    productId: product.id,
    productName: product.name,
    yieldPieces,
    targetMargin: margin,
    ownPurchases,
    allocatedGeneral,
    totalCost,
    costPerPiece,
    suggestedPrice,
    profitPerPiece,
    unitsSold,
    revenue,
    estimatedProfit,
  };
}

export function convertRecipeBatch(
  text: string,
  data: LedgerData
): ConversionResult | null {
  if (!text || !text.trim()) return null;
  const lower = text.toLowerCase().trim();
  const numMatch = lower.match(/\b(\d+)\b/);
  if (!numMatch) return null;

  const requestedQty = parseInt(numMatch[1], 10);
  if (requestedQty <= 0) return null;

  const matchedProduct = data.products.find((p) => {
    const pName = p.name.toLowerCase();
    const stem = pName.replace(/es$/, '').replace(/s$/, '');
    return lower.includes(pName) || (stem.length >= 3 && lower.includes(stem));
  });

  if (!matchedProduct) return null;

  const factor = requestedQty / Math.max(1, matchedProduct.yieldPieces);
  const scaledIngredients = matchedProduct.ingredients.map((ing) => ({
    name: ing.name,
    amount: Math.round(ing.amount * factor * 100) / 100,
    unit: ing.unit,
  }));

  const report = computeProductCosting(matchedProduct, data);
  const totalCostEstimate = report.costPerPiece * requestedQty;
  const suggestedSaleTotal = report.suggestedPrice * requestedQty;

  return {
    product: matchedProduct,
    requestedQty,
    factor,
    scaledIngredients,
    totalCostEstimate,
    suggestedSaleTotal,
    estimatedProfitTotal: suggestedSaleTotal - totalCostEstimate,
  };
}
