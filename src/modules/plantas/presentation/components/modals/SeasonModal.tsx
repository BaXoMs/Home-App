import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Season } from '../../../core/domain/entities/plant.entity';

interface SeasonModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSeason: Season;
  currentFactor?: number;
  onSave: (season: Season, factor?: number) => void;
}

export const SeasonModal: React.FC<SeasonModalProps> = ({
  isOpen,
  onClose,
  currentSeason,
  currentFactor = 1.15,
  onSave,
}) => {
  const [selectedSeason, setSelectedSeason] = useState<Season>(currentSeason);
  const [factor, setFactor] = useState<number>(currentFactor);

  const seasons: { id: Season; name: string; icon: string; defaultFactor: number; desc: string }[] = [
    {
      id: 'PRIMAVERA',
      name: 'Primavera',
      icon: '🌸',
      defaultFactor: 0.85,
      desc: 'Brote activo y mayor consumo de agua.',
    },
    {
      id: 'VERANO',
      name: 'Verano',
      icon: '☀️',
      defaultFactor: 0.85,
      desc: 'Altas temperaturas y evaporación rápida.',
    },
    {
      id: 'OTONO',
      name: 'Otoño Templado',
      icon: '🍂',
      defaultFactor: 1.15,
      desc: 'Clima fresco y riego más espaciado.',
    },
    {
      id: 'INVIERNO',
      name: 'Invierno Frío',
      icon: '❄️',
      defaultFactor: 1.4,
      desc: 'Reposo vegetativo (sustrato tarda en secar).',
    },
  ];

  const handleSelectSeason = (s: Season) => {
    setSelectedSeason(s);
    const found = seasons.find((item) => item.id === s);
    if (found) {
      setFactor(found.defaultFactor);
    }
  };

  const handleApply = () => {
    onSave(selectedSeason, factor);
    onClose();
  };

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Ajuste Climático y Estación</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.desc}>
              Calibra la estación de la casa para recalcular automáticamente el semáforo y los días de riego de todas las plantas.
            </Text>

            {/* Season buttons */}
            <View style={styles.seasonsGrid}>
              {seasons.map((s) => {
                const isSelected = selectedSeason === s.id;
                return (
                  <TouchableOpacity
                    key={s.id}
                    activeOpacity={0.8}
                    onPress={() => handleSelectSeason(s.id)}
                    style={[styles.seasonCard, isSelected && styles.selectedSeasonCard]}
                  >
                    <Text style={styles.cardEmoji}>{s.icon}</Text>
                    <Text style={styles.cardName}>{s.name}</Text>
                    <Text style={styles.cardDesc}>{s.desc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Factor Box */}
            <View style={styles.factorBox}>
              <View style={styles.factorHeader}>
                <Text style={styles.factorLabel}>Factor Dinámico Activo</Text>
                <View style={styles.factorBadge}>
                  <Text style={styles.factorBadgeText}>{factor.toFixed(2)}x</Text>
                </View>
              </View>
              <Text style={styles.factorExplain}>
                Multiplica la frecuencia base de cada planta según la temperatura de la casa.
              </Text>
            </View>

            {/* Mathematical Formula Box */}
            <View style={styles.formulaBox}>
              <Text style={styles.formulaTitle}>📐 Fórmula Matemática de Riego:</Text>
              <Text style={styles.formulaCode}>
                Días = round(DíasBase × F_estación ({factor.toFixed(2)}x) × F_maceta)
              </Text>
              <Text style={styles.formulaNote}>
                🏺 Barro seca rápido (0.85x) • 🪴 Cerámica/Plástico retienen humedad (1.0x-1.1x).
              </Text>
            </View>

            {/* Submit button */}
            <TouchableOpacity activeOpacity={0.85} onPress={handleApply} style={styles.submitButton}>
              <Text style={styles.submitText}>Aplicar Calibración</Text>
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
    maxHeight: '85%',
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
    paddingBottom: 36,
  },
  desc: {
    fontSize: 12,
    color: '#57534E',
    marginBottom: 16,
    lineHeight: 18,
  },
  seasonsGrid: {
    gap: 10,
    marginBottom: 16,
  },
  seasonCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    borderRadius: 16,
    padding: 12,
  },
  selectedSeasonCard: {
    borderColor: '#144637',
    borderWidth: 2,
    backgroundColor: '#ECFDF5',
  },
  cardEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  cardName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1917',
  },
  cardDesc: {
    fontSize: 11,
    color: '#78716C',
    marginTop: 2,
  },
  factorBox: {
    backgroundColor: '#F5F5F4',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E7E5E4',
    marginBottom: 14,
  },
  factorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  factorLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#44403C',
  },
  factorBadge: {
    backgroundColor: '#144637',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  factorBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FDE68A',
  },
  factorExplain: {
    fontSize: 11,
    color: '#78716C',
  },
  formulaBox: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 18,
  },
  formulaTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4,
  },
  formulaCode: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: '#78350F',
    backgroundColor: 'rgba(254, 243, 199, 0.8)',
    padding: 6,
    borderRadius: 8,
  },
  formulaNote: {
    fontSize: 10,
    color: '#B45309',
    marginTop: 6,
  },
  submitButton: {
    backgroundColor: '#144637',
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
  },
  submitText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
