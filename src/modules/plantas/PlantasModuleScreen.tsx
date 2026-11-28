import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';
import { HydrationTrafficLight } from './presentation/components/HydrationTrafficLight';
import { TodayDashboardView } from './presentation/views/TodayDashboardView';
import { MyGardenView } from './presentation/views/MyGardenView';
import { SeasonView } from './presentation/views/SeasonView';
import { SeasonModal } from './presentation/components/modals/SeasonModal';
import { AddPlantModal } from './presentation/components/modals/AddPlantModal';
import { PlantDetailModal } from './presentation/components/modals/PlantDetailModal';
import { PlantWithStatus } from './presentation/hooks/useGarden';
import { PlantDoctorService } from './core/domain/services/plant-doctor.service';
import {
  CareLog,
  GardenSettings,
  PlantOwner,
  PotType,
  Season,
  Species,
  SunlightType,
} from './core/domain/entities/plant.entity';

type PlantSubTab = 'hoy' | 'jardin' | 'doctor' | 'temporada';

const plantDoctor = new PlantDoctorService();

interface PlantasModuleScreenProps {
  layout: ResponsiveLayoutProfile;
  plants: PlantWithStatus[];
  prioritizedPlants: PlantWithStatus[];
  settings: GardenSettings;
  logs: CareLog[];
  catalog: Species[];
  trafficLightCounts: { sedientas: number; tocaHoy: number; felices: number; total: number };
  waterPlant: (id: string) => void;
  postponeWatering: (id: string) => void;
  updateSeason: (season: Season, factor?: number) => void;
  addPlant: (data: {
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
  }) => Promise<void>;
  deletePlant: (id: string) => void;
}

export const PlantasModuleScreen: React.FC<PlantasModuleScreenProps> = ({
  layout,
  plants,
  prioritizedPlants,
  settings,
  logs,
  catalog,
  trafficLightCounts,
  waterPlant,
  postponeWatering,
  updateSeason,
  addPlant,
  deletePlant,
}) => {
  const [subTab, setSubTab] = useState<PlantSubTab>('hoy');
  const [trafficFilter, setTrafficFilter] = useState<
    'TODAS' | 'SEDIENTA' | 'TOCA_HOY' | 'FELIZ'
  >('TODAS');
  const [selectedPlant, setSelectedPlant] = useState<PlantWithStatus | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSeasonOpen, setIsSeasonOpen] = useState(false);

  // Doctor Botánico & Telegram state
  const [symptomSearch, setSymptomSearch] = useState('');
  const [telegramEnabled, setTelegramEnabled] = useState(true);
  const diagnoses = plantDoctor.searchBySymptom(symptomSearch);

  const dueForTelegram = prioritizedPlants
    .filter((p) => p.statusResult.status !== 'FELIZ')
    .map((p) => ({
      nickname: p.nickname,
      roomLocation: p.roomLocation,
      urgent: p.statusResult.status === 'SEDIENTA',
    }));

  return (
    <View style={styles.container}>
      {/* Sub-navigation Pills */}
      <View
        style={[
          styles.subNavRow,
          { paddingHorizontal: layout.horizontalPadding },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subNavChips}
        >
          {(
            [
              { id: 'hoy', label: 'Prioridad Hoy', icon: 'water' },
              { id: 'jardin', label: 'Colección', icon: 'leaf' },
              { id: 'doctor', label: 'Doctor & Plagas', icon: 'medkit' },
              { id: 'temporada', label: 'Clima & Fórmula', icon: 'sunny' },
            ] as const
          ).map((t) => {
            const active = subTab === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={() => setSubTab(t.id)}
                style={[styles.subChip, active && styles.subChipActive]}
              >
                <Ionicons
                  name={t.icon as any}
                  size={15}
                  color={active ? '#FFFFFF' : WARM_THEME.colors.plantas}
                />
                <Text
                  style={[styles.subChipText, active && styles.subChipTextActive]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            onPress={() => setIsAddOpen(true)}
            style={styles.newPlantPill}
          >
            <Ionicons name="add" size={16} color="#FFFFFF" />
            <Text style={styles.newPlantPillText}>Nueva Planta</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Active Sub-View */}
      {subTab === 'hoy' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <HydrationTrafficLight
            activeUser={settings.activeUser}
            season={settings.currentSeason}
            sedientas={trafficLightCounts.sedientas}
            tocaHoy={trafficLightCounts.tocaHoy}
            felices={trafficLightCounts.felices}
            onOpenSeasonModal={() => setIsSeasonOpen(true)}
            selectedFilter={trafficFilter}
            onSelectFilter={setTrafficFilter}
          />

          <TodayDashboardView
            plants={prioritizedPlants}
            onWater={waterPlant}
            onPostpone={postponeWatering}
            onSelectPlant={setSelectedPlant}
            activeFilter={trafficFilter}
            onClearFilter={() => setTrafficFilter('TODAS')}
          />
        </ScrollView>
      )}

      {subTab === 'jardin' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <MyGardenView
            plants={plants}
            onWater={waterPlant}
            onPostpone={postponeWatering}
            onSelectPlant={setSelectedPlant}
            onAddNewPlant={() => setIsAddOpen(true)}
          />
        </ScrollView>
      )}

      {subTab === 'doctor' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.doctorContent,
            { paddingHorizontal: layout.horizontalPadding },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Telegram Bot Morning Reminders Card */}
          <View style={styles.telegramCard}>
            <View style={styles.telegramTop}>
              <View style={styles.telegramTitleRow}>
                <Ionicons name="paper-plane" size={18} color="#FFFFFF" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.telegramTitle}>
                    Recordatorios vía Bot de Telegram
                  </Text>
                  <Text style={styles.telegramSub}>
                    Aviso automático a las 09:00 AM en NodeR si toca regar
                  </Text>
                </View>
                <Switch
                  value={telegramEnabled}
                  onValueChange={setTelegramEnabled}
                  trackColor={{ false: '#CBD5E1', true: '#52B788' }}
                />
              </View>
            </View>
            {telegramEnabled && (
              <View style={styles.telegramPreview}>
                <Text style={styles.telegramPreviewText}>
                  {plantDoctor.buildTelegramMorningReminder(dueForTelegram)}
                </Text>
              </View>
            )}
          </View>

          {/* Symptom Search & Quick Diagnostic Chips */}
          <View style={styles.doctorHeaderCard}>
            <Text style={styles.doctorHeading}>
              🩺 Doctor Botánico · Diagnóstico de Infecciones y Plagas
            </Text>
            <Text style={styles.doctorDesc}>
              Tocá un síntoma o escribí lo que observás en las hojas o tierra para ver la causa y su solución orgánica exacta:
            </Text>

            <View style={styles.searchBox}>
              <Ionicons
                name="search"
                size={17}
                color={WARM_THEME.colors.textSecondary}
              />
              <TextInput
                value={symptomSearch}
                onChangeText={setSymptomSearch}
                placeholder="Ej: hojas amarillas, cochinilla, puntas secas..."
                placeholderTextColor={WARM_THEME.colors.textMuted}
                style={styles.searchInput}
              />
              {symptomSearch.length > 0 && (
                <TouchableOpacity onPress={() => setSymptomSearch('')}>
                  <Ionicons
                    name="close-circle"
                    size={18}
                    color={WARM_THEME.colors.textMuted}
                  />
                </TouchableOpacity>
              )}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickSymptomChips}
            >
              {[
                'Hojas amarillas',
                'Puntas secas',
                'Cochinilla',
                'Mosca sustrato',
                'Hongos',
                'Araña roja',
              ].map((chip) => (
                <TouchableOpacity
                  key={chip}
                  onPress={() =>
                    setSymptomSearch(symptomSearch === chip ? '' : chip)
                  }
                  style={[
                    styles.symptomChip,
                    symptomSearch === chip && styles.symptomChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.symptomChipText,
                      symptomSearch === chip && styles.symptomChipTextActive,
                    ]}
                  >
                    {chip}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Diagnosis Cards */}
          {diagnoses.map((diag) => (
            <View key={diag.id} style={styles.diagCard}>
              <View style={styles.diagTopRow}>
                <Text style={styles.diagTitle}>{diag.title}</Text>
                <View
                  style={[
                    styles.sevBadge,
                    diag.severity === 'ALTA'
                      ? styles.sevHigh
                      : diag.severity === 'MEDIA'
                      ? styles.sevMed
                      : styles.sevLow,
                  ]}
                >
                  <Text style={styles.sevText}>Prioridad {diag.severity}</Text>
                </View>
              </View>
              <Text style={styles.diagSymptom}>🔍 {diag.symptomSummary}</Text>
              <Text style={styles.diagCause}>⚠️ Causa: {diag.rootCause}</Text>
              <View style={styles.solutionBox}>
                <Text style={styles.solutionTitle}>✅ Solución recomendada:</Text>
                <Text style={styles.solutionText}>{diag.organicTreatment}</Text>
              </View>
              <Text style={styles.preventionText}>
                💡 Prevención: {diag.preventionTip}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      {subTab === 'temporada' && (
        <SeasonView
          settings={settings}
          plants={plants}
          onOpenSeasonModal={() => setIsSeasonOpen(true)}
        />
      )}

      <SeasonModal
        isOpen={isSeasonOpen}
        onClose={() => setIsSeasonOpen(false)}
        currentSeason={settings.currentSeason}
        currentFactor={settings.customSeasonFactor}
        onSave={(season, factor) => {
          updateSeason(season, factor);
          setIsSeasonOpen(false);
        }}
      />

      <AddPlantModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        catalog={catalog}
        onAddPlant={async (data) => {
          await addPlant(data);
          setIsAddOpen(false);
        }}
      />

      <PlantDetailModal
        plant={selectedPlant}
        isOpen={!!selectedPlant}
        onClose={() => setSelectedPlant(null)}
        logs={logs}
        onWater={(id) => {
          waterPlant(id);
          setSelectedPlant(null);
        }}
        onPostpone={(id) => {
          postponeWatering(id);
          setSelectedPlant(null);
        }}
        onDelete={(id) => {
          deletePlant(id);
          setSelectedPlant(null);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  subNavRow: {
    paddingVertical: 10,
    backgroundColor: WARM_THEME.colors.background,
  },
  subNavChips: {
    gap: 8,
    alignItems: 'center',
  },
  subChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: WARM_THEME.radii.pill,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  subChipActive: {
    backgroundColor: WARM_THEME.colors.plantas,
    borderColor: WARM_THEME.colors.plantas,
  },
  subChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.plantas,
  },
  subChipTextActive: {
    color: '#FFFFFF',
  },
  newPlantPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: WARM_THEME.radii.pill,
    backgroundColor: WARM_THEME.colors.primary,
  },
  newPlantPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  doctorContent: {
    paddingBottom: 36,
    gap: 12,
  },
  telegramCard: {
    backgroundColor: WARM_THEME.colors.plantas,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
  },
  telegramTop: {
    marginBottom: 4,
  },
  telegramTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  telegramTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  telegramSub: {
    fontSize: 11,
    color: '#D8F3DC',
    marginTop: 2,
  },
  telegramPreview: {
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: 11,
  },
  telegramPreviewText: {
    fontSize: 11,
    color: '#F1FAEE',
    lineHeight: 17,
  },
  doctorHeaderCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  doctorHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
    marginBottom: 4,
  },
  doctorDesc: {
    fontSize: 12,
    color: WARM_THEME.colors.textSecondary,
    lineHeight: 17,
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: WARM_THEME.colors.background,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: WARM_THEME.colors.textPrimary,
    padding: 0,
  },
  quickSymptomChips: {
    gap: 6,
  },
  symptomChip: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
  },
  symptomChipActive: {
    backgroundColor: WARM_THEME.colors.primary,
  },
  symptomChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  symptomChipTextActive: {
    color: '#FFFFFF',
  },
  diagCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 6,
  },
  diagTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  diagTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
    flex: 1,
  },
  sevBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  sevHigh: {
    backgroundColor: '#FFEDD5',
  },
  sevMed: {
    backgroundColor: '#FEF3C7',
  },
  sevLow: {
    backgroundColor: '#E8F5EE',
  },
  sevText: {
    fontSize: 10,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  diagSymptom: {
    fontSize: 12,
    color: WARM_THEME.colors.textPrimary,
    fontWeight: '600',
  },
  diagCause: {
    fontSize: 12,
    color: WARM_THEME.colors.textSecondary,
  },
  solutionBox: {
    backgroundColor: WARM_THEME.colors.plantasSoft,
    borderRadius: 12,
    padding: 11,
    marginTop: 4,
  },
  solutionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: WARM_THEME.colors.plantas,
    marginBottom: 2,
  },
  solutionText: {
    fontSize: 12,
    color: WARM_THEME.colors.textPrimary,
    lineHeight: 17,
  },
  preventionText: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
});
