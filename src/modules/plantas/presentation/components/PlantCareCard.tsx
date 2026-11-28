import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PlantWithStatus } from '../hooks/useGarden';

interface PlantCareCardProps {
  plant: PlantWithStatus;
  onWater: (plantId: string) => void;
  onPostpone: (plantId: string) => void;
  onSelect: (plant: PlantWithStatus) => void;
}

export const PlantCareCard: React.FC<PlantCareCardProps> = ({
  plant,
  onWater,
  onPostpone,
  onSelect,
}) => {
  const isSedienta = plant.statusResult.status === 'SEDIENTA';
  const isTocaHoy = plant.statusResult.status === 'TOCA_HOY';

  const cardBorder = isSedienta
    ? styles.sedientaCard
    : isTocaHoy
    ? styles.tocaHoyCard
    : styles.felizCard;

  const statusBadgeStyle = isSedienta
    ? styles.badgeRed
    : isTocaHoy
    ? styles.badgeYellow
    : styles.badgeGreen;

  const statusTextStyle = isSedienta
    ? styles.textRed
    : isTocaHoy
    ? styles.textYellow
    : styles.textGreen;

  const statusDotStyle = isSedienta
    ? styles.dotRed
    : isTocaHoy
    ? styles.dotYellow
    : styles.dotGreen;

  const sunlightLabels = {
    SOL_DIRECTO: '☀️ Sol directo',
    SEMISOMBRA: '⛅ Semisombra',
    SOMBRA: '☁️ Sombra',
  };

  return (
    <View style={[styles.card, cardBorder]}>
      {/* Top Header Row */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onSelect(plant)}
        style={styles.topHeader}
      >
        <View style={styles.titleGroup}>
          <View style={styles.avatar}>
            <Ionicons name="leaf" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.textColumn}>
            <Text style={styles.nickname} numberOfLines={1}>
              {plant.nickname}
            </Text>
            <Text style={styles.speciesRoom} numberOfLines={1}>
              {plant.speciesName} • 📍 {plant.roomLocation}
            </Text>
          </View>
        </View>

        {/* Status Pill Badge */}
        <View style={[styles.statusBadge, statusBadgeStyle]}>
          <View style={[styles.statusDot, statusDotStyle]} />
          <Text style={[styles.statusText, statusTextStyle]}>
            {plant.statusResult.label}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Middle Badges Row */}
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onSelect(plant)}
        style={styles.badgesRow}
      >
        <View style={styles.lightBadge}>
          <Text style={styles.lightBadgeText}>{sunlightLabels[plant.sunlightType]}</Text>
        </View>

        <View style={styles.whoWateredBadge}>
          <Text style={styles.whoWateredText}>{plant.whoWateredLabel}</Text>
        </View>

        {plant.isToxicPets && (
          <View style={styles.petBadge}>
            <Text style={styles.petBadgeText}>⚠️ Pet Alert</Text>
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.divider} />

      {/* Bottom Action Footer */}
      <View style={styles.footerRow}>
        {/* Cycle Info */}
        <View style={styles.cycleInfo}>
          <Ionicons name="time-outline" size={14} color="#78716C" />
          <Text style={styles.cycleText}>
            Ciclo: cada <Text style={styles.bold}>{plant.calculatedWateringDays}d</Text> ({plant.potLabel})
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.buttonsRow}>
          {/* Postpone Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onPostpone(plant.id)}
            style={styles.postponeButton}
          >
            <Ionicons name="hourglass-outline" size={13} color="#D97706" />
            <Text style={styles.postponeText}>+2d</Text>
          </TouchableOpacity>

          {/* Water Now Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onWater(plant.id)}
            style={styles.waterButton}
          >
            <Ionicons name="water" size={13} color="#6EE7B7" />
            <Text style={styles.waterText}>Regar ahora</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  sedientaCard: {
    backgroundColor: '#FFF8F8',
    borderColor: '#FECDD3',
  },
  tocaHoyCard: {
    backgroundColor: '#FFFDF7',
    borderColor: '#FDE68A',
  },
  felizCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#144637',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textColumn: {
    flex: 1,
  },
  nickname: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
  },
  speciesRoom: {
    fontSize: 11,
    color: '#78716C',
    fontWeight: '500',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeRed: {
    backgroundColor: '#FFE4E6',
    borderColor: '#FECDD3',
  },
  dotRed: {
    backgroundColor: '#E11D48',
  },
  textRed: {
    color: '#BE123C',
  },
  badgeYellow: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  dotYellow: {
    backgroundColor: '#D97706',
  },
  textYellow: {
    color: '#B45309',
  },
  badgeGreen: {
    backgroundColor: '#D1FAE5',
    borderColor: '#A7F3D0',
  },
  dotGreen: {
    backgroundColor: '#059669',
  },
  textGreen: {
    color: '#047857',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  lightBadge: {
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  lightBadgeText: {
    fontSize: 10,
    color: '#0369A1',
    fontWeight: '600',
  },
  whoWateredBadge: {
    backgroundColor: '#F5F5F4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  whoWateredText: {
    fontSize: 10,
    color: '#57534E',
    fontWeight: '600',
  },
  petBadge: {
    backgroundColor: '#FFF1F2',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  petBadgeText: {
    fontSize: 10,
    color: '#E11D48',
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0EDED',
    marginVertical: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cycleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cycleText: {
    fontSize: 11,
    color: '#78716C',
  },
  bold: {
    fontWeight: '700',
    color: '#292524',
  },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  postponeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 3,
  },
  postponeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#44403C',
  },
  waterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#144637',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  waterText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
