import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Species, PotType, SunlightType, PlantOwner } from '../../../core/domain/entities/plant.entity';

interface AddPlantModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog: Species[];
  onAddPlant: (plantData: {
    nickname: string;
    speciesName: string;
    scientificName?: string;
    speciesId?: string;
    roomLocation: string;
    potType: PotType;
    sunlightType: SunlightType;
    baseWateringDays: number;
    owner: PlantOwner;
    notes?: string;
    isToxicPets?: boolean;
    careTips?: string;
  }) => Promise<void>;
}

export const AddPlantModal: React.FC<AddPlantModalProps> = ({
  isOpen,
  onClose,
  catalog,
  onAddPlant,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null);

  const [nickname, setNickname] = useState('');
  const [roomLocation, setRoomLocation] = useState('Sala');
  const [potType, setPotType] = useState<PotType>('CERAMICA');
  const [sunlightType, setSunlightType] = useState<SunlightType>('SEMISOMBRA');
  const [baseWateringDays, setBaseWateringDays] = useState(7);
  const [owner, setOwner] = useState<PlantOwner>('AMBOS');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredCatalog = catalog.filter(
    (s) =>
      s.commonName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.scientificName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectSpecies = (sp: Species) => {
    setSelectedSpecies(sp);
    setSunlightType(sp.sunlightType);
    setBaseWateringDays(sp.wateringIntervalDays);
    if (!nickname) {
      setNickname(sp.commonName);
    }
  };

  const handleSubmit = async () => {
    if (!nickname.trim()) return;

    try {
      setIsSubmitting(true);
      await onAddPlant({
        nickname: nickname.trim(),
        speciesName: selectedSpecies ? selectedSpecies.commonName : nickname.trim(),
        scientificName: selectedSpecies?.scientificName,
        speciesId: selectedSpecies?.id,
        roomLocation,
        potType,
        sunlightType,
        baseWateringDays,
        owner,
        notes: notes.trim() || undefined,
        isToxicPets: selectedSpecies?.isToxicPets,
        careTips: selectedSpecies?.careTips,
      });

      setNickname('');
      setSelectedSpecies(null);
      setSearchTerm('');
      setNotes('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const rooms = ['Sala', 'Recámara', 'Balcón', 'Estudio', 'Cocina', 'Entrada', 'Patio', 'Baño'];

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>🌿 Nueva Planta en Casa</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            {/* Buscador de catálogo */}
            <Text style={styles.label}>Buscar en Catálogo Botánico (30+ especies)</Text>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={16} color="#A8A29E" style={styles.searchIcon} />
              <TextInput
                placeholder="Ej. Monstera, Potos, Cuna de Moisés..."
                placeholderTextColor="#A8A29E"
                value={searchTerm}
                onChangeText={setSearchTerm}
                style={styles.searchInput}
              />
            </View>

            {/* Chips de sugerencias del catálogo */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
              {filteredCatalog.slice(0, 8).map((sp) => {
                const isSelected = selectedSpecies?.id === sp.id;
                return (
                  <TouchableOpacity
                    key={sp.id}
                    onPress={() => handleSelectSpecies(sp)}
                    style={[styles.catalogChip, isSelected && styles.activeChip]}
                  >
                    <Text style={[styles.chipText, isSelected && styles.activeChipText]}>
                      {sp.commonName}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Ficha rápida si seleccionó especie */}
            {selectedSpecies && (
              <View style={styles.speciesCard}>
                <Text style={styles.speciesTitle}>
                  {selectedSpecies.commonName} ({selectedSpecies.scientificName})
                </Text>
                <Text style={styles.speciesTips}>{selectedSpecies.careTips}</Text>
              </View>
            )}

            {/* Apodo */}
            <Text style={styles.label}>Apodo de la Planta *</Text>
            <TextInput
              placeholder="Ej. Doña Blanca, Greñudo, La Consentida..."
              placeholderTextColor="#A8A29E"
              value={nickname}
              onChangeText={setNickname}
              style={styles.input}
            />

            {/* Ubicación */}
            <Text style={styles.label}>Ubicación en Casa</Text>
            <View style={styles.optionsWrap}>
              {rooms.map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRoomLocation(r)}
                  style={[styles.optionPill, roomLocation === r && styles.activePill]}
                >
                  <Text style={[styles.pillText, roomLocation === r && styles.activePillText]}>
                    📍 {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Tipo de Maceta */}
            <Text style={styles.label}>Tipo de Maceta</Text>
            <View style={styles.optionsRow}>
              {[
                { id: 'BARRO', label: '🏺 Barro (0.85x)' },
                { id: 'CERAMICA', label: '🪴 Cerámica (1.0x)' },
                { id: 'PLASTICO', label: '🪣 Plástico (1.0x)' },
              ].map((p) => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => setPotType(p.id as PotType)}
                  style={[styles.optionPill, potType === p.id && styles.activePill]}
                >
                  <Text style={[styles.pillText, potType === p.id && styles.activePillText]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Dueño */}
            <Text style={styles.label}>Responsable</Text>
            <View style={styles.optionsRow}>
              {[
                { id: 'AMBOS', label: 'De los dos' },
                { id: 'SOFI', label: 'De Mayetezi' },
                { id: 'ALEX', label: 'De Sebastián' },
              ].map((o) => (
                <TouchableOpacity
                  key={o.id}
                  onPress={() => setOwner(o.id as PlantOwner)}
                  style={[styles.optionPill, owner === o.id && styles.activePill]}
                >
                  <Text style={[styles.pillText, owner === o.id && styles.activePillText]}>
                    {o.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Días Base con Stepper */}
            <View style={styles.stepperContainer}>
              <View>
                <Text style={styles.label}>Frecuencia Base de Riego</Text>
                <Text style={styles.stepperSub}>Cada {baseWateringDays} días</Text>
              </View>
              <View style={styles.stepperButtons}>
                <TouchableOpacity
                  onPress={() => setBaseWateringDays((d) => Math.max(1, d - 1))}
                  style={styles.stepBtn}
                >
                  <Ionicons name="remove" size={16} color="#144637" />
                </TouchableOpacity>
                <Text style={styles.stepCount}>{baseWateringDays}d</Text>
                <TouchableOpacity
                  onPress={() => setBaseWateringDays((d) => Math.min(30, d + 1))}
                  style={styles.stepBtn}
                >
                  <Ionicons name="add" size={16} color="#144637" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Notas */}
            <Text style={styles.label}>Historia o Notas Personales</Text>
            <TextInput
              placeholder="Ej. Nos la regalaron de aniversario..."
              placeholderTextColor="#A8A29E"
              value={notes}
              onChangeText={setNotes}
              style={[styles.input, styles.textArea]}
              multiline
              numberOfLines={2}
            />

            {/* Submit */}
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={isSubmitting || !nickname.trim()}
              onPress={handleSubmit}
              style={[styles.submitButton, (!nickname.trim() || isSubmitting) && styles.disabledButton]}
            >
              <Text style={styles.submitText}>
                {isSubmitting ? 'Guardando...' : '🌱 Agregar a Nuestro Jardín'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FAF7F2',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
  },
  header: {
    backgroundColor: '#144637',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 4,
  },
  body: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#44403C',
    marginBottom: 6,
    marginTop: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 12,
    color: '#1C1917',
  },
  chipsRow: {
    marginTop: 8,
    marginBottom: 4,
  },
  catalogChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    marginRight: 6,
  },
  activeChip: {
    backgroundColor: '#144637',
    borderColor: '#144637',
  },
  chipText: {
    fontSize: 11,
    color: '#57534E',
    fontWeight: '600',
  },
  activeChipText: {
    color: '#FFFFFF',
  },
  speciesCard: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 14,
    padding: 10,
    marginTop: 8,
  },
  speciesTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
  },
  speciesTips: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 42,
    fontSize: 13,
    color: '#1C1917',
  },
  textArea: {
    height: 60,
    paddingTop: 8,
  },
  optionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  optionPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
  },
  activePill: {
    backgroundColor: '#144637',
    borderColor: '#144637',
  },
  pillText: {
    fontSize: 11,
    color: '#57534E',
    fontWeight: '600',
  },
  activePillText: {
    color: '#FFFFFF',
  },
  stepperContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E7E5E4',
  },
  stepperSub: {
    fontSize: 11,
    color: '#78716C',
  },
  stepperButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  stepCount: {
    fontSize: 13,
    fontWeight: '800',
    color: '#144637',
    minWidth: 32,
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#144637',
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 20,
  },
  disabledButton: {
    opacity: 0.5,
  },
  submitText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
