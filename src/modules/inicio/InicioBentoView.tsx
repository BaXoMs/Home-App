import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import {
  AppSectionId,
  ResponsiveLayoutProfile,
} from '../../shared/layout/responsive-layout.service';
import {
  BentoSectionCardModel,
  UsageAnalyticsSummary,
} from './domain/home-hub-aggregator.service';
import { TrackedDeviceVitals } from '../dispositivos/domain/device-power.service';
import { DeviceBatteryWidget } from '../dispositivos/DeviceBatteryWidget';
import {
  GoalCategory,
  HomeUser,
  SharedGoal,
} from '../metas/domain/shared-goals.service';
import { SharedGoalsCard } from '../metas/SharedGoalsCard';

export interface HomeActivityItem {
  id: string;
  timeLabel: string;
  title: string;
  sectionLabel: string;
  icon: string;
  accentColor: string;
}

interface InicioBentoViewProps {
  layout: ResponsiveLayoutProfile;
  activeUser: HomeUser;
  devices: TrackedDeviceVitals[];
  onRefreshCurrentDevice: (deviceId: 'phone' | 'tablet') => Promise<void>;
  onSyncDevices: () => Promise<void>;
  goals: SharedGoal[];
  onAddGoal: (goal: {
    title: string;
    category: GoalCategory;
    targetAmount: number;
    deadlineLabel?: string;
  }) => void;
  onContributeGoal: (goalId: string, amount: number, by: HomeUser) => void;
  onDeleteGoal: (goalId: string) => void;
  bentoCards: BentoSectionCardModel[];
  usageAnalytics: UsageAnalyticsSummary;
  recentActivity: HomeActivityItem[];
  onNavigateSection: (section: AppSectionId) => void;
  onQuickWaterAll: () => void;
  onQuickCinemaScene: () => void;
  onQuickFeedFish: () => void;
  onQuickExpense: () => void;
}

export const InicioBentoView: React.FC<InicioBentoViewProps> = ({
  layout,
  activeUser,
  devices,
  onRefreshCurrentDevice,
  onSyncDevices,
  goals,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
  bentoCards,
  usageAnalytics,
  recentActivity,
  onNavigateSection,
  onQuickWaterAll,
  onQuickCinemaScene,
  onQuickFeedFish,
  onQuickExpense,
}) => {
  const gap = 12;
  const cols = layout.bentoColumns;
  const cardWidthPercent =
    cols === 4 ? '23.8%' : cols === 3 ? '31.8%' : cols === 2 ? '48.2%' : '100%';

  const sectionNames: Record<string, string> = {
    plantas: 'Plantas',
    acuarios: 'Acuarios',
    servidores: 'Servidores',
    domotica: 'Domótica',
    finanzas: 'Finanzas',
    recetas: 'Recetas',
    mantenimiento: 'Tareas Hogar',
    camaras: 'Cámaras Eagle',
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Multi-Device Battery & Live Location Widget */}
      <DeviceBatteryWidget
        devices={devices}
        compact={layout.deviceClass === 'mobile'}
        onRefreshCurrentDevice={onRefreshCurrentDevice}
        onSyncAll={onSyncDevices}
      />

      {/* Shared Goals between Mayetezi & Sebastián */}
      <SharedGoalsCard
        goals={goals}
        activeUser={activeUser}
        onAddGoal={onAddGoal}
        onContributeGoal={onContributeGoal}
        onDeleteGoal={onDeleteGoal}
      />

      {/* Quick Action Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.quickActionsRow}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onQuickWaterAll}
          style={styles.quickPill}
        >
          <Text style={styles.quickPillText}>Regar hoy</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onQuickCinemaScene}
          style={styles.quickPill}
        >
          <Text style={styles.quickPillText}>Modo Cine</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onQuickFeedFish}
          style={styles.quickPill}
        >
          <Text style={styles.quickPillText}>Alimentar peces</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onQuickExpense}
          style={styles.quickPill}
        >
          <Text style={styles.quickPillText}>Nuevo gasto</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ALL 8 SECTIONS BENTO GRID */}
      <View style={[styles.bentoGrid, { gap }]}>
        {bentoCards.map((card) => {
          const badgeBg =
            card.badgeTone === 'alert'
              ? WARM_THEME.colors.dangerSoft
              : card.badgeTone === 'warn'
              ? WARM_THEME.colors.warningSoft
              : card.badgeTone === 'paused'
              ? WARM_THEME.colors.recetasSoft
              : card.softColor;

          const badgeFg =
            card.badgeTone === 'alert'
              ? WARM_THEME.colors.danger
              : card.badgeTone === 'warn'
              ? WARM_THEME.colors.warning
              : card.badgeTone === 'paused'
              ? WARM_THEME.colors.recetas
              : card.accentColor;

          return (
            <TouchableOpacity
              key={card.sectionId}
              activeOpacity={0.82}
              onPress={() => onNavigateSection(card.sectionId)}
              style={[styles.bentoCard, { width: cardWidthPercent as any }]}
            >
              <View style={styles.cardTopRow}>
                <View
                  style={[
                    styles.iconSquare,
                    { backgroundColor: card.accentColor },
                  ]}
                >
                  <Ionicons name={card.icon as any} size={18} color="#FFFFFF" />
                </View>

                <View style={[styles.badgePill, { backgroundColor: badgeBg }]}>
                  <Text style={[styles.badgeText, { color: badgeFg }]}>
                    {card.badgeLabel}
                  </Text>
                </View>
              </View>

              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardHeadline} numberOfLines={2}>
                {card.headline}
              </Text>
              <Text style={styles.cardSubline} numberOfLines={2}>
                {card.subline}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* BOTTOM ANALYTICS & RECENT ACTIVITY (Split on Tablet, Stacked on Mobile) */}
      <View
        style={[
          styles.analyticsRow,
          layout.supportsMasterDetail && styles.analyticsRowSplit,
        ]}
      >
        {/* Cross-Section Weekly Usage Chart */}
        <View
          style={[
            styles.analyticsCard,
            layout.supportsMasterDetail && styles.analyticsColLeft,
          ]}
        >
          <View style={styles.analyticsHeader}>
            <View>
              <Text style={styles.analyticsTitle}>
                Uso por sección
              </Text>
              <Text style={styles.analyticsSubtitle}>
                {usageAnalytics.totalInteractions} acciones registradas
              </Text>
            </View>
            {usageAnalytics.mostActiveSection && (
              <View style={styles.topModuleBadge}>
                <Text style={styles.topModuleText}>
                  Más usado: {sectionNames[usageAnalytics.mostActiveSection]}
                </Text>
              </View>
            )}
          </View>

          {/* Module Share Breakdown */}
          <View style={styles.breakdownList}>
            {usageAnalytics.breakdown.slice(0, 6).map((item) => (
              <View key={item.sectionId} style={styles.breakdownRow}>
                <Text style={styles.breakdownName}>
                  {sectionNames[item.sectionId]}
                </Text>
                <View style={styles.breakdownBarBg}>
                  <View
                    style={[
                      styles.breakdownBarFill,
                      { width: `${Math.max(8, item.percentage)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.breakdownPct}>{item.percentage}%</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Unified Recent Activity Timeline */}
        <View
          style={[
            styles.analyticsCard,
            layout.supportsMasterDetail && styles.analyticsColRight,
          ]}
        >
          <Text style={styles.analyticsTitle}>Actividad reciente</Text>
          <Text style={styles.analyticsSubtitle}>
            Eventos sincronizados entre módulos
          </Text>

          <View style={styles.timelineList}>
            {recentActivity.map((act) => (
              <View key={act.id} style={styles.timelineItem}>
                <View
                  style={[
                    styles.timelineDot,
                    { backgroundColor: act.accentColor },
                  ]}
                >
                  <Ionicons name={act.icon as any} size={13} color="#FFFFFF" />
                </View>
                <View style={styles.timelineBody}>
                  <Text style={styles.timelineTitle}>{act.title}</Text>
                  <Text style={styles.timelineMeta}>
                    {act.sectionLabel} — {act.timeLabel}
                  </Text>
                </View>
              </View>
            ))}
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
    paddingTop: 14,
    paddingBottom: 34,
    gap: 16,
  },
  quickActionsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  quickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: WARM_THEME.radii.pill,
  },
  quickEmoji: {
    fontSize: 13,
  },
  quickPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bentoCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 15,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    marginBottom: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 11,
  },
  iconSquare: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
    marginBottom: 3,
  },
  cardHeadline: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
    marginBottom: 3,
  },
  cardSubline: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    lineHeight: 15,
  },
  analyticsRow: {
    gap: 14,
  },
  analyticsRowSplit: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  analyticsColLeft: {
    flex: 1.25,
  },
  analyticsColRight: {
    flex: 1,
  },
  analyticsCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  analyticsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  analyticsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  analyticsSubtitle: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  topModuleBadge: {
    backgroundColor: WARM_THEME.colors.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  topModuleText: {
    fontSize: 10,
    fontWeight: '800',
    color: WARM_THEME.colors.primary,
  },
  barsChartArea: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 118,
    paddingTop: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: WARM_THEME.colors.border,
    marginBottom: 14,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barTrack: {
    width: 22,
    height: 86,
    justifyContent: 'flex-end',
    borderRadius: 7,
    overflow: 'hidden',
    backgroundColor: WARM_THEME.colors.surfaceMuted,
  },
  barSegmentBase: {
    backgroundColor: WARM_THEME.colors.primary,
    width: '100%',
  },
  barSegmentMid: {
    backgroundColor: '#7A9A84',
    width: '100%',
  },
  barSegmentTop: {
    backgroundColor: '#E59876',
    width: '100%',
  },
  barDayLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
    marginTop: 6,
  },
  breakdownList: {
    gap: 8,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  breakdownName: {
    width: 96,
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  breakdownBarBg: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    overflow: 'hidden',
  },
  breakdownBarFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: WARM_THEME.colors.primary,
  },
  breakdownPct: {
    width: 34,
    fontSize: 11,
    fontWeight: '800',
    color: WARM_THEME.colors.textSecondary,
    textAlign: 'right',
  },
  timelineList: {
    marginTop: 14,
    gap: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineBody: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  timelineMeta: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 1,
  },
});
