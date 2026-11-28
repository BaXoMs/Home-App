import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { WARM_THEME } from './src/shared/theme/warm-theme';
import {
  loadPersistedState,
  savePersistedState,
} from './src/shared/storage/local-store';
import {
  AppSectionId,
  ResponsiveLayoutService,
} from './src/shared/layout/responsive-layout.service';
import { AdaptiveNavigationShell } from './src/shared/components/AdaptiveNavigationShell';

import { HomeHubAggregatorService } from './src/modules/inicio/domain/home-hub-aggregator.service';
import {
  HomeActivityItem,
  InicioBentoView,
} from './src/modules/inicio/InicioBentoView';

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

import {
  DomoticaView,
  SmartDeviceItem,
} from './src/modules/domotica/DomoticaView';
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

export default function App() {
  const { width, height } = useWindowDimensions();
  const layout = useMemo(
    () => layoutService.resolveLayout(width || 390, height || 844),
    [width, height]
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
    switchActiveUser,
    updateSeason,
    addPlant,
    deletePlant,
  } = useGarden();

  const [activeSection, setActiveSection] = useState<AppSectionId>('inicio');
  const [networkMode, setNetworkMode] = useState<'LAN' | 'Tailscale'>(() =>
    loadPersistedState<'LAN' | 'Tailscale'>('@homeapp_net_mode', 'LAN')
  );

  // Cross-Section Usage Counters (Powers Inicio Analytics)
  const [usageCounts, setUsageCounts] = useState<
    Record<Exclude<AppSectionId, 'inicio'>, number>
  >(() =>
    loadPersistedState('@homeapp_usage_counts', {
      plantas: 18,
      acuarios: 24,
      servidores: 11,
      domotica: 21,
      finanzas: 13,
      recetas: 6,
      mantenimiento: 9,
      camaras: 16,
    })
  );

  useEffect(() => {
    savePersistedState('@homeapp_net_mode', networkMode);
  }, [networkMode]);

  useEffect(() => {
    savePersistedState('@homeapp_usage_counts', usageCounts);
  }, [usageCounts]);

  const bumpUsage = (sec: Exclude<AppSectionId, 'inicio'>) => {
    setUsageCounts((prev) => ({ ...prev, [sec]: prev[sec] + 1 }));
  };

  // Unified Recent Activity Feed
  const [recentActivity, setRecentActivity] = useState<HomeActivityItem[]>([
    {
      id: 'act-1',
      timeLabel: 'Hace 12 min',
      title: 'Sofi regó Costilla de Adán en Sala',
      sectionLabel: 'Plantas',
      icon: 'leaf',
      accentColor: WARM_THEME.colors.plantas,
    },
    {
      id: 'act-2',
      timeLabel: 'Hace 1 h',
      title: 'ESP32 activó fotoperiodo Lámpara Principal (25.4°C)',
      sectionLabel: 'Acuario',
      icon: 'water',
      accentColor: WARM_THEME.colors.acuarios,
    },
    {
      id: 'act-3',
      timeLabel: 'Hace 2 h',
      title: 'Eagle Detector identificó mascota en Patio DVR Ch3',
      sectionLabel: 'Cámaras Eagle',
      icon: 'videocam',
      accentColor: WARM_THEME.colors.camaras,
    },
    {
      id: 'act-4',
      timeLabel: 'Hoy 08:30',
      title: 'NodeR despertó contenedores del Modo Eco Nocturno',
      sectionLabel: 'Servidores',
      icon: 'server',
      accentColor: WARM_THEME.colors.servidores,
    },
  ]);

  const pushActivity = (
    title: string,
    sectionLabel: string,
    icon: string,
    accentColor: string
  ) => {
    setRecentActivity((prev) => [
      {
        id: `act-${Date.now()}`,
        timeLabel: 'Justo ahora',
        title,
        sectionLabel,
        icon,
        accentColor,
      },
      ...prev.slice(0, 7),
    ]);
  };

  // Aquarium State (Persisted)
  const [aquarium, setAquarium] = useState<AquariumState>(() =>
    loadPersistedState('@homeapp_aquarium_v1', {
      currentTempC: 25.4,
      minIdealC: 24.5,
      maxIdealC: 26.5,
      targetHeaterC: 25.5,
      lampOn: true,
      lampAutoSchedule: true,
      heaterMainOn: false,
      heaterAuxOn: false,
      heaterAutoMode: true,
      telegramAlertsEnabled: true,
      lastFedLabel: 'Hoy 09:15',
    })
  );

  useEffect(() => {
    savePersistedState('@homeapp_aquarium_v1', aquarium);
  }, [aquarium]);

  // Servers State (Persisted)
  const [ecoNightMode, setEcoNightMode] = useState(() =>
    loadPersistedState('@homeapp_eco_mode', true)
  );
  const [proxmoxAwake, setProxmoxAwake] = useState(false);
  const [services, setServices] = useState<ServerServiceEndpoint[]>(() =>
    loadPersistedState('@homeapp_services_v1', INITIAL_SERVER_SERVICES)
  );

  useEffect(() => {
    savePersistedState('@homeapp_eco_mode', ecoNightMode);
  }, [ecoNightMode]);

  useEffect(() => {
    savePersistedState('@homeapp_services_v1', services);
  }, [services]);

  // Domótica State
  const [activeScene, setActiveScene] = useState('Tarde Cálida');
  const [smartDevices, setSmartDevices] = useState<SmartDeviceItem[]>([
    {
      id: 'dev-1',
      name: 'Lámpara Cálida Living',
      room: 'Sala',
      type: 'light',
      isOn: true,
      detail: 'Brillo 80%',
    },
    {
      id: 'dev-2',
      name: 'Barra LED Mesada',
      room: 'Cocina',
      type: 'light',
      isOn: true,
      detail: 'Blanco cálido',
    },
    {
      id: 'dev-3',
      name: 'Velador Principal',
      room: 'Recámara',
      type: 'light',
      isOn: false,
      detail: 'Apagado',
    },
    {
      id: 'dev-4',
      name: 'Luz Escritorio Arquitecto',
      room: 'Estudio',
      type: 'light',
      isOn: true,
      detail: 'Encendida',
    },
    {
      id: 'dev-5',
      name: 'Guirnalda Exterior',
      room: 'Patio',
      type: 'light',
      isOn: true,
      detail: 'Automático 19:30',
    },
    {
      id: 'dev-6',
      name: 'Purificador de Aire',
      room: 'Sala',
      type: 'climate',
      isOn: false,
      detail: 'Modo Silencioso',
    },
  ]);

  // Finanzas State (Persisted)
  const monthlyBudget = 20000;
  const [expenses, setExpenses] = useState<HouseholdExpense[]>(() =>
    loadPersistedState('@homeapp_expenses_v1', [
      {
        id: 'exp-1',
        description: 'Despensa semanal y verduras',
        amount: 3450,
        category: 'Supermercado',
        paidBy: 'Sofi',
        dateLabel: 'Hace 2 días',
      },
      {
        id: 'exp-2',
        description: 'Fibra Óptica Totalplay + Electricidad',
        amount: 2150,
        category: 'Servicios',
        paidBy: 'Alex',
        dateLabel: 'Hace 4 días',
      },
      {
        id: 'exp-3',
        description: 'Sustrato perlita y acondicionador acuario',
        amount: 980,
        category: 'Plantas y Acuario',
        paidBy: 'Alex',
        dateLabel: 'Esta semana',
      },
      {
        id: 'exp-4',
        description: 'Insumos limpieza y filtros agua',
        amount: 7020,
        category: 'Hogar',
        paidBy: 'Sofi',
        dateLabel: 'Quincena 1',
      },
    ])
  );

  useEffect(() => {
    savePersistedState('@homeapp_expenses_v1', expenses);
  }, [expenses]);

  // Maintenance & Chores State (Persisted)
  const [maintenanceTasks, setMaintenanceTasks] = useState<
    HomeMaintenanceTask[]
  >(() =>
    loadPersistedState('@homeapp_maintenance_v1', [
      {
        id: 'mt-1',
        title: 'Enjuagar esponja filtro acuario (con agua del tanque)',
        frequencyLabel: 'Cada 15 días',
        dueLabel: 'Toca en 2 días',
        assignedTo: 'Sofi',
        area: 'Acuario',
        completed: false,
      },
      {
        id: 'mt-2',
        title: 'Cambio parcial 25% agua acuario + sifonado',
        frequencyLabel: 'Semanal',
        dueLabel: 'Sábado',
        assignedTo: 'Alex',
        area: 'Acuario',
        completed: false,
      },
      {
        id: 'mt-3',
        title: 'Limpiar polvo en hojas de Monstera y Ficus',
        frequencyLabel: 'Quincenal',
        dueLabel: 'Completada',
        assignedTo: 'Sofi',
        area: 'Jardín',
        completed: true,
      },
      {
        id: 'mt-4',
        title: 'Lavar pre-filtros de aire acondicionado',
        frequencyLabel: 'Mensual',
        dueLabel: 'Próxima semana',
        assignedTo: 'Alex',
        area: 'Clima y Agua',
        completed: true,
      },
    ])
  );

  useEffect(() => {
    savePersistedState('@homeapp_maintenance_v1', maintenanceTasks);
  }, [maintenanceTasks]);

  // Derived Home Hub Bento Snapshot
  const bentoCards = useMemo(() => {
    const activeLightsCount = smartDevices.filter((d) => d.isOn).length;
    const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
    const budgetPct = Math.min(
      100,
      Math.round((totalSpent / monthlyBudget) * 100)
    );
    const pendingMaint = maintenanceTasks.filter((t) => !t.completed);
    const nextMaint = pendingMaint[0] || maintenanceTasks[0];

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
        activeScene,
      },
      finanzas: {
        budgetUsedPercent: budgetPct,
        availableAmount: Math.max(0, monthlyBudget - totalSpent),
        nextDueLabel: 'Internet · Día 5',
      },
      recetas: {
        featuredRecipe: 'Panqué de Plátano',
        pausedForUpdates: true,
      },
      mantenimiento: {
        nextTaskTitle: nextMaint.title.split(' ').slice(0, 3).join(' '),
        assignedTo: nextMaint.assignedTo,
        pendingCount: pendingMaint.length,
      },
      camaras: {
        onlineCameras: 7,
        totalCameras: 7,
        lastEventLabel: 'Sin alertas',
      },
    });
  }, [
    trafficLightCounts,
    aquarium,
    proxmoxAwake,
    services.length,
    smartDevices,
    activeScene,
    expenses,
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

  const weeklyBars = [
    { day: 'Lun', primary: 26, secondary: 18, tertiary: 12 },
    { day: 'Mar', primary: 38, secondary: 24, tertiary: 16 },
    { day: 'Mié', primary: 32, secondary: 16, tertiary: 10 },
    { day: 'Jue', primary: 20, secondary: 22, tertiary: 11 },
    { day: 'Vie', primary: 30, secondary: 24, tertiary: 14 },
    { day: 'Sáb', primary: 28, secondary: 26, tertiary: 28 },
    { day: 'Dom', primary: 18, secondary: 20, tertiary: 12 },
  ];

  const handleSelectSection = (sec: AppSectionId) => {
    setActiveSection(sec);
    if (sec !== 'inicio') {
      bumpUsage(sec);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loadingScreen}>
          <StatusBar style="dark" />
          <ActivityIndicator size="large" color={WARM_THEME.colors.primary} />
          <Text style={styles.loadingLabel}>
            Sincronizando Nuestro Hogar · NodeR...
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
          activeUser={settings.activeUser}
          onSwitchUser={switchActiveUser}
          networkMode={networkMode}
          onToggleNetworkMode={() =>
            setNetworkMode((m) => (m === 'LAN' ? 'Tailscale' : 'LAN'))
          }
        >
          {activeSection === 'inicio' && (
            <InicioBentoView
              layout={layout}
              bentoCards={bentoCards}
              usageAnalytics={usageAnalytics}
              weeklyBars={weeklyBars}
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
                    `${settings.activeUser} regó ${urgent.nickname}`,
                    'Plantas',
                    'leaf',
                    WARM_THEME.colors.plantas
                  );
                } else {
                  handleSelectSection('plantas');
                }
              }}
              onQuickCinemaScene={() => {
                setActiveScene('Modo Cine');
                setSmartDevices((prev) =>
                  prev.map((d) =>
                    d.room === 'Sala'
                      ? { ...d, isOn: true, detail: 'Atenuada 20%' }
                      : d.type === 'light'
                      ? { ...d, isOn: false }
                      : d
                  )
                );
                bumpUsage('domotica');
                pushActivity(
                  `${settings.activeUser} activó escena Modo Cine`,
                  'Domótica',
                  'bulb',
                  WARM_THEME.colors.domotica
                );
              }}
              onQuickFeedFish={() => {
                setAquarium((prev) => ({
                  ...prev,
                  lastFedLabel: `Hoy por ${settings.activeUser}`,
                }));
                bumpUsage('acuarios');
                pushActivity(
                  `${settings.activeUser} alimentó a los peces`,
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
              onUpdateState={(patch) =>
                setAquarium((prev) => ({ ...prev, ...patch }))
              }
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
                  `${settings.activeUser} conmutó Power Bridge hacia Proxmox VE`,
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
              activeScene={activeScene}
              onToggleDevice={(id) => {
                setSmartDevices((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, isOn: !d.isOn } : d))
                );
                bumpUsage('domotica');
              }}
              onActivateScene={(sceneName) => {
                setActiveScene(sceneName);
                bumpUsage('domotica');
                pushActivity(
                  `Escena "${sceneName}" activada`,
                  'Domótica',
                  'bulb',
                  WARM_THEME.colors.domotica
                );
              }}
            />
          )}

          {activeSection === 'finanzas' && (
            <FinanzasView
              layout={layout}
              monthlyBudget={monthlyBudget}
              expenses={expenses}
              activeUser={settings.activeUser}
              onAddExpense={(exp) => {
                setExpenses((prev) => [
                  {
                    ...exp,
                    id: `exp-${Date.now()}`,
                    dateLabel: 'Hoy',
                  },
                  ...prev,
                ]);
                bumpUsage('finanzas');
                pushActivity(
                  `${exp.paidBy} registró $${exp.amount} en ${exp.category}`,
                  'Finanzas',
                  'wallet',
                  WARM_THEME.colors.finanzas
                );
              }}
            />
          )}

          {activeSection === 'recetas' && <RecetasView layout={layout} />}

          {activeSection === 'mantenimiento' && (
            <MantenimientoView
              layout={layout}
              tasks={maintenanceTasks}
              onToggleTask={(id) => {
                setMaintenanceTasks((prev) =>
                  prev.map((t) =>
                    t.id === id ? { ...t, completed: !t.completed } : t
                  )
                );
                bumpUsage('mantenimiento');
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
