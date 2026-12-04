import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Text,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { WARM_THEME } from './src/shared/theme/warm-theme';
import { usePersistedState } from './src/shared/storage/local-store';
import {
  AppSectionId,
  ResponsiveLayoutService,
} from './src/shared/layout/responsive-layout.service';
import { AdaptiveNavigationShell } from './src/shared/components/AdaptiveNavigationShell';
import {
  HomeAuthSession,
  homeHubClient,
  RealSmartDevice,
} from './src/shared/auth/home-auth.client';
import { LoginScreen } from './src/shared/auth/LoginScreen';

import { HomeHubAggregatorService } from './src/modules/inicio/domain/home-hub-aggregator.service';
import {
  HomeActivityItem,
  InicioBentoView,
} from './src/modules/inicio/InicioBentoView';

import {
  INITIAL_TRACKED_DEVICES,
  TrackedDeviceVitals,
} from './src/modules/dispositivos/domain/device-power.service';
import { DeviceTelemetryClient } from './src/modules/dispositivos/domain/device-telemetry.client';
import {
  GoalCategory,
  HomeUser,
  SharedGoal,
} from './src/modules/metas/domain/shared-goals.service';

import { useGarden } from './src/modules/plantas/presentation/hooks/useGarden';
import { PlantasModuleScreen } from './src/modules/plantas/PlantasModuleScreen';

import { AquariumTelemetryService } from './src/modules/acuarios/domain/aquarium-telemetry.service';
import {
  AcuariosView,
  AquariumState,
} from './src/modules/acuarios/AcuariosView';

import {
  INITIAL_SERVER_SERVICES,
  ServerServiceEndpoint,
} from './src/modules/servidores/servers-catalog';
import { ServidoresView } from './src/modules/servidores/ServidoresView';

import { DomoticaView } from './src/modules/domotica/DomoticaView';
import {
  FinanzasView,
  HouseholdExpense,
} from './src/modules/finanzas/FinanzasView';
import { RecetasView } from './src/modules/recetas/RecetasView';
import {
  HomeMaintenanceTask,
  MantenimientoView,
} from './src/modules/mantenimiento/MantenimientoView';
import { CamarasEagleView } from './src/modules/camaras/CamarasEagleView';

const layoutService = new ResponsiveLayoutService();
const hubAggregator = new HomeHubAggregatorService();
const aquariumService = new AquariumTelemetryService();
const deviceTelemetryClient = new DeviceTelemetryClient();

export default function App() {
  const { width, height } = useWindowDimensions();
  const layout = useMemo(
    () => layoutService.resolveLayout(width || 390, height || 844),
    [width, height]
  );

  // Exclusive 2-User Auth Session (Mayetezi & Sebastián)
  const [session, setSession] = usePersistedState<HomeAuthSession | null>(
    '@homeapp_auth_session_v1',
    null
  );

  const [activeSection, setActiveSection] = useState<AppSectionId>('inicio');
  const [networkMode, setNetworkMode] = usePersistedState<'LAN' | 'Tailscale'>(
    '@homeapp_net_mode',
    'Tailscale'
  );

  const {
    plants,
    prioritizedPlants,
    settings,
    logs,
    catalog,
    trafficLightCounts,
    isLoading,
    waterPlant,
    postponeWatering,
    updateSeason,
    addPlant,
    deletePlant,
  } = useGarden();

  const activeUser: HomeUser = session?.user || 'Sebastián';
  const sessionToken = session?.token || '';

  // Tracked Devices Battery & Location State
  const [devices, setDevices] = usePersistedState<TrackedDeviceVitals[]>(
    '@homeapp_devices_v1',
    INITIAL_TRACKED_DEVICES
  );

  // SHARED STATE (Synced via NodeR SQLite between Mayetezi & Sebastián — starts clean!)
  const [goals, setGoals] = usePersistedState<SharedGoal[]>(
    '@homeapp_shared_goals_v2',
    []
  );
  const [recentActivity, setRecentActivity] = usePersistedState<
    HomeActivityItem[]
  >('@homeapp_activity_v2', []);
  const [maintenanceTasks, setMaintenanceTasks] = usePersistedState<
    HomeMaintenanceTask[]
  >('@homeapp_maintenance_v2', []);
  const [aquarium, setAquarium] = usePersistedState<AquariumState>(
    '@homeapp_aquarium_v2',
    {
      currentTempC: 25.0,
      minIdealC: 24.5,
      maxIdealC: 26.5,
      targetHeaterC: 25.5,
      lampOn: false,
      lampAutoSchedule: false,
      heaterMainOn: false,
      heaterAuxOn: false,
      heaterAutoMode: false,
      telegramAlertsEnabled: false,
      lastFedLabel: 'Sin registro',
    }
  );
  const [smartDevices, setSmartDevices] = usePersistedState<RealSmartDevice[]>(
    '@homeapp_domotica_real_v2',
    []
  );

  // PRIVATE STATE PER USER (Finanzas — NEVER shared between Mayetezi & Sebastián)
  const [expensesByUser, setExpensesByUser] = usePersistedState<
    Record<HomeUser, HouseholdExpense[]>
  >('@homeapp_private_expenses_v2', {
    Mayetezi: [],
    Sebastián: [],
  });
  const [budgetByUser, setBudgetByUser] = usePersistedState<
    Record<HomeUser, number>
  >('@homeapp_private_budget_v2', {
    Mayetezi: 0,
    Sebastián: 0,
  });

  const userExpenses = expensesByUser[activeUser] || [];
  const userMonthlyBudget = budgetByUser[activeUser] || 0;

  // Cross-Section Real Usage Counters (starts clean at 0)
  const [usageCounts, setUsageCounts] = usePersistedState<
    Record<Exclude<AppSectionId, 'inicio'>, number>
  >('@homeapp_usage_counts_v2', {
    plantas: 0,
    acuarios: 0,
    servidores: 0,
    domotica: 0,
    finanzas: 0,
    recetas: 0,
    mantenimiento: 0,
    camaras: 0,
  });

  // Servers State
  const [ecoNightMode, setEcoNightMode] = usePersistedState(
    '@homeapp_eco_mode',
    true
  );
  const [proxmoxAwake, setProxmoxAwake] = useState(false);
  const [services, setServices] = usePersistedState<ServerServiceEndpoint[]>(
    '@homeapp_services_v1',
    INITIAL_SERVER_SERVICES
  );

  const currentDeviceKind: 'phone' | 'tablet' =
    layout.deviceClass === 'mobile' ? 'phone' : 'tablet';

  const bumpUsage = (sec: Exclude<AppSectionId, 'inicio'>) => {
    setUsageCounts((prev) => ({ ...prev, [sec]: (prev[sec] || 0) + 1 }));
  };

  const pushActivity = useCallback(
    (title: string, sectionLabel: string, icon: string, accentColor: string) => {
      setRecentActivity((prev) => {
        const next = [
          {
            id: `act-${Date.now()}`,
            timeLabel: 'Recién',
            title,
            sectionLabel,
            icon,
            accentColor,
          },
          ...prev.slice(0, 14),
        ];
        if (sessionToken) {
          void homeHubClient.pushSharedState(
            networkMode,
            sessionToken,
            'activity',
            next
          );
        }
        return next;
      });
    },
    [networkMode, sessionToken, setRecentActivity]
  );

  // --- SYNC SHARED + PRIVATE + DOMÓTICA FROM NODER ---
  const syncFromNodeR = useCallback(async () => {
    if (!sessionToken) return;
    const [shared, priv, domDevs] = await Promise.all([
      homeHubClient.fetchSharedState(networkMode, sessionToken),
      homeHubClient.fetchPrivateState(networkMode, sessionToken),
      homeHubClient.fetchDomoticaDevices(networkMode, sessionToken),
    ]);

    if (shared) {
      if (Array.isArray(shared.goals)) setGoals(shared.goals);
      if (Array.isArray(shared.maintenance)) setMaintenanceTasks(shared.maintenance);
      if (Array.isArray(shared.activity)) setRecentActivity(shared.activity);
      if (shared.aquarium && typeof shared.aquarium === 'object') {
        setAquarium((prev) => ({ ...prev, ...shared.aquarium }));
      }
    }

    if (priv) {
      if (Array.isArray(priv.finanzas_expenses)) {
        setExpensesByUser((prev) => ({
          ...prev,
          [activeUser]: priv.finanzas_expenses,
        }));
      }
      if (typeof priv.finanzas_budget === 'number') {
        setBudgetByUser((prev) => ({
          ...prev,
          [activeUser]: priv.finanzas_budget,
        }));
      }
    }

    if (domDevs) {
      setSmartDevices(domDevs);
    }
  }, [
    activeUser,
    networkMode,
    sessionToken,
    setAquarium,
    setBudgetByUser,
    setExpensesByUser,
    setGoals,
    setMaintenanceTasks,
    setRecentActivity,
    setSmartDevices,
  ]);

  const syncDevicesFromNodeR = useCallback(async () => {
    const res = await deviceTelemetryClient.fetchDevices(networkMode);
    if (res.live) {
      setDevices(res.devices);
    }
  }, [networkMode, setDevices]);

  const reportCurrentDeviceVitals = useCallback(
    async (deviceId: 'phone' | 'tablet', includeLocation: boolean) => {
      const vitals = await deviceTelemetryClient.readCurrentDeviceVitals(
        deviceId,
        includeLocation
      );
      if (!vitals) return;

      setDevices((prev) =>
        prev.map((d) =>
          d.id === deviceId
            ? {
                ...d,
                ...vitals,
                level:
                  typeof vitals.level === 'number' ? vitals.level : d.level,
              }
            : d
        )
      );

      await deviceTelemetryClient.pushDeviceTelemetry(networkMode, {
        ...vitals,
        id: deviceId,
      });
      await syncDevicesFromNodeR();
    },
    [networkMode, setDevices, syncDevicesFromNodeR]
  );

  useEffect(() => {
    if (!session) return;
    void syncFromNodeR();
    void syncDevicesFromNodeR();
    void reportCurrentDeviceVitals(currentDeviceKind, false);
    const interval = setInterval(() => {
      void syncFromNodeR();
      void syncDevicesFromNodeR();
      void reportCurrentDeviceVitals(currentDeviceKind, false);
    }, 30000);
    return () => clearInterval(interval);
  }, [
    session,
    currentDeviceKind,
    syncFromNodeR,
    syncDevicesFromNodeR,
    reportCurrentDeviceVitals,
  ]);

  // Derived Home Hub Bento Snapshot
  const bentoCards = useMemo(() => {
    const activeLightsCount = smartDevices.filter((d) => d.isOn).length;
    const totalSpent = userExpenses.reduce((s, e) => s + e.amount, 0);
    const budgetPct =
      userMonthlyBudget > 0
        ? Math.min(100, Math.round((totalSpent / userMonthlyBudget) * 100))
        : 0;
    const pendingMaint = maintenanceTasks.filter((t) => !t.completed);
    const nextMaint = pendingMaint[0];

    return hubAggregator.buildBentoCards({
      plants: {
        sedientas: trafficLightCounts.sedientas,
        tocaHoy: trafficLightCounts.tocaHoy,
        felices: trafficLightCounts.felices,
      },
      aquarium: {
        tempC: aquarium.currentTempC,
        lampOn: aquarium.lampOn,
        heaterOn: aquarium.heaterMainOn,
        status: aquariumService.evaluateTemperature(
          aquarium.currentTempC,
          aquarium.minIdealC,
          aquarium.maxIdealC
        ),
      },
      servers: {
        rpiOnline: true,
        proxmoxEcoMode: !proxmoxAwake,
        activeServices: services.length,
        totalServices: services.length,
      },
      domotica: {
        activeLights: activeLightsCount,
        activeScene:
          smartDevices.length > 0
            ? `${smartDevices.length} equipos`
            : 'Sin equipos',
      },
      finanzas: {
        budgetUsedPercent: budgetPct,
        availableAmount: Math.max(0, userMonthlyBudget - totalSpent),
        nextDueLabel: `Privado de ${activeUser}`,
      },
      recetas: {
        featuredRecipe: 'Recetario compartido',
        pausedForUpdates: false,
      },
      mantenimiento: {
        nextTaskTitle: nextMaint
          ? nextMaint.title.split(' ').slice(0, 3).join(' ')
          : 'Sin tareas',
        assignedTo: nextMaint ? nextMaint.assignedTo : activeUser,
        pendingCount: pendingMaint.length,
      },
      camaras: {
        onlineCameras: 0,
        totalCameras: 0,
        lastEventLabel: 'Conectar Eagle',
      },
    });
  }, [
    trafficLightCounts,
    aquarium,
    proxmoxAwake,
    services.length,
    smartDevices,
    userExpenses,
    userMonthlyBudget,
    activeUser,
    maintenanceTasks,
  ]);

  const usageAnalytics = useMemo(() => {
    return hubAggregator.computeUsageAnalytics(
      (Object.keys(usageCounts) as Array<Exclude<AppSectionId, 'inicio'>>).map(
        (k) => ({
          sectionId: k,
          interactions: usageCounts[k],
        })
      )
    );
  }, [usageCounts]);

  const handleSelectSection = (sec: AppSectionId) => {
    setActiveSection(sec);
    if (sec !== 'inicio') {
      bumpUsage(sec);
    }
  };

  // --- AUTH GATE (Exclusive to Mayetezi & Sebastián) ---
  if (!session) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeRoot} edges={['top', 'left', 'right', 'bottom']}>
          <StatusBar style="dark" />
          <LoginScreen
            networkMode={networkMode}
            onToggleNetworkMode={() =>
              setNetworkMode((m) => (m === 'LAN' ? 'Tailscale' : 'LAN'))
            }
            onAuthenticated={(s) => setSession(s)}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loadingScreen}>
          <StatusBar style="dark" />
          <ActivityIndicator size="large" color={WARM_THEME.colors.primary} />
          <Text style={styles.loadingLabel}>
            Sincronizando Nuestro Hogar...
          </Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={styles.safeRoot}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <StatusBar style="dark" />

        <AdaptiveNavigationShell
          layout={layout}
          sections={layoutService.getAllSections()}
          mobilePrimarySections={layoutService.getMobilePrimarySections()}
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          activeUser={activeUser}
          onLogout={() => setSession(null)}
          networkMode={networkMode}
          onToggleNetworkMode={() =>
            setNetworkMode((m) => (m === 'LAN' ? 'Tailscale' : 'LAN'))
          }
        >
          {activeSection === 'inicio' && (
            <InicioBentoView
              layout={layout}
              activeUser={activeUser}
              devices={devices}
              onRefreshCurrentDevice={(devId) =>
                reportCurrentDeviceVitals(devId, true)
              }
              onSyncDevices={syncDevicesFromNodeR}
              goals={goals}
              onAddGoal={(g: {
                title: string;
                category: GoalCategory;
                targetAmount: number;
                deadlineLabel?: string;
              }) => {
                setGoals((prev) => {
                  const next: SharedGoal[] = [
                    {
                      id: `goal-${Date.now()}`,
                      title: g.title,
                      category: g.category,
                      targetAmount: g.targetAmount,
                      deadlineLabel: g.deadlineLabel,
                      contributions: [],
                      completed: false,
                    },
                    ...prev,
                  ];
                  if (sessionToken) {
                    void homeHubClient.pushSharedState(
                      networkMode,
                      sessionToken,
                      'goals',
                      next
                    );
                  }
                  return next;
                });
                pushActivity(
                  `${activeUser} creó la meta "${g.title}"`,
                  'Metas',
                  'flag',
                  WARM_THEME.colors.primary
                );
              }}
              onContributeGoal={(goalId, amount, by) => {
                setGoals((prev) => {
                  const next = prev.map((g) => {
                    if (g.id !== goalId) return g;
                    const updatedContribs = [
                      ...g.contributions,
                      {
                        id: `c-${Date.now()}`,
                        by,
                        amount,
                        dateLabel: 'Hoy',
                      },
                    ];
                    const total = updatedContribs.reduce(
                      (s, c) => s + c.amount,
                      0
                    );
                    return {
                      ...g,
                      contributions: updatedContribs,
                      completed: total >= g.targetAmount,
                    };
                  });
                  if (sessionToken) {
                    void homeHubClient.pushSharedState(
                      networkMode,
                      sessionToken,
                      'goals',
                      next
                    );
                  }
                  return next;
                });
                pushActivity(
                  `${by} aportó $${amount.toLocaleString('es-MX')} a una meta compartida`,
                  'Metas',
                  'flag',
                  WARM_THEME.colors.primary
                );
              }}
              onDeleteGoal={(goalId) => {
                setGoals((prev) => {
                  const next = prev.filter((g) => g.id !== goalId);
                  if (sessionToken) {
                    void homeHubClient.pushSharedState(
                      networkMode,
                      sessionToken,
                      'goals',
                      next
                    );
                  }
                  return next;
                });
              }}
              bentoCards={bentoCards}
              usageAnalytics={usageAnalytics}
              recentActivity={recentActivity}
              onNavigateSection={handleSelectSection}
              onQuickWaterAll={() => {
                const urgent = prioritizedPlants.find(
                  (p) => p.statusResult.status !== 'FELIZ'
                );
                if (urgent) {
                  waterPlant(urgent.id);
                  bumpUsage('plantas');
                  pushActivity(
                    `${activeUser} regó ${urgent.nickname}`,
                    'Plantas',
                    'leaf',
                    WARM_THEME.colors.plantas
                  );
                } else {
                  handleSelectSection('plantas');
                }
              }}
              onQuickCinemaScene={() => handleSelectSection('domotica')}
              onQuickFeedFish={() => {
                setAquarium((prev) => {
                  const next = {
                    ...prev,
                    lastFedLabel: `Hoy por ${activeUser}`,
                  };
                  if (sessionToken) {
                    void homeHubClient.pushSharedState(
                      networkMode,
                      sessionToken,
                      'aquarium',
                      next
                    );
                  }
                  return next;
                });
                bumpUsage('acuarios');
                pushActivity(
                  `${activeUser} alimentó a los peces`,
                  'Acuario',
                  'water',
                  WARM_THEME.colors.acuarios
                );
              }}
              onQuickExpense={() => handleSelectSection('finanzas')}
            />
          )}

          {activeSection === 'plantas' && (
            <PlantasModuleScreen
              layout={layout}
              plants={plants}
              prioritizedPlants={prioritizedPlants}
              settings={settings}
              logs={logs}
              catalog={catalog}
              trafficLightCounts={trafficLightCounts}
              waterPlant={(id) => {
                waterPlant(id);
                bumpUsage('plantas');
              }}
              postponeWatering={(id) => {
                postponeWatering(id);
                bumpUsage('plantas');
              }}
              updateSeason={updateSeason}
              addPlant={addPlant}
              deletePlant={deletePlant}
            />
          )}

          {activeSection === 'acuarios' && (
            <AcuariosView
              layout={layout}
              state={aquarium}
              onUpdateState={(patch) => {
                setAquarium((prev) => {
                  const next = { ...prev, ...patch };
                  if (sessionToken) {
                    void homeHubClient.pushSharedState(
                      networkMode,
                      sessionToken,
                      'aquarium',
                      next
                    );
                  }
                  return next;
                });
              }}
              onRecordInteraction={() => bumpUsage('acuarios')}
            />
          )}

          {activeSection === 'servidores' && (
            <ServidoresView
              layout={layout}
              networkMode={networkMode}
              ecoNightMode={ecoNightMode}
              proxmoxAwake={proxmoxAwake}
              services={services}
              onToggleEcoMode={(v) => {
                setEcoNightMode(v);
                bumpUsage('servidores');
              }}
              onToggleProxmoxPower={() => {
                setProxmoxAwake((prev) => !prev);
                bumpUsage('servidores');
                pushActivity(
                  `${activeUser} conmutó Power Bridge hacia Proxmox VE`,
                  'Servidores',
                  'server',
                  WARM_THEME.colors.servidores
                );
              }}
              onAddService={(svc) => {
                setServices((prev) => [...prev, svc]);
                bumpUsage('servidores');
              }}
            />
          )}

          {activeSection === 'domotica' && (
            <DomoticaView
              layout={layout}
              devices={smartDevices}
              onToggleDevice={async (dev) => {
                const targetOn = !dev.isOn;
                const res = await homeHubClient.sendDomoticaCommand(
                  networkMode,
                  sessionToken,
                  dev.id,
                  targetOn
                );
                if (res.device) {
                  setSmartDevices((prev) =>
                    prev.map((d) => (d.id === dev.id ? res.device! : d))
                  );
                } else {
                  setSmartDevices((prev) =>
                    prev.map((d) =>
                      d.id === dev.id ? { ...d, isOn: targetOn } : d
                    )
                  );
                }
                bumpUsage('domotica');
                return res.message;
              }}
              onAddDevice={async (payload) => {
                const res = await homeHubClient.saveDomoticaDevice(
                  networkMode,
                  sessionToken,
                  payload
                );
                if (res.success && res.device) {
                  setSmartDevices((prev) => [...prev, res.device!]);
                  bumpUsage('domotica');
                  pushActivity(
                    `${activeUser} agregó ${payload.name} en Domótica`,
                    'Domótica',
                    'bulb',
                    WARM_THEME.colors.domotica
                  );
                }
                return { success: res.success, error: res.error };
              }}
              onDeleteDevice={async (id) => {
                await homeHubClient.deleteDomoticaDevice(
                  networkMode,
                  sessionToken,
                  id
                );
                setSmartDevices((prev) => prev.filter((d) => d.id !== id));
              }}
              onDiscoverLan={() =>
                homeHubClient.discoverDomoticaLan(networkMode, sessionToken)
              }
            />
          )}

          {activeSection === 'finanzas' && (
            <FinanzasView
              layout={layout}
              monthlyBudget={userMonthlyBudget}
              onUpdateMonthlyBudget={(val) => {
                setBudgetByUser((prev) => ({ ...prev, [activeUser]: val }));
                if (sessionToken) {
                  void homeHubClient.pushPrivateState(
                    networkMode,
                    sessionToken,
                    'finanzas_budget',
                    val
                  );
                }
              }}
              expenses={userExpenses}
              activeUser={activeUser}
              onAddExpense={(exp) => {
                setExpensesByUser((prev) => {
                  const nextList: HouseholdExpense[] = [
                    {
                      ...exp,
                      id: `exp-${Date.now()}`,
                      dateLabel: 'Hoy',
                    },
                    ...(prev[activeUser] || []),
                  ];
                  if (sessionToken) {
                    void homeHubClient.pushPrivateState(
                      networkMode,
                      sessionToken,
                      'finanzas_expenses',
                      nextList
                    );
                  }
                  return { ...prev, [activeUser]: nextList };
                });
                bumpUsage('finanzas');
              }}
            />
          )}

          {activeSection === 'recetas' && <RecetasView layout={layout} />}

          {activeSection === 'mantenimiento' && (
            <MantenimientoView
              layout={layout}
              tasks={maintenanceTasks}
              onToggleTask={(id) => {
                setMaintenanceTasks((prev) => {
                  const next = prev.map((t) => {
                    if (t.id !== id) return t;
                    const nowDone = !t.completed;
                    return {
                      ...t,
                      completed: nowDone,
                      assignedTo: nowDone
                        ? t.assignedTo === 'Mayetezi'
                          ? 'Sebastián'
                          : 'Mayetezi'
                        : t.assignedTo,
                      dueLabel: nowDone ? 'Completada' : 'Pendiente',
                    };
                  });
                  if (sessionToken) {
                    void homeHubClient.pushSharedState(
                      networkMode,
                      sessionToken,
                      'maintenance',
                      next
                    );
                  }
                  return next;
                });
                bumpUsage('mantenimiento');
              }}
              onAddTask={(task) => {
                setMaintenanceTasks((prev) => {
                  const next: HomeMaintenanceTask[] = [
                    {
                      ...task,
                      id: `mt-${Date.now()}`,
                      completed: false,
                    },
                    ...prev,
                  ];
                  if (sessionToken) {
                    void homeHubClient.pushSharedState(
                      networkMode,
                      sessionToken,
                      'maintenance',
                      next
                    );
                  }
                  return next;
                });
                bumpUsage('mantenimiento');
                pushActivity(
                  `Nueva tarea: ${task.title} (${task.assignedTo})`,
                  'Tareas Hogar',
                  'checkbox',
                  WARM_THEME.colors.mantenimiento
                );
              }}
            />
          )}

          {activeSection === 'camaras' && (
            <CamarasEagleView
              layout={layout}
              networkMode={networkMode}
              onRecordInteraction={() => bumpUsage('camaras')}
            />
          )}
        </AdaptiveNavigationShell>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.background,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingLabel: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
});
