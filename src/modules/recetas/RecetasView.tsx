import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';
import {
  computeProductCosting,
  convertRecipeBatch,
  INITIAL_LEDGER_DATA,
  LedgerData,
  parseFreeformPurchases,
} from './domain/recipe-ledger.service';

type RecetaSubTab = 'recetario' | 'costeo' | 'conversor';

interface RecipeCardData {
  id: string;
  name: string;
  category: string;
  basePortions: number;
  prepMinutes: number;
  difficulty: string;
  ingredients: Array<{ name: string; qty: number; unit: string }>;
  steps: string[];
}

const HOUSEHOLD_RECIPES: RecipeCardData[] = [
  {
    id: 'rec-1',
    name: 'Panqué de Plátano Casero',
    category: 'Panadería',
    basePortions: 4,
    prepMinutes: 45,
    difficulty: 'Fácil',
    ingredients: [
      { name: 'Plátano maduro', qty: 3, unit: 'pzas' },
      { name: 'Harina de trigo', qty: 220, unit: 'g' },
      { name: 'Mantequilla derretida', qty: 90, unit: 'g' },
      { name: 'Huevos', qty: 2, unit: 'pzas' },
    ],
    steps: [
      'Machacar los plátanos hasta lograr un puré uniforme.',
      'Integrar huevos y mantequilla tibia; incorporar secos de forma envolvente.',
      'Hornear a 180°C durante 40-45 min hasta que el palillo salga limpio.',
    ],
  },
  {
    id: 'rec-2',
    name: 'Pasta al Pesto Cremoso',
    category: 'Pastas',
    basePortions: 2,
    prepMinutes: 25,
    difficulty: 'Fácil',
    ingredients: [
      { name: 'Pasta corta o linguini', qty: 200, unit: 'g' },
      { name: 'Albahaca fresca del jardín', qty: 40, unit: 'g' },
      { name: 'Queso parmesano', qty: 50, unit: 'g' },
      { name: 'Aceite de oliva', qty: 45, unit: 'ml' },
    ],
    steps: [
      'Licuar hojas de albahaca, ajo, aceite de oliva y parmesano.',
      'Cocer la pasta al dente y reservar media taza de agua de cocción.',
      'Emulsionar fuera del fuego con el pesto para no oxidar la albahaca.',
    ],
  },
  {
    id: 'rec-3',
    name: 'Masa Napolitana Hidratada',
    category: 'Pizzas',
    basePortions: 4,
    prepMinutes: 60,
    difficulty: 'Media',
    ingredients: [
      { name: 'Harina de fuerza', qty: 500, unit: 'g' },
      { name: 'Agua fría', qty: 325, unit: 'ml' },
      { name: 'Sal fina', qty: 12, unit: 'g' },
      { name: 'Levadura seca', qty: 2, unit: 'g' },
    ],
    steps: [
      'Disolver levadura en agua, sumar harina y autolisis de 20 min.',
      'Añadir sal, plegar cada 30 min y fermentar en frío 24h.',
    ],
  },
];

interface RecetasViewProps {
  layout: ResponsiveLayoutProfile;
}

export const RecetasView: React.FC<RecetasViewProps> = ({ layout }) => {
  const [subTab, setSubTab] = useState<RecetaSubTab>('recetario');
  const [multiplier, setMultiplier] = useState<number>(1);
  const [ledger, setLedger] = useState<LedgerData>(INITIAL_LEDGER_DATA);
  const [freeformInput, setFreeformInput] = useState('');
  const [convertQuery, setConvertQuery] = useState('voy a hacer 48 conchas');

  const cardWidth = layout.bentoColumns >= 3 ? '48.8%' : '100%';

  const costings = useMemo(
    () => ledger.products.map((p) => computeProductCosting(p, ledger)),
    [ledger]
  );

  const conversion = useMemo(
    () => convertRecipeBatch(convertQuery, ledger),
    [convertQuery, ledger]
  );

  const handleAddFreeform = () => {
    const parsed = parseFreeformPurchases(freeformInput, 'General');
    if (parsed.length === 0) return;
    setLedger((prev) => ({
      ...prev,
      purchases: [...parsed, ...prev.purchases],
    }));
    setFreeformInput('');
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Explicit Paused Notice Banner */}
      <View style={styles.pausedBanner}>
        <Ionicons name="pause-circle" size={20} color={WARM_THEME.colors.recetas} />
        <View style={{ flex: 1 }}>
          <Text style={styles.pausedTitle}>
            ReceApp Integrada · Módulo en Pausa para Próximos Cambios
          </Text>
          <Text style={styles.pausedDesc}>
            Todo lo que ya teníamos en ReceApp (Recetario, Motor de Costeo y Conversor de Tandas) ya corre acá con el diseño cálido.
          </Text>
        </View>
      </View>

      {/* Sub-Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.subTabsRow}
      >
        {(
          [
            { id: 'recetario', label: 'Recetario', icon: 'book' },
            { id: 'costeo', label: 'Costeo & Insumos', icon: 'calculator' },
            { id: 'conversor', label: 'Conversor de Tandas', icon: 'scale' },
          ] as const
        ).map((t) => {
          const active = subTab === t.id;
          return (
            <TouchableOpacity
              key={t.id}
              onPress={() => setSubTab(t.id)}
              style={[styles.subTabChip, active && styles.subTabChipActive]}
            >
              <Ionicons
                name={t.icon as any}
                size={14}
                color={active ? '#FFFFFF' : WARM_THEME.colors.recetas}
              />
              <Text
                style={[styles.subTabText, active && styles.subTabTextActive]}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* TAB 1: RECETARIO */}
      {subTab === 'recetario' && (
        <>
          <View style={styles.scalerRow}>
            <Text style={styles.scalerLabel}>Escalar porciones:</Text>
            {[0.5, 1, 2, 3].map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setMultiplier(m)}
                style={[
                  styles.multChip,
                  multiplier === m && styles.multChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.multChipText,
                    multiplier === m && styles.multChipTextActive,
                  ]}
                >
                  {m}x
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.grid}>
            {HOUSEHOLD_RECIPES.map((rec) => (
              <View
                key={rec.id}
                style={[styles.recipeCard, { width: cardWidth as any }]}
              >
                <View style={styles.recHeader}>
                  <Text style={styles.recCat}>{rec.category}</Text>
                  <Text style={styles.recMeta}>
                    ⏱ {rec.prepMinutes} min · {rec.basePortions * multiplier} porc.
                  </Text>
                </View>
                <Text style={styles.recTitle}>{rec.name}</Text>

                <View style={styles.ingBox}>
                  {rec.ingredients.map((ing) => (
                    <Text key={ing.name} style={styles.ingLine}>
                      • {ing.name}:{' '}
                      <Text style={styles.ingQty}>
                        {Number((ing.qty * multiplier).toFixed(1))} {ing.unit}
                      </Text>
                    </Text>
                  ))}
                </View>

                <View style={styles.stepsBox}>
                  {rec.steps.map((st, idx) => (
                    <Text key={idx} style={styles.stepLine}>
                      {idx + 1}. {st}
                    </Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </>
      )}

      {/* TAB 2: COSTEO & COMPRAS LIBRES */}
      {subTab === 'costeo' && (
        <>
          <View style={styles.recipeCard}>
            <Text style={styles.recTitle}>
              ⚡ Carga Rápida de Compras (Texto Libre)
            </Text>
            <Text style={styles.stepLine}>
              Escribí compras separadas por coma y ReceApp las categoriza sola (Insumos, Empaque, Servicios):
            </Text>
            <View style={styles.inlineRow}>
              <TextInput
                value={freeformInput}
                onChangeText={setFreeformInput}
                placeholder="Ej: harina 200, bolsas 85, gas 320"
                placeholderTextColor={WARM_THEME.colors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TouchableOpacity
                onPress={handleAddFreeform}
                style={styles.actionBtn}
              >
                <Text style={styles.actionBtnText}>Agregar</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.grid}>
            {costings.map((c) => (
              <View
                key={c.productId}
                style={[styles.recipeCard, { width: cardWidth as any }]}
              >
                <View style={styles.recHeader}>
                  <Text style={styles.recTitle}>{c.productName}</Text>
                  <Text style={styles.recCat}>
                    Margen {Math.round(c.targetMargin * 100)}%
                  </Text>
                </View>
                <Text style={styles.stepLine}>
                  Rinde {c.yieldPieces} piezas · Costo tanda $
                  {c.totalCost.toFixed(0)}
                </Text>
                <View style={styles.costStrip}>
                  <View style={styles.costBox}>
                    <Text style={styles.costLabel}>Costo/pza</Text>
                    <Text style={styles.costVal}>
                      ${c.costPerPiece.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.costBox}>
                    <Text style={styles.costLabel}>Sugerido</Text>
                    <Text
                      style={[
                        styles.costVal,
                        { color: WARM_THEME.colors.recetas },
                      ]}
                    >
                      ${c.suggestedPrice.toFixed(2)}
                    </Text>
                  </View>
                  <View style={styles.costBox}>
                    <Text style={styles.costLabel}>Ganancia</Text>
                    <Text style={[styles.costVal, { color: '#2D6A4F' }]}>
                      +${c.profitPerPiece.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </>
      )}

      {/* TAB 3: CONVERSOR INTELIGENTE DE TANDAS */}
      {subTab === 'conversor' && (
        <View style={styles.recipeCard}>
          <Text style={styles.recTitle}>
            🥖 Conversor Inteligente ("voy a hacer 48 conchas")
          </Text>
          <TextInput
            value={convertQuery}
            onChangeText={setConvertQuery}
            placeholder="Ej: voy a hacer 60 bolillos"
            placeholderTextColor={WARM_THEME.colors.textMuted}
            style={styles.input}
          />
          <View style={styles.scalerRow}>
            {['24 conchas', '48 conchas', '40 cuernitos', '60 bolillos'].map(
              (preset) => (
                <TouchableOpacity
                  key={preset}
                  onPress={() => setConvertQuery(`voy a hacer ${preset}`)}
                  style={styles.multChip}
                >
                  <Text style={styles.multChipText}>{preset}</Text>
                </TouchableOpacity>
              )
            )}
          </View>

          {conversion ? (
            <View style={styles.ingBox}>
              <Text style={styles.recCat}>
                {conversion.product.name} · {conversion.requestedQty} piezas (
                Factor {conversion.factor.toFixed(2)}x)
              </Text>
              {conversion.scaledIngredients.map((ing) => (
                <Text key={ing.name} style={styles.ingLine}>
                  • {ing.name}:{' '}
                  <Text style={styles.ingQty}>
                    {ing.amount} {ing.unit}
                  </Text>
                </Text>
              ))}
              <Text style={[styles.ingQty, { marginTop: 6 }]}>
                Costo est: ${conversion.totalCostEstimate.toFixed(0)} · Venta
                sugerida: ${conversion.suggestedSaleTotal.toFixed(0)} · Utilidad
                est: +${conversion.estimatedProfitTotal.toFixed(0)}
              </Text>
            </View>
          ) : (
            <Text style={styles.stepLine}>
              Indicá una cantidad y un pan registrado (Concha, Cuernito o Bolillo).
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingTop: 12, paddingBottom: 36, gap: 14 },
  pausedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: WARM_THEME.colors.recetasSoft,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FDBA74',
  },
  pausedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: WARM_THEME.colors.recetas,
  },
  pausedDesc: {
    fontSize: 11,
    color: WARM_THEME.colors.textPrimary,
    marginTop: 2,
    lineHeight: 16,
  },
  subTabsRow: { gap: 8 },
  subTabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: WARM_THEME.radii.pill,
  },
  subTabChipActive: {
    backgroundColor: WARM_THEME.colors.recetas,
    borderColor: WARM_THEME.colors.recetas,
  },
  subTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.recetas,
  },
  subTabTextActive: { color: '#FFFFFF' },
  scalerRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  scalerLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
  },
  multChip: {
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  multChipActive: {
    backgroundColor: WARM_THEME.colors.recetas,
    borderColor: WARM_THEME.colors.recetas,
  },
  multChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  multChipTextActive: { color: '#FFFFFF' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  recipeCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 8,
  },
  recHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recCat: { fontSize: 11, fontWeight: '800', color: WARM_THEME.colors.recetas },
  recMeta: { fontSize: 11, color: WARM_THEME.colors.textSecondary, fontWeight: '600' },
  recTitle: { fontSize: 15, fontWeight: '800', color: WARM_THEME.colors.textPrimary },
  ingBox: {
    backgroundColor: WARM_THEME.colors.background,
    borderRadius: 12,
    padding: 11,
    gap: 4,
  },
  ingLine: { fontSize: 12, color: WARM_THEME.colors.textPrimary },
  ingQty: { fontWeight: '800', color: WARM_THEME.colors.recetas },
  stepsBox: { gap: 4 },
  stepLine: { fontSize: 11, color: WARM_THEME.colors.textSecondary, lineHeight: 16 },
  inlineRow: { flexDirection: 'row', gap: 8 },
  input: {
    backgroundColor: WARM_THEME.colors.background,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: WARM_THEME.colors.textPrimary,
  },
  actionBtn: {
    backgroundColor: WARM_THEME.colors.recetas,
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
  },
  actionBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  costStrip: { flexDirection: 'row', gap: 8, marginTop: 4 },
  costBox: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.background,
    borderRadius: 10,
    padding: 9,
    alignItems: 'center',
  },
  costLabel: { fontSize: 10, fontWeight: '700', color: WARM_THEME.colors.textSecondary },
  costVal: { fontSize: 14, fontWeight: '900', color: WARM_THEME.colors.textPrimary, marginTop: 2 },
});
