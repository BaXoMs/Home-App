import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PlantWithStatus } from '../hooks/useGarden';
import { PlantCareCard } from '../components/PlantCareCard';
import { PlantOwner } from '../../core/domain/entities/plant.entity';

interface MyGardenViewProps {
  plants: PlantWithStatus[];
  onWater: (plantId: string) => void;
  onPostpone: (plantId: string) => void;
  onSelectPlant: (plant: PlantWithStatus) => void;
  onAddNewPlant: () => void;
}

export const MyGardenView: React.FC<MyGardenViewProps> = ({
  plants,
  onWater,
  onPostpone,
  onSelectPlant,
  onAddNewPlant,
}) => {
  const [search, setSearch] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<string>('Todas');
  const [selectedOwner, setSelectedOwner] = useState<string>('Todos');

  // Extract unique rooms from current plants
  const availableRooms = useMemo(() => {
    const rooms = Array.from(new Set(plants.map((p) => p.roomLocation).filter(Boolean)));
    return ['Todas', ...rooms];
  }, [plants]);

  const owners: { id: string; label: string; icon: string }[] = [
    { id: 'Todos', label: 'Todos', icon: '' },
    { id: 'AMBOS', label: 'De los dos', icon: '' },
    { id: 'SOFI', label: 'Mayetezi', icon: '' },
    { id: 'ALEX', label: 'Sebastián', icon: '' },
  ];

  const filteredPlants = useMemo(() => {
    return plants.filter((plant) => {
      // Search text
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchesName = plant.nickname.toLowerCase().includes(query);
        const matchesSpecies = plant.speciesName.toLowerCase().includes(query);
        const matchesRoom = plant.roomLocation.toLowerCase().includes(query);
        if (!matchesName && !matchesSpecies && !matchesRoom) return false;
      }

      // Room filter
      if (selectedRoom !== 'Todas' && plant.roomLocation !== selectedRoom) {
        return false;
      }

      // Owner filter
      if (selectedOwner !== 'Todos' && plant.owner !== selectedOwner) {
        return false;
      }

      return true;
    });
  }, [plants, search, selectedRoom, selectedOwner]);

  return (
    <View style={styles.container}>
      {/* Title & Stats */}
      <View style={styles.topStatsRow}>
        <View>
          <Text style={styles.viewTitle}>Colección Completa</Text>
          <Text style={styles.viewSubtitle}>
            {filteredPlants.length} de {plants.length} plantas en casa
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onAddNewPlant}
          style={styles.addSmallBtn}
        >
          <Ionicons name="add" size={16} color="#FFFFFF" />
          <Text style={styles.addSmallText}>Añadir</Text>
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="#78716C" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por apodo, especie o lugar..."
          placeholderTextColor="#A8A29E"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#A8A29E" />
          </TouchableOpacity>
        )}
      </View>

      {/* Room Filter Chips */}
      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {availableRooms.map((room) => {
            const isSelected = selectedRoom === room;
            return (
              <TouchableOpacity
                key={room}
                activeOpacity={0.7}
                onPress={() => setSelectedRoom(room)}
                style={[styles.chip, isSelected && styles.activeChip]}
              >
                <Text style={[styles.chipText, isSelected && styles.activeChipText]}>
                  {room}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Owner Filter Chips */}
      <View style={styles.filterSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {owners.map((owner) => {
            const isSelected = selectedOwner === owner.id;
            return (
              <TouchableOpacity
                key={owner.id}
                activeOpacity={0.7}
                onPress={() => setSelectedOwner(owner.id)}
                style={[styles.ownerChip, isSelected && styles.activeOwnerChip]}
              >
                <Text style={styles.ownerEmoji}>{owner.icon}</Text>
                <Text
                  style={[
                    styles.ownerChipText,
                    isSelected && styles.activeOwnerChipText,
                  ]}
                >
                  {owner.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Plant Cards List */}
      <View style={styles.cardsContainer}>
        {filteredPlants.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="leaf-outline" size={44} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No encontramos plantitas</Text>
            <Text style={styles.emptySubtitle}>
              Probá cambiando los filtros o la búsqueda para encontrar lo que necesitas.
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
  },
  topStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#144637',
  },
  viewSubtitle: {
    fontSize: 12,
    color: '#78716C',
    fontWeight: '500',
    marginTop: 1,
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#144637',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  addSmallText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#1C1917',
    padding: 0,
  },
  filterSection: {
    marginBottom: 8,
  },
  chipsScroll: {
    gap: 6,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  activeChip: {
    backgroundColor: '#144637',
    borderColor: '#144637',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#78716C',
  },
  activeChipText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  ownerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    gap: 4,
  },
  activeOwnerChip: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  ownerEmoji: {
    fontSize: 12,
  },
  ownerChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#57534E',
  },
  activeOwnerChipText: {
    color: '#B45309',
    fontWeight: '800',
  },
  cardsContainer: {
    marginTop: 8,
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    padding: 32,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
    marginTop: 10,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 11,
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 16,
  },
});
