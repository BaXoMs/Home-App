import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';
import { AquariumTelemetryService } from './domain/aquarium-telemetry.service';

const telemetryService = new AquariumTelemetryService();

export interface AquariumState {
  currentTempC: number;
  minIdealC: number;
  maxIdealC: number;
  targetHeaterC: number;
  lampOn: boolean;
  lampAutoSchedule: boolean;
  heaterMainOn: boolean;
  heaterAuxOn: boolean;
  heaterAutoMode: boolean;
  telegramAlertsEnabled: boolean;
  lastFedLabel: string;
}

interface AcuariosViewProps {
  layout: ResponsiveLayoutProfile;
  state: AquariumState;
  onUpdateState: (patch: Partial<AquariumState>) => void;
  onRecordInteraction: () => void;
}

export const AcuariosView: React.FC<AcuariosViewProps> = ({
  layout,
  state,
  onUpdateState,
  onRecordInteraction,
}) => {
  const [simulatedAlertPreview, setSimulatedAlertPreview] = useState<string | null>(
    null
  );

  const thermalStatus = telemetryService.evaluateTemperature(
    state.currentTempC,
    state.minIdealC,
    state.maxIdealC
  );

  const adjustSimulatedTemp = (delta: number) => {
    const nextTemp = Number((state.currentTempC + delta).toFixed(1));
    const nextHeater = state.heaterAutoMode
      ? telemetryService.computeAutoHeaterState(
          nextTemp,
          state.targetHeaterC,
          state.heaterMainOn
        )
      : state.heaterMainOn;

    onUpdateState({ currentTempC: nextTemp, heaterMainOn: nextHeater });
    onRecordInteraction();

    const maybeAlert = telemetryService.buildTelegramAlert({
      tankName: 'Acuario Principal',
      currentTempC: nextTemp,
      minIdealC: state.minIdealC,
      maxIdealC: state.maxIdealC,
      heaterOn: nextHeater,
      esp32Online: true,
    });
    setSimulatedAlertPreview(maybeAlert);
  };

  const tempHistory24h = [25.1, 25.2, 25.4, 25.5, 25.4, 25.3, 25.4, state.currentTempC];

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* ESP32 Bridge Banner */}
      <View style={styles.espBanner}>
        <View style={styles.espDot} />
        <Text style={styles.espBannerText}>
          Contrato ESP32 listo · MQTT NodeR (acuario/principal/*) · Modo pre-hardware activo
        </Text>
      </View>

      {/* Main Responsive Split on Tablet */}
      <View
        style={[
          styles.mainGrid,
          layout.supportsMasterDetail && styles.mainGridSplit,
        ]}
      >
        {/* LEFT: Hero Temperature & 24h Curve */}
        <View style={styles.col}>
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <Text style={styles.heroTitle}>Acuario Principal</Text>
              <View
                style={[
                  styles.statusBadge,
                  thermalStatus !== 'OPTIMO' && styles.statusBadgeAlert,
                ]}
              >
                <Text style={styles.statusBadgeText}>
                  {thermalStatus === 'OPTIMO'
                    ? 'Rango Óptimo'
                    : thermalStatus === 'BAJA_CRITICA'
                    ? 'Alerta Baja Temp'
                    : 'Alerta Alta Temp'}
                </Text>
              </View>
            </View>

            <Text style={styles.tempReadout}>{state.currentTempC.toFixed(1)}°C</Text>

            <View style={styles.idealPill}>
              <Text style={styles.idealPillText}>
                Ideal: {state.minIdealC.toFixed(1)}°C – {state.maxIdealC.toFixed(1)}°C · Objetivo{' '}
                {state.targetHeaterC.toFixed(1)}°C
              </Text>
            </View>

            {/* Quick Sensor Test Stepper (for testing thresholds before physical ESP32 arrives) */}
            <View style={styles.simRow}>
              <Text style={styles.simLabel}>Simular lectura DS18B20:</Text>
              <View style={styles.simBtns}>
                <TouchableOpacity
                  onPress={() => adjustSimulatedTemp(-0.5)}
                  style={styles.simBtn}
                >
                  <Text style={styles.simBtnText}>-0.5°C</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => adjustSimulatedTemp(0.5)}
                  style={styles.simBtn}
                >
                  <Text style={styles.simBtnText}>+0.5°C</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* 24h Stability Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Estabilidad Térmica (24h)</Text>
              <Text style={styles.cardMeta}>Última comida: {state.lastFedLabel}</Text>
            </View>
            <View style={styles.sparklineRow}>
              {tempHistory24h.map((t, idx) => {
                const normalized = Math.max(18, Math.min(82, (t - 22) * 14));
                return (
                  <View key={idx} style={styles.sparkCol}>
                    <View style={styles.sparkTrack}>
                      <View
                        style={[styles.sparkFill, { height: `${normalized}%` }]}
                      />
                    </View>
                    <Text style={styles.sparkVal}>{t.toFixed(1)}°</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* RIGHT: Lamps, Heaters, Telegram & Future ESP32 Circuits */}
        <View style={styles.col}>
          {/* Lamp Control */}
          <View style={styles.card}>
            <View style={styles.actuatorRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>💡 Lámpara LED Principal</Text>
                <Text style={styles.cardSub}>
                  Fotoperiodo automático: 14:00 – 22:00 hrs (8h)
                </Text>
              </View>
              <Switch
                value={state.lampOn}
                onValueChange={(v) => {
                  onUpdateState({ lampOn: v });
                  onRecordInteraction();
                }}
                trackColor={{ false: '#D6D3D1', true: WARM_THEME.colors.servidores }}
              />
            </View>
          </View>

          {/* Heaters Control */}
          <View style={styles.card}>
            <View style={styles.actuatorRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>🔥 Calentador Principal (100W)</Text>
                <Text style={styles.cardSub}>
                  {state.heaterMainOn
                    ? 'Calentando agua activamente'
                    : 'En reposo (Histéresis Auto)'}{' '}
                  · Meta {state.targetHeaterC}°C
                </Text>
              </View>
              <Switch
                value={state.heaterMainOn}
                onValueChange={(v) => {
                  onUpdateState({ heaterMainOn: v, heaterAutoMode: false });
                  onRecordInteraction();
                }}
                trackColor={{ false: '#D6D3D1', true: WARM_THEME.colors.primary }}
              />
            </View>

            <View style={[styles.actuatorRow, styles.dividerTop]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>🔥 Calentador Respaldo / Gambario</Text>
                <Text style={styles.cardSub}>
                  Segundo canal relé ESP32 · Ideal 24.0°C – 26.0°C
                </Text>
              </View>
              <Switch
                value={state.heaterAuxOn}
                onValueChange={(v) => {
                  onUpdateState({ heaterAuxOn: v });
                  onRecordInteraction();
                }}
                trackColor={{ false: '#D6D3D1', true: WARM_THEME.colors.primary }}
              />
            </View>
          </View>

          {/* Telegram Alert Integration */}
          <View style={styles.telegramCard}>
            <View style={styles.actuatorRow}>
              <Ionicons name="paper-plane" size={18} color="#FFFFFF" />
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={styles.telegramTitle}>
                  Notificaciones Críticas vía Telegram
                </Text>
                <Text style={styles.telegramSub}>
                  Alerta inmediata si sale de {state.minIdealC}°–{state.maxIdealC}°C o cae ESP32
                </Text>
              </View>
              <Switch
                value={state.telegramAlertsEnabled}
                onValueChange={(v) => onUpdateState({ telegramAlertsEnabled: v })}
                trackColor={{ false: '#94A3B8', true: '#38BDF8' }}
              />
            </View>
            {simulatedAlertPreview && state.telegramAlertsEnabled && (
              <View style={styles.alertPreviewBox}>
                <Text style={styles.alertPreviewText}>{simulatedAlertPreview}</Text>
              </View>
            )}
          </View>

          {/* Future ESP32 Expansion Roadmap */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🔌 Proyectos Futuros Circuito ESP32</Text>
            <Text style={styles.cardSub}>
              Pines GPIO reservados en la arquitectura para próximas etapas:
            </Text>
            <View style={styles.futureList}>
              <Text style={styles.futureItem}>
                • Sensor de caudal / movimiento de filtro y bomba de retorno
              </Text>
              <Text style={styles.futureItem}>
                • Relé de bomba de aireación / generador de olas nocturno
              </Text>
              <Text style={styles.futureItem}>
                • Servo alimentador automático programable desde viaje
              </Text>
              <Text style={styles.futureItem}>
                • Sonda TDS y sensor de nivel óptico anti-desborde
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: 12,
    paddingBottom: 34,
    gap: 14,
  },
  espBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: WARM_THEME.colors.acuariosSoft,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
  },
  espDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: WARM_THEME.colors.acuarios,
  },
  espBannerText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.acuarios,
    flex: 1,
  },
  mainGrid: {
    gap: 14,
  },
  mainGridSplit: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  col: {
    flex: 1,
    gap: 14,
  },
  heroCard: {
    backgroundColor: WARM_THEME.colors.acuarios,
    borderRadius: WARM_THEME.radii.xl,
    padding: 22,
    alignItems: 'center',
  },
  heroTopRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statusBadge: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeAlert: {
    backgroundColor: '#DC2626',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tempReadout: {
    fontSize: 52,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
    marginVertical: 6,
  },
  idealPill: {
    backgroundColor: '#E9F2F3',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    marginTop: 4,
  },
  idealPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.acuarios,
  },
  simRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)',
    paddingTop: 12,
  },
  simLabel: {
    fontSize: 11,
    color: '#D7ECEF',
    fontWeight: '600',
  },
  simBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  simBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 10,
  },
  simBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  cardSub: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 3,
    lineHeight: 16,
  },
  cardMeta: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    fontWeight: '600',
  },
  sparklineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 92,
    gap: 6,
  },
  sparkCol: {
    flex: 1,
    alignItems: 'center',
  },
  sparkTrack: {
    width: '78%',
    height: 68,
    backgroundColor: WARM_THEME.colors.acuariosSoft,
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  sparkFill: {
    width: '100%',
    backgroundColor: WARM_THEME.colors.acuarios,
    borderRadius: 8,
  },
  sparkVal: {
    fontSize: 9,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
    marginTop: 4,
  },
  actuatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dividerTop: {
    borderTopWidth: 1,
    borderTopColor: WARM_THEME.colors.border,
    marginTop: 12,
    paddingTop: 12,
  },
  telegramCard: {
    backgroundColor: '#276870',
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
  },
  telegramTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  telegramSub: {
    fontSize: 11,
    color: '#D5EFF2',
    marginTop: 2,
  },
  alertPreviewBox: {
    marginTop: 10,
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: 10,
    padding: 10,
  },
  alertPreviewText: {
    fontSize: 11,
    color: '#FEF2F2',
    fontWeight: '700',
  },
  futureList: {
    marginTop: 8,
    gap: 5,
  },
  futureItem: {
    fontSize: 12,
    color: WARM_THEME.colors.textPrimary,
    lineHeight: 17,
  },
});
