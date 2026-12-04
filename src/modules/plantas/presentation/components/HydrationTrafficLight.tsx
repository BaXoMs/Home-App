import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Season } from '../../core/domain/entities/plant.entity';

interface HydrationTrafficLightProps {
  activeUser: string;
  season: Season;
  sedientas: number;
  tocaHoy: number;
  felices: number;
  onOpenSeasonModal: () => void;
  selectedFilter: 'TODAS' | 'SEDIENTA' | 'TOCA_HOY' | 'FELIZ';
  onSelectFilter: (filter: 'TODAS' | 'SEDIENTA' | 'TOCA_HOY' | 'FELIZ') => void;
}

export const HydrationTrafficLight: React.FC<HydrationTrafficLightProps> = ({
  activeUser,
  season,
  sedientas,
  tocaHoy,
  felices,
  onOpenSeasonModal,
  selectedFilter,
  onSelectFilter,
}) => {
  const seasonLabels: Record<Season, string> = {
    PRIMAVERA: 'Primavera',
    VERANO: 'Verano Cálido',
    OTONO: 'Otoño Templado',
    INVIERNO: 'Invierno Frío',
  };

  const seasonIcons: Record<Season, string> = {
    PRIMAVERA: '🌸',
    VERANO: '☀️',
    OTONO: '🍂',
    INVIERNO: '❄️',
  };

  return (
    <View style={styles.card}>
      {/* Top row */}
      <View style={styles.topRow}>
        <Text style={styles.greeting}>Hola, {activeUser} 👋</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onOpenSeasonModal}
          style={styles.seasonButton}
        >
          <Text style={styles.seasonIcon}>{seasonIcons[season]}</Text>
          <Text style={styles.seasonText}>{seasonLabels[season]}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Semáforo de Riego de Hoy</Text>

      {/* 3 Metric Cards */}
      <View style={styles.metricsRow}>
        {/* Sedientas */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onSelectFilter(selectedFilter === 'SEDIENTA' ? 'TODAS' : 'SEDIENTA')}
          style={[
            styles.metricCard,
            styles.sedientasCard,
            selectedFilter === 'SEDIENTA' && styles.selectedSedientas,
          ]}
        >
          <Text style={[styles.metricNumber, styles.sedientasNumber]}>{sedientas}</Text>
          <Text style={[styles.metricLabel, styles.sedientasLabel]}>Sedientas</Text>
        </TouchableOpacity>

        {/* Toca Hoy */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onSelectFilter(selectedFilter === 'TOCA_HOY' ? 'TODAS' : 'TOCA_HOY')}
          style={[
            styles.metricCard,
            styles.tocaHoyCard,
            selectedFilter === 'TOCA_HOY' && styles.selectedTocaHoy,
          ]}
        >
          <Text style={[styles.metricNumber, styles.tocaHoyNumber]}>{tocaHoy}</Text>
          <Text style={[styles.metricLabel, styles.tocaHoyLabel]}>Toca hoy</Text>
        </TouchableOpacity>

        {/* Felices */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => onSelectFilter(selectedFilter === 'FELIZ' ? 'TODAS' : 'FELIZ')}
          style={[
            styles.metricCard,
            styles.felicesCard,
            selectedFilter === 'FELIZ' && styles.selectedFelices,
          ]}
        >
          <Text style={[styles.metricNumber, styles.felicesNumber]}>{felices}</Text>
          <Text style={[styles.metricLabel, styles.felicesLabel]}>Felices</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#2D5A46',
    borderRadius: 24,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(45, 90, 70, 0.35)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  greeting: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E6F4EC',
  },
  seasonButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(28, 62, 47, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(167, 243, 208, 0.28)',
  },
  seasonIcon: {
    fontSize: 12,
  },
  seasonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#A7F3D0',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  metricNumber: {
    fontSize: 22,
    fontWeight: '900',
    marginBottom: 2,
    lineHeight: 26,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  sedientasCard: {
    backgroundColor: 'rgba(58, 27, 30, 0.95)',
    borderColor: 'rgba(159, 18, 57, 0.5)',
  },
  selectedSedientas: {
    borderColor: '#FB7185',
    borderWidth: 2,
    backgroundColor: '#4C1D24',
  },
  sedientasNumber: {
    color: '#FB7185',
  },
  sedientasLabel: {
    color: '#FECDD3',
  },
  tocaHoyCard: {
    backgroundColor: 'rgba(62, 52, 27, 0.95)',
    borderColor: 'rgba(180, 83, 9, 0.5)',
  },
  selectedTocaHoy: {
    borderColor: '#FBBF24',
    borderWidth: 2,
    backgroundColor: '#52431E',
  },
  tocaHoyNumber: {
    color: '#FBBF24',
  },
  tocaHoyLabel: {
    color: '#FDE68A',
  },
  felicesCard: {
    backgroundColor: 'rgba(14, 53, 41, 0.95)',
    borderColor: 'rgba(6, 78, 59, 0.6)',
  },
  selectedFelices: {
    borderColor: '#34D399',
    borderWidth: 2,
    backgroundColor: '#164839',
  },
  felicesNumber: {
    color: '#34D399',
  },
  felicesLabel: {
    color: '#A7F3D0',
  },
});
