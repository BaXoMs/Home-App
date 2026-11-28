import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PlantWithStatus } from '../../hooks/useGarden';
import { CareLog } from '../../../core/domain/entities/plant.entity';

interface PlantDetailModalProps {
  plant: PlantWithStatus | null;
  isOpen: boolean;
  onClose: () => void;
  logs: CareLog[];
  onWater: (plantId: string) => void;
  onPostpone: (plantId: string) => void;
  onDelete: (plantId: string) => void;
}

export const PlantDetailModal: React.FC<PlantDetailModalProps> = ({
  plant,
  isOpen,
  onClose,
  logs,
  onWater,
  onPostpone,
  onDelete,
}) => {
  if (!plant) return null;

  const plantLogs = logs.filter((l) => l.plantId === plant.id);

  const handleDelete = () => {
    Alert.alert(
      'Eliminar Planta',
      `¿Estás seguro de que quieres eliminar "${plant.nickname}" de Nuestro Jardín?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            onDelete(plant.id);
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal visible={isOpen} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{plant.nickname}</Text>
              <Text style={styles.subtitle}>
                {plant.speciesName} • 📍 {plant.roomLocation}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            {/* Pet Friendly Alert */}
            {plant.isToxicPets ? (
              <View style={styles.toxicAlert}>
                <Ionicons name="warning" size={18} color="#E11D48" style={styles.alertIcon} />
                <View style={styles.alertTextWrap}>
                  <Text style={styles.toxicTitle}>⚠️ Atención con Mascotas</Text>
                  <Text style={styles.toxicDesc}>
                    Esta especie puede ser tóxica para perros o gatos si muerden sus hojas.
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.safeAlert}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color="#059669"
                  style={styles.alertIcon}
                />
                <View style={styles.alertTextWrap}>
                  <Text style={styles.safeTitle}>✅ 100% Pet Friendly</Text>
                  <Text style={styles.safeDesc}>
                    Segura y no tóxica para perritos y gatitos curiosos.
                  </Text>
                </View>
              </View>
            )}

            {/* Specs Grid */}
            <View style={styles.specsRow}>
              <View style={styles.specBox}>
                <Text style={styles.specLabel}>Ciclo Calculado</Text>
                <Text style={styles.specValue}>cada {plant.calculatedWateringDays}d</Text>
                <Text style={styles.specSub}>
                  Base {plant.baseWateringDays}d • {plant.potLabel}
                </Text>
              </View>

              <View style={styles.specBox}>
                <Text style={styles.specLabel}>Exposición Solar</Text>
                <Text style={styles.specValue}>{plant.sunlightType}</Text>
                <Text style={styles.specSub}>{plant.whoWateredLabel}</Text>
              </View>
            </View>

            {/* Survival Tips */}
            {plant.careTips && (
              <View style={styles.tipsBox}>
                <Text style={styles.tipsTitle}>💡 Tips de Supervivencia:</Text>
                <Text style={styles.tipsText}>{plant.careTips}</Text>
              </View>
            )}

            {/* Notes */}
            {plant.notes && (
              <View style={styles.notesBox}>
                <Text style={styles.notesTitle}>Historia en Casa:</Text>
                <Text style={styles.notesText}>"{plant.notes}"</Text>
              </View>
            )}

            {/* Timeline Historial */}
            <Text style={styles.historyTitle}>
              🕒 Historial de Cuidados ({plantLogs.length})
            </Text>
            <View style={styles.logsList}>
              {plantLogs.length === 0 ? (
                <Text style={styles.noLogs}>No hay registros todavía.</Text>
              ) : (
                plantLogs.map((log) => (
                  <View key={log.id} style={styles.logItem}>
                    <View style={styles.logLeft}>
                      <View style={styles.logTag}>
                        <Text style={styles.logTagText}>{log.actionType}</Text>
                      </View>
                      <Text style={styles.logBy}>
                        Por <Text style={styles.bold}>{log.performedBy}</Text>
                      </Text>
                    </View>
                    <Text style={styles.logDate}>
                      {new Date(log.performedAt).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>
                  </View>
                ))
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsFooter}>
              <TouchableOpacity
                onPress={() => {
                  onPostpone(plant.id);
                  onClose();
                }}
                style={styles.postponeBigBtn}
              >
                <Ionicons name="hourglass-outline" size={15} color="#D97706" />
                <Text style={styles.postponeBigText}>Posponer (+2d)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  onWater(plant.id);
                  onClose();
                }}
                style={styles.waterBigBtn}
              >
                <Ionicons name="water" size={15} color="#6EE7B7" />
                <Text style={styles.waterBigText}>Regar Ahora</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
                <Ionicons name="trash-outline" size={18} color="#E11D48" />
              </TouchableOpacity>
            </View>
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
  subtitle: {
    fontSize: 11,
    color: '#A7F3D0',
    marginTop: 2,
  },
  closeButton: {
    padding: 4,
  },
  body: {
    padding: 20,
    paddingBottom: 40,
  },
  toxicAlert: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    marginBottom: 14,
  },
  safeAlert: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    marginBottom: 14,
  },
  alertIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  alertTextWrap: {
    flex: 1,
  },
  toxicTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#BE123C',
  },
  toxicDesc: {
    fontSize: 11,
    color: '#9F1239',
    marginTop: 2,
  },
  safeTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
  },
  safeDesc: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
  },
  specsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  specBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    borderRadius: 16,
    padding: 12,
  },
  specLabel: {
    fontSize: 10,
    color: '#78716C',
    fontWeight: '600',
  },
  specValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1C1917',
    marginTop: 2,
  },
  specSub: {
    fontSize: 10,
    color: '#A8A29E',
    marginTop: 2,
  },
  tipsBox: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  tipsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4,
  },
  tipsText: {
    fontSize: 11,
    color: '#78350F',
    lineHeight: 16,
  },
  notesBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  notesTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#44403C',
    marginBottom: 2,
  },
  notesText: {
    fontSize: 11,
    color: '#78716C',
    fontStyle: 'italic',
  },
  historyTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#44403C',
    marginBottom: 8,
  },
  logsList: {
    gap: 6,
    marginBottom: 18,
  },
  noLogs: {
    fontSize: 11,
    color: '#A8A29E',
    fontStyle: 'italic',
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    borderRadius: 12,
    padding: 8,
  },
  logLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logTag: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  logTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065F46',
  },
  logBy: {
    fontSize: 11,
    color: '#44403C',
  },
  bold: {
    fontWeight: '700',
  },
  logDate: {
    fontSize: 10,
    color: '#A8A29E',
  },
  actionsFooter: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  postponeBigBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 4,
  },
  postponeBigText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#44403C',
  },
  waterBigBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#144637',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 4,
  },
  waterBigText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  deleteBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
