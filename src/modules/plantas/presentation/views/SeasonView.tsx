import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GardenSettings, Season } from '../../core/domain/entities/plant.entity';
import { PlantWithStatus } from '../hooks/useGarden';

interface SeasonViewProps {
  settings: GardenSettings;
  plants: PlantWithStatus[];
  onOpenSeasonModal: () => void;
}

export const SeasonView: React.FC<SeasonViewProps> = ({
  settings,
  plants,
  onOpenSeasonModal,
}) => {
  const seasonInfo: Record<
    Season,
    { name: string; icon: string; factor: number; bg: string; border: string; desc: string }
  > = {
    PRIMAVERA: {
      name: 'Primavera',
      icon: '🌸',
      factor: 0.85,
      bg: '#FDF2F8',
      border: '#F472B6',
      desc: 'Brote activo y mayor consumo lumínico. Las frecuencias de riego se acortan.',
    },
    VERANO: {
      name: 'Verano Cálido',
      icon: '☀️',
      factor: 0.85,
      bg: '#FEF3C7',
      border: '#F59E0B',
      desc: 'Altas temperaturas y máxima evaporación. El sustrato se seca velozmente.',
    },
    OTONO: {
      name: 'Otoño Templado',
      icon: '🍂',
      factor: 1.15,
      bg: '#FFFBEB',
      border: '#D97706',
      desc: 'Las temperaturas bajan y la luz mengua. El consumo hídrico se reduce un 15%.',
    },
    INVIERNO: {
      name: 'Invierno Frío',
      icon: '❄️',
      factor: 1.4,
      bg: '#EFF6FF',
      border: '#3B82F6',
      desc: 'Dormancia o reposo invernal. La mayoría de plantas espacian sus riegos hasta un 40%.',
    },
  };

  const current = seasonInfo[settings.currentSeason];
  const activeFactor = settings.customSeasonFactor ?? current.factor;

  // Compute pot stats
  const potStats = plants.reduce(
    (acc, p) => {
      acc[p.potType] = (acc[p.potType] || 0) + 1;
      return acc;
    },
    { BARRO: 0, PLASTICO: 0, CERAMICA: 0 } as Record<string, number>
  );

  // Compute owners stats
  const ownerStats = plants.reduce(
    (acc, p) => {
      acc[p.owner] = (acc[p.owner] || 0) + 1;
      return acc;
    },
    { AMBOS: 0, SOFI: 0, ALEX: 0 } as Record<string, number>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Current Season Card */}
      <View style={[styles.seasonBanner, { backgroundColor: current.bg, borderColor: current.border }]}>
        <View style={styles.bannerHeader}>
          <Text style={styles.seasonIcon}>{current.icon}</Text>
          <View style={styles.bannerTextCol}>
            <Text style={styles.seasonTitle}>{current.name}</Text>
            <Text style={styles.factorBadge}>Factor activo: {activeFactor.toFixed(2)}x</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onOpenSeasonModal}
            style={styles.calibrateBtn}
          >
            <Ionicons name="settings-outline" size={16} color="#FFFFFF" />
            <Text style={styles.calibrateText}>Ajustar</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.seasonDesc}>{current.desc}</Text>
      </View>

      {/* Mathematical Engine Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="calculator-outline" size={18} color="#144637" />
          <Text style={styles.cardTitle}>Motor Matemático de Riego</Text>
        </View>
        <Text style={styles.formulaDesc}>
          Nuestro Jardín no usa temporizadores estáticos ni aleatorios. Cada ciclo se calibra con la fórmula botánica:
        </Text>
        <View style={styles.formulaBox}>
          <Text style={styles.formulaText}>
            Días = round( DíasBase × F(Estación) × F(Maceta) )
          </Text>
        </View>
        <Text style={styles.formulaNote}>
          Si pospones el riego (+2d) porque el sustrato aún está húmedo, la fecha se extiende temporalmente sin corromper tu ciclo base.
        </Text>
      </View>

      {/* Pot Factor Breakdown */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="cube-outline" size={18} color="#144637" />
          <Text style={styles.cardTitle}>Impacto del Tipo de Maceta</Text>
        </View>

        <View style={styles.potRow}>
          <View style={styles.potCol}>
            <View style={styles.potBadgeBarro}>
              <Text style={styles.potBadgeText}>Barro (0.85x)</Text>
            </View>
            <Text style={styles.potDesc}>Porosa. Transpira y seca rápido.</Text>
            <Text style={styles.potCount}>{potStats.BARRO} en casa</Text>
          </View>

          <View style={styles.potCol}>
            <View style={styles.potBadgePlastico}>
              <Text style={styles.potBadgeText}>Plástico (1.00x)</Text>
            </View>
            <Text style={styles.potDesc}>Estándar. Retiene balance hídrico.</Text>
            <Text style={styles.potCount}>{potStats.PLASTICO} en casa</Text>
          </View>

          <View style={styles.potCol}>
            <View style={styles.potBadgeCeramica}>
              <Text style={styles.potBadgeText}>Cerámica (1.10x)</Text>
            </View>
            <Text style={styles.potDesc}>Esmaltada. Evaporación lenta.</Text>
            <Text style={styles.potCount}>{potStats.CERAMICA} en casa</Text>
          </View>
        </View>
      </View>

      {/* Household Plant Distribution */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="people-outline" size={18} color="#144637" />
          <Text style={styles.cardTitle}>Distribución de Responsabilidad</Text>
        </View>

        <View style={styles.ownersGrid}>
          <View style={styles.ownerStatCard}>
            <Text style={styles.ownerStatEmoji}>❤️</Text>
            <Text style={styles.ownerStatNumber}>{ownerStats.AMBOS}</Text>
            <Text style={styles.ownerStatLabel}>De los dos</Text>
          </View>

          <View style={styles.ownerStatCard}>
            <Text style={styles.ownerStatEmoji}>👧</Text>
            <Text style={styles.ownerStatNumber}>{ownerStats.SOFI}</Text>
            <Text style={styles.ownerStatLabel}>Plantas de Sofi</Text>
          </View>

          <View style={styles.ownerStatCard}>
            <Text style={styles.ownerStatEmoji}>👦</Text>
            <Text style={styles.ownerStatNumber}>{ownerStats.ALEX}</Text>
            <Text style={styles.ownerStatLabel}>Plantas de Alex</Text>
          </View>
        </View>
      </View>

      {/* Botanical Catalog Info */}
      <View style={styles.infoFooter}>
        <Ionicons name="information-circle-outline" size={16} color="#78716C" />
        <Text style={styles.infoFooterText}>
          Base botánica precargada con 30 especies tropicales de interior con nombres científicos y alertas pet-friendly.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 40,
    gap: 12,
  },
  seasonBanner: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  seasonIcon: {
    fontSize: 28,
  },
  bannerTextCol: {
    flex: 1,
  },
  seasonTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1C1917',
  },
  factorBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
    marginTop: 2,
  },
  calibrateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#144637',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
  },
  calibrateText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  seasonDesc: {
    fontSize: 12,
    color: '#44403C',
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#144637',
  },
  formulaDesc: {
    fontSize: 12,
    color: '#57534E',
    lineHeight: 18,
    marginBottom: 8,
  },
  formulaBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
  },
  formulaText: {
    fontFamily: 'monospace',
    fontSize: 12,
    fontWeight: '700',
    color: '#0F766E',
    textAlign: 'center',
  },
  formulaNote: {
    fontSize: 11,
    color: '#78716C',
    lineHeight: 16,
    fontStyle: 'italic',
  },
  potRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  potCol: {
    flex: 1,
    backgroundColor: '#FAFAF9',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  potBadgeBarro: {
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  potBadgePlastico: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  potBadgeCeramica: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  potBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#44403C',
  },
  potDesc: {
    fontSize: 10,
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 14,
    marginBottom: 6,
    minHeight: 28,
  },
  potCount: {
    fontSize: 11,
    fontWeight: '800',
    color: '#144637',
  },
  ownersGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  ownerStatCard: {
    flex: 1,
    backgroundColor: '#F5F5F4',
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  ownerStatEmoji: {
    fontSize: 18,
    marginBottom: 4,
  },
  ownerStatNumber: {
    fontSize: 18,
    fontWeight: '900',
    color: '#144637',
    marginBottom: 2,
  },
  ownerStatLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#78716C',
    textAlign: 'center',
  },
  infoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  infoFooterText: {
    flex: 1,
    fontSize: 11,
    color: '#78716C',
    lineHeight: 16,
  },
});
