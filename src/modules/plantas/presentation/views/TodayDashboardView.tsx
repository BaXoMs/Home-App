import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PlantCareCard } from '../components/PlantCareCard';
import { PlantWithStatus } from '../hooks/useGarden';

interface TodayDashboardViewProps {
  plants: PlantWithStatus[];
  onWater: (plantId: string) => void;
  onPostpone: (plantId: string) => void;
  onSelectPlant: (plant: PlantWithStatus) => void;
  activeFilter: 'TODAS' | 'SEDIENTA' | 'TOCA_HOY' | 'FELIZ';
  onClearFilter: () => void;
}

export const TodayDashboardView: React.FC<TodayDashboardViewProps> = ({
  plants,
  onWater,
  onPostpone,
  onSelectPlant,
  activeFilter,
  onClearFilter,
}) => {
  const filteredPlants = plants.filter((p) => {
    if (activeFilter === 'TODAS') return true;
    return p.statusResult.status === activeFilter;
  });

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.sectionHeader}>
        <View style={styles.titleRow}>
          <Ionicons name="water" size={16} color="#144637" />
          <Text style={styles.sectionTitle}>Prioridad de Cuidados</Text>
        </View>

        <View style={styles.filterRow}>
          {activeFilter !== 'TODAS' && (
            <TouchableOpacity onPress={onClearFilter} style={styles.clearBtn}>
              <Text style={styles.clearText}>Ver todas ({activeFilter})</Text>
            </TouchableOpacity>
          )}
          <Text style={styles.hint}>Toca una planta para ver tips</Text>
        </View>
      </View>

      {/* Cards List */}
      {filteredPlants.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyCircle}>
            <Ionicons name="sparkles" size={24} color="#059669" />
          </View>
          <Text style={styles.emptyTitle}>¡Todo el jardín está hidratado y feliz!</Text>
          <Text style={styles.emptyDesc}>
            No hay plantas pendientes en este semáforo. Revisá la pestaña "Mi Jardín" para ver la colección completa.
          </Text>
        </View>
      ) : (
        filteredPlants.map((plant) => (
          <PlantCareCard
            key={plant.id}
            plant={plant}
            onWater={onWater}
            onPostpone={onPostpone}
            onSelect={onSelectPlant}
          />
        ))
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#144637',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearBtn: {
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  clearText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E11D48',
  },
  hint: {
    fontSize: 10,
    color: '#78716C',
    fontWeight: '500',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    padding: 24,
    alignItems: 'center',
    marginVertical: 12,
  },
  emptyCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
    marginBottom: 4,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 11,
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 16,
  },
});
