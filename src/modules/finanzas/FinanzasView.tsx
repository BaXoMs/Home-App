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
  calcAvalanche,
  montoMensual,
  parsearNotificacionBancaria,
  PartidaPresupuesto,
  rankingCAT,
  ServicioFijo,
  TarjetaCredito,
} from './domain/finanzas-engine';

export interface HouseholdExpense {
  id: string;
  description: string;
  amount: number;
  category: 'Supermercado' | 'Servicios' | 'Hogar' | 'Plantas y Acuario' | 'Ocio';
  paidBy: 'Sofi' | 'Alex';
  dateLabel: string;
  banco?: string;
}

type FinanceSubTab = 'movimientos' | 'tarjetas' | 'avalancha' | 'presupuesto';

interface FinanzasViewProps {
  layout: ResponsiveLayoutProfile;
  monthlyBudget: number;
  expenses: HouseholdExpense[];
  activeUser: 'Sofi' | 'Alex';
  onAddExpense: (exp: Omit<HouseholdExpense, 'id' | 'dateLabel'>) => void;
}

export const FinanzasView: React.FC<FinanzasViewProps> = ({
  layout,
  monthlyBudget,
  expenses,
  activeUser,
  onAddExpense,
}) => {
  const [subTab, setSubTab] = useState<FinanceSubTab>('movimientos');
  const [desc, setDesc] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] =
    useState<HouseholdExpense['category']>('Supermercado');

  // Bank notification auto-parser state (from AppFinanzas)
  const [notifText, setNotifText] = useState('');
  const [parseFeedback, setParseFeedback] = useState<string | null>(null);

  // Credit Cards (TDC) & Debt Avalanche state
  const [tarjetas] = useState<Record<string, TarjetaCredito>>({
    'Nu Crédito': {
      s: 6400,
      l: 25000,
      m: 420,
      pngi: 6400,
      r: 65,
      cat: 92,
      co: 15,
      pa: 25,
    },
    'BBVA Azul': {
      s: 3800,
      l: 32000,
      m: 280,
      pngi: 3800,
      r: 44,
      cat: 58,
      co: 5,
      pa: 20,
    },
  });
  const [pagoAvalancha, setPagoAvalancha] = useState(2500);

  // Fixed Services & Budget Items
  const [serviciosFijos, setServiciosFijos] = useState<ServicioFijo[]>([
    { id: 's1', n: 'Fibra Totalplay', monto: 780, dia: 5, cat: 'Servicios', pagado: true },
    { id: 's2', n: 'Electricidad CFE (Bimestral)', monto: 1100, dia: 14, cat: 'Servicios', pagado: false },
    { id: 's3', n: 'Agua y Predial', monto: 340, dia: 20, cat: 'Servicios', pagado: false },
  ]);

  const partidasPresupuesto: PartidaPresupuesto[] = [
    { id: 1, n: 'Despensa y Súper', monto: 1900, freq: 'semanal', cat: 'Supermercado' },
    { id: 2, n: 'Servicios del Hogar', monto: 2200, freq: 'mensual', cat: 'Servicios' },
    { id: 3, n: 'Jardín y Acuario', monto: 650, freq: 'quincenal', cat: 'Plantas y Acuario' },
    { id: 4, n: 'Salidas y Ocio', monto: 1200, freq: 'quincenal', cat: 'Ocio' },
  ];

  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const available = Math.max(0, monthlyBudget - totalSpent);
  const usedPct = Math.min(100, Math.round((totalSpent / monthlyBudget) * 100));

  const sofiTotal = expenses
    .filter((e) => e.paidBy === 'Sofi')
    .reduce((s, e) => s + e.amount, 0);
  const alexTotal = expenses
    .filter((e) => e.paidBy === 'Alex')
    .reduce((s, e) => s + e.amount, 0);

  const avalanche = useMemo(
    () => calcAvalanche(tarjetas, pagoAvalancha),
    [tarjetas, pagoAvalancha]
  );
  const catRanked = useMemo(() => rankingCAT(tarjetas), [tarjetas]);

  const handleSave = () => {
    const val = Number(amountStr);
    if (!desc.trim() || !val || val <= 0) return;
    onAddExpense({
      description: desc.trim(),
      amount: val,
      category,
      paidBy: activeUser,
    });
    setDesc('');
    setAmountStr('');
  };

  const handleParseNotification = () => {
    const parsed = parsearNotificacionBancaria(notifText);
    if (!parsed) {
      setParseFeedback(
        'No se detectó formato bancario. Probá ej: "BBVA: Compra por $250.00 en OXXO JUAREZ"'
      );
      return;
    }
    const safeCat: HouseholdExpense['category'] = (
      ['Supermercado', 'Servicios', 'Hogar', 'Plantas y Acuario', 'Ocio'].includes(
        parsed.categoria
      )
        ? parsed.categoria
        : 'Hogar'
    ) as HouseholdExpense['category'];

    onAddExpense({
      description: `${parsed.comercio} (${parsed.banco} · ${
        parsed.modalidad === 'en_linea' ? 'En línea' : 'Física'
      })`,
      amount: parsed.monto,
      category: safeCat,
      paidBy: activeUser,
      banco: parsed.banco,
    });
    setParseFeedback(
      `✅ Registrado automático: $${parsed.monto} en ${parsed.comercio} (${parsed.banco} · ${safeCat})`
    );
    setNotifText('');
  };

  const categories: HouseholdExpense['category'][] = [
    'Supermercado',
    'Servicios',
    'Hogar',
    'Plantas y Acuario',
    'Ocio',
  ];

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Sub-Tabs mirroring AppFinanzas */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.subTabsRow}
      >
        {(
          [
            { id: 'movimientos', label: 'Movimientos & Parser', icon: 'swap-vertical' },
            { id: 'tarjetas', label: 'Tarjetas (TDC)', icon: 'card' },
            { id: 'avalancha', label: 'Plan Deuda Avalancha', icon: 'trending-down' },
            { id: 'presupuesto', label: 'Presupuesto & Fijos', icon: 'pie-chart' },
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
                color={active ? '#FFFFFF' : WARM_THEME.colors.finanzas}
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

      {/* TAB 1: MOVIMIENTOS + PARSER BANCARIO */}
      {subTab === 'movimientos' && (
        <>
          <View
            style={[
              styles.topSplit,
              layout.supportsMasterDetail && styles.topSplitRow,
            ]}
          >
            {/* Budget Hero */}
            <View style={styles.summaryCard}>
              <Text style={styles.summaryOverline}>
                PRESUPUESTO MENSUAL COMPARTIDO · APPFINANZAS
              </Text>
              <Text style={styles.availableValue}>
                ${available.toLocaleString('es-MX')} disponibles
              </Text>
              <Text style={styles.spentSub}>
                Gastado: ${totalSpent.toLocaleString('es-MX')} de $
                {monthlyBudget.toLocaleString('es-MX')} ({usedPct}%)
              </Text>

              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${usedPct}%` }]} />
              </View>

              <View style={styles.partnerSplitRow}>
                <View style={styles.partnerBox}>
                  <Text style={styles.partnerLabel}>👧 Aportó Sofi</Text>
                  <Text style={styles.partnerVal}>
                    ${sofiTotal.toLocaleString('es-MX')}
                  </Text>
                </View>
                <View style={styles.partnerBox}>
                  <Text style={styles.partnerLabel}>👦 Aportó Alex</Text>
                  <Text style={styles.partnerVal}>
                    ${alexTotal.toLocaleString('es-MX')}
                  </Text>
                </View>
              </View>
            </View>

            {/* Manual + Smart Notification Parser */}
            <View style={styles.formCard}>
              <Text style={styles.cardTitle}>
                ➕ Nuevo Movimiento ({activeUser})
              </Text>
              <TextInput
                value={desc}
                onChangeText={setDesc}
                placeholder="Concepto (ej. Despensa, sustrato, recibo luz...)"
                placeholderTextColor={WARM_THEME.colors.textMuted}
                style={styles.input}
              />
              <TextInput
                value={amountStr}
                onChangeText={setAmountStr}
                keyboardType="numeric"
                placeholder="Monto en $"
                placeholderTextColor={WARM_THEME.colors.textMuted}
                style={styles.input}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.catChips}
              >
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.catChip,
                      category === cat && styles.catChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        category === cat && styles.catChipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity onPress={handleSave} style={styles.submitBtn}>
                <Text style={styles.submitBtnText}>Guardar Movimiento</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bank Notification Smart Parser (from AppFinanzas) */}
          <View style={styles.listCard}>
            <Text style={styles.cardTitle}>
              🤖 Auto-Registro desde Notificación Bancaria (BBVA / Nu / Spin)
            </Text>
            <View style={styles.inlineParserRow}>
              <TextInput
                value={notifText}
                onChangeText={setNotifText}
                placeholder='Pegá ej: "Compra aprobada en AMAZON.COM por $650.00 con tu tarjeta Nu"'
                placeholderTextColor={WARM_THEME.colors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TouchableOpacity
                onPress={handleParseNotification}
                style={styles.parseBtn}
              >
                <Text style={styles.parseBtnText}>Detectar</Text>
              </TouchableOpacity>
            </View>
            {parseFeedback && (
              <Text style={styles.parseFeedback}>{parseFeedback}</Text>
            )}
          </View>

          {/* Recent Movements */}
          <View style={styles.listCard}>
            <Text style={styles.cardTitle}>Historial de Movimientos</Text>
            {expenses.map((item) => (
              <View key={item.id} style={styles.expenseRow}>
                <View style={styles.expenseIcon}>
                  <Ionicons
                    name="receipt-outline"
                    size={16}
                    color={WARM_THEME.colors.finanzas}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.expenseDesc}>{item.description}</Text>
                  <Text style={styles.expenseMeta}>
                    {item.category} · Pagó {item.paidBy} · {item.dateLabel}
                  </Text>
                </View>
                <Text style={styles.expenseAmount}>
                  -${item.amount.toLocaleString('es-MX')}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}

      {/* TAB 2: TARJETAS DE CRÉDITO (TDC) */}
      {subTab === 'tarjetas' && (
        <View style={styles.cardsGrid}>
          {catRanked.map((t) => {
            const pctUso = Math.min(100, Math.round((t.s / t.l) * 100));
            return (
              <View key={t.nombre} style={styles.tdcCard}>
                <View style={styles.tdcTop}>
                  <Text style={styles.tdcName}>{t.nombre}</Text>
                  <View style={styles.catBadge}>
                    <Text style={styles.catBadgeText}>CAT {t.cat}%</Text>
                  </View>
                </View>
                <Text style={styles.tdcSaldo}>
                  ${t.s.toLocaleString('es-MX')} / ${t.l.toLocaleString('es-MX')}
                </Text>
                <View style={styles.tdcBarBg}>
                  <View style={[styles.tdcBarFill, { width: `${pctUso}%` }]} />
                </View>
                <View style={styles.tdcMetaGrid}>
                  <Text style={styles.tdcMeta}>
                    PNGI: ${t.pngi.toLocaleString('es-MX')}
                  </Text>
                  <Text style={styles.tdcMeta}>
                    Mínimo: ${t.m.toLocaleString('es-MX')}
                  </Text>
                  <Text style={styles.tdcMeta}>Corte: Día {t.co}</Text>
                  <Text style={styles.tdcMeta}>Límite pago: Día {t.pa}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* TAB 3: PLAN DE DEUDA AVALANCHA */}
      {subTab === 'avalancha' && (
        <View style={styles.listCard}>
          <Text style={styles.cardTitle}>
            🏔️ Simulador Estrategia Avalancha (Mayor Tasa Primero)
          </Text>
          <Text style={styles.expenseMeta}>
            Ajustá cuánto podés abonar al mes a tus tarjetas para ver cuánto ahorrás en intereses:
          </Text>

          <View style={styles.stepperRow}>
            {[1500, 2500, 3500, 5000].map((monto) => (
              <TouchableOpacity
                key={monto}
                onPress={() => setPagoAvalancha(monto)}
                style={[
                  styles.catChip,
                  pagoAvalancha === monto && styles.catChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.catChipText,
                    pagoAvalancha === monto && styles.catChipTextActive,
                  ]}
                >
                  ${monto.toLocaleString('es-MX')}/mes
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.avalancheSummary}>
            <View style={styles.avBox}>
              <Text style={styles.avLabel}>Liquidás en</Text>
              <Text style={styles.avVal}>{avalanche.mes} meses</Text>
            </View>
            <View style={styles.avBox}>
              <Text style={styles.avLabel}>Interés Avalancha</Text>
              <Text style={styles.avVal}>
                ${avalanche.ti.toLocaleString('es-MX')}
              </Text>
            </View>
            <View style={[styles.avBox, { backgroundColor: '#E8F5EE' }]}>
              <Text style={[styles.avLabel, { color: '#2D6A4F' }]}>
                Ahorro vs Mínimos
              </Text>
              <Text style={[styles.avVal, { color: '#2D6A4F' }]}>
                +${avalanche.ahorro.toLocaleString('es-MX')}
              </Text>
            </View>
          </View>

          {avalanche.tdcs.map((item, idx) => (
            <View key={item.nombre} style={styles.expenseRow}>
              <Text style={styles.rankBadge}>#{idx + 1}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.expenseDesc}>
                  {item.nombre} (Tasa {item.r}% · CAT {item.cat}%)
                </Text>
                <Text style={styles.expenseMeta}>
                  Deuda inicial ${item.s0.toLocaleString('es-MX')} → Liquidada en Mes{' '}
                  {item.mL}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* TAB 4: PRESUPUESTO & SERVICIOS FIJOS */}
      {subTab === 'presupuesto' && (
        <View style={styles.topSplit}>
          <View style={styles.listCard}>
            <Text style={styles.cardTitle}>Partidas Mensualizadas</Text>
            {partidasPresupuesto.map((p) => {
              const mensual = montoMensual(p.monto, p.freq);
              return (
                <View key={p.id} style={styles.expenseRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.expenseDesc}>{p.n}</Text>
                    <Text style={styles.expenseMeta}>
                      ${p.monto.toLocaleString('es-MX')} ({p.freq}) · Cat: {p.cat}
                    </Text>
                  </View>
                  <Text style={styles.expenseAmount}>
                    ${mensual.toLocaleString('es-MX')}/mes
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={styles.listCard}>
            <Text style={styles.cardTitle}>
              Calendario de Servicios Fijos (Tocá para marcar Pagado)
            </Text>
            {serviciosFijos.map((srv) => (
              <TouchableOpacity
                key={srv.id}
                onPress={() =>
                  setServiciosFijos((prev) =>
                    prev.map((s) =>
                      s.id === srv.id ? { ...s, pagado: !s.pagado } : s
                    )
                  )
                }
                style={styles.expenseRow}
              >
                <Ionicons
                  name={srv.pagado ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={srv.pagado ? '#2D6A4F' : WARM_THEME.colors.finanzas}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.expenseDesc,
                      srv.pagado && { textDecorationLine: 'line-through', opacity: 0.6 },
                    ]}
                  >
                    {srv.n}
                  </Text>
                  <Text style={styles.expenseMeta}>Vence el día {srv.dia}</Text>
                </View>
                <Text style={styles.expenseAmount}>
                  ${srv.monto.toLocaleString('es-MX')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingTop: 12, paddingBottom: 36, gap: 14 },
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
    backgroundColor: WARM_THEME.colors.finanzas,
    borderColor: WARM_THEME.colors.finanzas,
  },
  subTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.finanzas,
  },
  subTabTextActive: { color: '#FFFFFF' },
  topSplit: { gap: 14 },
  topSplitRow: { flexDirection: 'row', alignItems: 'stretch' },
  summaryCard: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.finanzas,
    borderRadius: WARM_THEME.radii.lg,
    padding: 18,
    justifyContent: 'space-between',
  },
  summaryOverline: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FDE68A',
    letterSpacing: 0.6,
  },
  availableValue: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 6,
  },
  spentSub: { fontSize: 12, color: '#FEF3C7', marginTop: 4, marginBottom: 12 },
  progressTrack: {
    height: 9,
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 6 },
  partnerSplitRow: { flexDirection: 'row', gap: 10 },
  partnerBox: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.16)',
    borderRadius: 12,
    padding: 10,
  },
  partnerLabel: { fontSize: 11, color: '#FEF3C7', fontWeight: '600' },
  partnerVal: { fontSize: 15, fontWeight: '800', color: '#FFFFFF', marginTop: 2 },
  formCard: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 10,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  input: {
    backgroundColor: WARM_THEME.colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: WARM_THEME.colors.textPrimary,
  },
  catChips: { gap: 6 },
  catChip: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
  },
  catChipActive: { backgroundColor: WARM_THEME.colors.finanzas },
  catChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  catChipTextActive: { color: '#FFFFFF' },
  submitBtn: {
    backgroundColor: WARM_THEME.colors.primary,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  inlineParserRow: { flexDirection: 'row', gap: 8 },
  parseBtn: {
    backgroundColor: WARM_THEME.colors.finanzas,
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
  },
  parseBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  parseFeedback: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2D6A4F',
  },
  listCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 12,
  },
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: WARM_THEME.colors.border,
  },
  expenseIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: WARM_THEME.colors.finanzasSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseDesc: {
    fontSize: 13,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  expenseMeta: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 1,
  },
  expenseAmount: {
    fontSize: 13,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  cardsGrid: { gap: 12 },
  tdcCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 8,
  },
  tdcTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tdcName: { fontSize: 16, fontWeight: '800', color: WARM_THEME.colors.textPrimary },
  catBadge: {
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  catBadgeText: { fontSize: 11, fontWeight: '800', color: '#C2410C' },
  tdcSaldo: { fontSize: 18, fontWeight: '900', color: WARM_THEME.colors.finanzas },
  tdcBarBg: {
    height: 8,
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    borderRadius: 5,
    overflow: 'hidden',
  },
  tdcBarFill: {
    height: '100%',
    backgroundColor: WARM_THEME.colors.finanzas,
    borderRadius: 5,
  },
  tdcMetaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 4,
  },
  tdcMeta: { fontSize: 11, fontWeight: '700', color: WARM_THEME.colors.textSecondary },
  stepperRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  avalancheSummary: { flexDirection: 'row', gap: 10 },
  avBox: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.background,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  avLabel: { fontSize: 10, fontWeight: '700', color: WARM_THEME.colors.textSecondary },
  avVal: {
    fontSize: 16,
    fontWeight: '900',
    color: WARM_THEME.colors.textPrimary,
    marginTop: 3,
  },
  rankBadge: {
    fontSize: 13,
    fontWeight: '900',
    color: WARM_THEME.colors.primary,
    width: 26,
  },
});
