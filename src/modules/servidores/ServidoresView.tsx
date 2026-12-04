import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Linking,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';
import {
  PROXMOX_WORKLOADS,
  ServerServiceEndpoint,
} from './servers-catalog';
import {
  powerBridgeClient,
  PowerBridgeStatus,
} from './power-bridge.client';

type ServerSubTab = 'resumen' | 'proxmox' | 'servicios';

interface ServidoresViewProps {
  layout: ResponsiveLayoutProfile;
  networkMode: 'LAN' | 'Tailscale';
  ecoNightMode: boolean;
  proxmoxAwake: boolean;
  services: ServerServiceEndpoint[];
  onToggleEcoMode: (val: boolean) => void;
  onToggleProxmoxPower: () => void;
  onAddService: (svc: ServerServiceEndpoint) => void;
}

export const ServidoresView: React.FC<ServidoresViewProps> = ({
  layout,
  networkMode,
  ecoNightMode,
  proxmoxAwake,
  services,
  onToggleEcoMode,
  onToggleProxmoxPower,
  onAddService,
}) => {
  const [subTab, setSubTab] = useState<ServerSubTab>('resumen');
  const [bridgeStatus, setBridgeStatus] = useState<PowerBridgeStatus | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Power Bridge Auth State
  const [showAuth, setShowAuth] = useState(false);
  const [authUser, setAuthUser] = useState('BaXoMs');
  const [authPass, setAuthPass] = useState('');
  const [sessionLabel, setSessionLabel] = useState<string | null>(null);

  // Add Custom Service Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newPort, setNewPort] = useState(':8080');

  const syncBridge = async () => {
    const status = await powerBridgeClient.fetchStatus(networkMode);
    setBridgeStatus(status);
  };

  useEffect(() => {
    syncBridge();
  }, [networkMode]);

  const handleBridgeLogin = async () => {
    const res = await powerBridgeClient.login(networkMode, authUser, authPass);
    setFeedbackMsg(res.message);
    if (res.success) {
      setSessionLabel(`${res.username} (${res.role})`);
      setAuthPass('');
      setShowAuth(false);
    }
  };

  const handleVmAction = async (
    vmid: number,
    type: 'LXC' | 'QEMU',
    action: 'start' | 'stop'
  ) => {
    setFeedbackMsg(`Enviando ${action.toUpperCase()} a ${type} ${vmid}...`);
    const res = await powerBridgeClient.controlVm(networkMode, vmid, type, action);
    setFeedbackMsg(res.message);
  };

  const openEndpoint = (svc: ServerServiceEndpoint) => {
    const target =
      networkMode === 'Tailscale' && svc.tailscaleUrl
        ? svc.tailscaleUrl
        : svc.lanUrl;
    Linking.openURL(target).catch(() => {});
  };

  const handleCreateService = () => {
    if (!newName.trim() || !newUrl.trim()) return;
    onAddService({
      id: `custom-${Date.now()}`,
      name: newName.trim(),
      node: 'NodeR (Raspberry Pi 4)',
      category: 'Contenedores',
      lanUrl: newUrl.trim(),
      tailscaleUrl: newUrl.trim(),
      portLabel: newPort.trim() || ':80',
      status: 'online',
      description: 'Integración personalizada agregada desde Home-App.',
    });
    setNewName('');
    setNewUrl('');
    setShowAddForm(false);
  };

  const pillWidth = layout.bentoColumns >= 3 ? '31.8%' : '48.2%';
  const proxmoxLive = bridgeStatus?.proxmoxReachable ?? proxmoxAwake;
  const vitals = bridgeStatus?.hostVitals;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Sub-Tabs mirroring Home-Page-Server */}
      <View style={styles.topControlsRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subTabsRow}
        >
          {(
            [
              { id: 'resumen', label: 'Resumen & NodeR', icon: 'pulse' },
              { id: 'proxmox', label: 'Proxmox VE (7 VMs)', icon: 'layers' },
              { id: 'servicios', label: 'Servicios & Red', icon: 'globe' },
            ] as const
          ).map((t) => {
            const active = subTab === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                onPress={() => setSubTab(t.id)}
                style={[styles.subTabChip, active && styles.subTabChipActive]}
              >
                <Ionicons
                  name={t.icon as any}
                  size={14}
                  color={active ? '#FFFFFF' : WARM_THEME.colors.servidores}
                />
                <Text
                  style={[
                    styles.subTabText,
                    active && styles.subTabTextActive,
                  ]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.rightActions}>
          <TouchableOpacity onPress={syncBridge} style={styles.iconActionBtn}>
            <Ionicons
              name="refresh"
              size={16}
              color={WARM_THEME.colors.textPrimary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowAuth((v) => !v)}
            style={[
              styles.authPillBtn,
              sessionLabel && styles.authPillBtnActive,
            ]}
          >
            <Ionicons
              name="key"
              size={13}
              color={sessionLabel ? '#FFFFFF' : WARM_THEME.colors.textPrimary}
            />
            <Text
              style={[
                styles.authPillText,
                sessionLabel && { color: '#FFFFFF' },
              ]}
            >
              {sessionLabel ? sessionLabel : 'Login BaXoMs'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <View style={styles.feedbackBanner}>
          <Text style={styles.feedbackText}>{feedbackMsg}</Text>
          <TouchableOpacity onPress={() => setFeedbackMsg(null)}>
            <Ionicons name="close" size={16} color={WARM_THEME.colors.servidores} />
          </TouchableOpacity>
        </View>
      )}

      {/* Power Bridge Auth Panel */}
      {showAuth && (
        <View style={styles.card}>
          <Text style={styles.nodeTitle}>
            Autenticación Power Bridge (:3006 en {networkMode})
          </Text>
          <Text style={styles.ipLabel}>
            Necesaria para encender/apagar VMs de Proxmox y gestionar usuarios.
          </Text>
          <View style={styles.formInline}>
            <TextInput
              value={authUser}
              onChangeText={setAuthUser}
              placeholder="Usuario (BaXoMs)"
              placeholderTextColor={WARM_THEME.colors.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
            <TextInput
              value={authPass}
              onChangeText={setAuthPass}
              secureTextEntry
              placeholder="Contraseña"
              placeholderTextColor={WARM_THEME.colors.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
          </View>
          <TouchableOpacity onPress={handleBridgeLogin} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Iniciar Sesión en NodeR</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* TAB 1: RESUMEN & NODER */}
      {subTab === 'resumen' && (
        <View
          style={[
            styles.nodesRow,
            layout.supportsMasterDetail && styles.nodesRowSplit,
          ]}
        >
          {/* Raspberry Pi 4 (NodeR) Live Telemetry */}
          <View style={styles.card}>
            <View style={styles.nodeHeader}>
              <View style={styles.nodeTitleRow}>
                <View style={styles.greenDot} />
                <Text style={styles.nodeTitle}>Raspberry Pi 4 (NodeR)</Text>
              </View>
              <Text style={styles.ipLabel}>
                {bridgeStatus?.online ? 'Power Bridge :3006 en línea' : 'Sin conexión'}
              </Text>
            </View>

            <View style={styles.metricsStrip}>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>CPU ARM</Text>
                <Text style={styles.metricVal}>
                  {vitals ? `${vitals.cpuPercent}%` : '--'}
                </Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>RAM</Text>
                <Text style={styles.metricVal}>
                  {vitals ? `${vitals.ramUsedGb} / ${vitals.ramTotalGb} GB` : '--'}
                </Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>SSD</Text>
                <Text style={styles.metricVal}>
                  {vitals ? `${vitals.diskPercent}% (${vitals.diskAvailGb}G libres)` : '--'}
                </Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Temp SoC</Text>
                <Text style={styles.metricVal}>
                  {vitals ? `${vitals.tempC}°C` : '--'}
                </Text>
              </View>
            </View>

            <View style={styles.ecoRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ecoTitle}>
                  Modo Eco Nocturno ({bridgeStatus?.ecoSchedule || '23:00 a 11:00'})
                </Text>
                <Text style={styles.ecoSub}>
                  Estado: {bridgeStatus?.ecoMode || 'day'}, pausados: {bridgeStatus?.pausedCount ?? 0}. Siempre activos: DNS, NPM y Cámaras.
                </Text>
              </View>
              <Switch
                value={ecoNightMode}
                onValueChange={onToggleEcoMode}
                trackColor={{
                  false: '#D6D3D1',
                  true: WARM_THEME.colors.servidores,
                }}
              />
            </View>
          </View>

          {/* Network Perimeter Status */}
          <View style={styles.card}>
            <View style={styles.nodeHeader}>
              <View>
                <Text style={styles.nodeTitle}>Perímetro de red</Text>
                <Text style={styles.ipLabel}>
                  Archer C50 (192.168.0.1) y malla Tailscale
                </Text>
              </View>
              <View style={styles.speedPill}>
                <Text style={styles.speedPillText}>{networkMode}</Text>
              </View>
            </View>

            <View style={styles.metricsStrip}>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>NodeR Tailscale</Text>
                <Text style={styles.metricVal}>100.120.34.14</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Power Bridge</Text>
                <Text style={styles.metricVal}>
                  {bridgeStatus?.online ? 'Activo' : 'Sin respuesta'}
                </Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Proxmox VE</Text>
                <Text style={styles.metricVal}>
                  {proxmoxLive ? 'En línea' : 'En espera'}
                </Text>
              </View>
            </View>

            <View style={styles.quickFooterRow}>
              <Text style={styles.ipLabel}>
                Servicios registrados: {services.length}
              </Text>
              <TouchableOpacity
                onPress={() => setSubTab('proxmox')}
                style={styles.linkBtn}
              >
                <Text style={styles.linkBtnText}>Ver las 7 VMs</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* TAB 2: PROXMOX VE (JJ) + 7 VMs/LXCs */}
      {subTab === 'proxmox' && (
        <View style={styles.card}>
          <View style={styles.nodeHeader}>
            <View>
              <Text style={styles.nodeTitle}>
                Proxmox VE (jj — i5-8400, 16GB, GTX 1650S)
              </Text>
              <Text style={styles.ipLabel}>
                {networkMode === 'Tailscale'
                  ? 'https://100.77.123.25:8006'
                  : 'https://192.168.0.104:8006'}
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={onToggleProxmoxPower}
              style={[
                styles.powerBridgeBtn,
                proxmoxLive && styles.powerBridgeBtnActive,
              ]}
            >
              <Ionicons name="power" size={14} color="#FFFFFF" />
              <Text style={styles.powerBridgeText}>
                {proxmoxLive ? 'Proxmox Online' : 'Power Bridge'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.vmListBox}>
            {PROXMOX_WORKLOADS.map((vm) => (
              <View key={vm.vmid} style={styles.vmDetailCard}>
                <View style={styles.vmRow}>
                  <View
                    style={[
                      vm.status === 'online' || proxmoxLive
                        ? styles.greenDot
                        : vm.status === 'standby'
                        ? styles.amberDot
                        : styles.mutedDot,
                    ]}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.vmName}>
                      {vm.type} {vm.vmid} — {vm.name}
                    </Text>
                    <Text style={styles.vmRole}>{vm.role}</Text>
                    <Text style={styles.vmMeta}>
                      {vm.os} ({networkMode === 'Tailscale'
                        ? vm.tailscaleEndpoint
                        : vm.lanEndpoint})
                    </Text>
                  </View>
                </View>

                <View style={styles.vmActionsRow}>
                  <TouchableOpacity
                    onPress={() => handleVmAction(vm.vmid, vm.type, 'start')}
                    style={styles.vmActionStart}
                  >
                    <Ionicons name="play" size={12} color="#2D6A4F" />
                    <Text style={styles.vmActionStartText}>Iniciar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleVmAction(vm.vmid, vm.type, 'stop')}
                    style={styles.vmActionStop}
                  >
                    <Ionicons name="stop" size={12} color="#C2410C" />
                    <Text style={styles.vmActionStopText}>Detener</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      Linking.openURL(
                        `https://100.77.123.25:8006/?console=${
                          vm.type === 'LXC' ? 'lxc' : 'kvm'
                        }&novnc=1&vmid=${vm.vmid}&node=jj`
                      ).catch(() => {})
                    }
                    style={styles.vmActionConsole}
                  >
                    <Ionicons
                      name="terminal-outline"
                      size={12}
                      color={WARM_THEME.colors.textPrimary}
                    />
                    <Text style={styles.vmActionConsoleText}>noVNC</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* TAB 3: SERVICIOS & SEGURIDAD (DUAL LAN/TAILSCALE) */}
      {subTab === 'servicios' && (
        <>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>
                Directorio de Accesos ({networkMode})
              </Text>
              <Text style={styles.sectionSub}>
                Tocá cualquier tarjeta para abrir la interfaz web directa
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setShowAddForm((prev) => !prev)}
              style={styles.addBtn}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Nueva Integración</Text>
            </TouchableOpacity>
          </View>

          {showAddForm && (
            <View style={styles.card}>
              <Text style={styles.nodeTitle}>
                Agregar Nuevo Servicio / Contenedor
              </Text>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Nombre (ej. Mosquitto UI, Grafana, Home Assistant)"
                placeholderTextColor={WARM_THEME.colors.textMuted}
                style={styles.input}
              />
              <View style={styles.formInline}>
                <TextInput
                  value={newUrl}
                  onChangeText={setNewUrl}
                  placeholder="URL (ej. http://100.120.34.14:8123)"
                  placeholderTextColor={WARM_THEME.colors.textMuted}
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  value={newPort}
                  onChangeText={setNewPort}
                  placeholder=":8123"
                  placeholderTextColor={WARM_THEME.colors.textMuted}
                  style={[styles.input, { width: 90 }]}
                />
              </View>
              <TouchableOpacity onPress={handleCreateService} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Guardar Servicio</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.servicesGrid}>
            {services.map((svc) => (
              <TouchableOpacity
                key={svc.id}
                activeOpacity={0.8}
                onPress={() => openEndpoint(svc)}
                style={[styles.serviceCard, { width: pillWidth as any }]}
              >
                <View style={styles.serviceTop}>
                  <View style={styles.greenDot} />
                  <Text style={styles.servicePort}>{svc.portLabel}</Text>
                </View>
                <Text style={styles.serviceName}>{svc.name}</Text>
                <Text style={styles.serviceNode}>{svc.node}</Text>
                <Text style={styles.serviceDesc} numberOfLines={2}>
                  {svc.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingTop: 12, paddingBottom: 36, gap: 14 },
  topControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  subTabsRow: { gap: 8 },
  subTabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: WARM_THEME.radii.pill,
  },
  subTabChipActive: {
    backgroundColor: WARM_THEME.colors.servidores,
    borderColor: WARM_THEME.colors.servidores,
  },
  subTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.servidores,
  },
  subTabTextActive: { color: '#FFFFFF' },
  rightActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 14,
  },
  authPillBtnActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  authPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: WARM_THEME.colors.servidoresSoft,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  feedbackText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
    flex: 1,
  },
  nodesRow: { gap: 14 },
  nodesRowSplit: { flexDirection: 'row', alignItems: 'stretch' },
  card: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 12,
  },
  nodeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  nodeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nodeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  ipLabel: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  greenDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#2D6A4F',
  },
  amberDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: WARM_THEME.colors.servidores,
  },
  mutedDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#A8A29E',
  },
  metricsStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metricBox: {
    flex: 1,
    minWidth: 72,
    backgroundColor: WARM_THEME.colors.background,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    color: WARM_THEME.colors.textSecondary,
    fontWeight: '700',
  },
  metricVal: {
    fontSize: 12,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
    marginTop: 2,
    textAlign: 'center',
  },
  ecoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    padding: 12,
    borderRadius: 14,
    gap: 10,
  },
  ecoTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  ecoSub: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  speedPill: {
    backgroundColor: WARM_THEME.colors.servidoresSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  speedPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: WARM_THEME.colors.servidores,
  },
  trafficBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 110,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: WARM_THEME.colors.border,
  },
  trafficCol: { flex: 1, alignItems: 'center' },
  trafficPair: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 82,
    gap: 4,
  },
  downBar: {
    width: 12,
    backgroundColor: WARM_THEME.colors.servidores,
    borderRadius: 5,
  },
  upBar: {
    width: 12,
    backgroundColor: WARM_THEME.colors.plantas,
    borderRadius: 5,
  },
  trafficLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
    marginTop: 5,
  },
  quickFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkBtn: { paddingVertical: 4 },
  linkBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: WARM_THEME.colors.primary,
  },
  powerBridgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: WARM_THEME.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
  },
  powerBridgeBtnActive: { backgroundColor: '#2D6A4F' },
  powerBridgeText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  vmListBox: { gap: 10 },
  vmDetailCard: {
    backgroundColor: WARM_THEME.colors.background,
    borderRadius: 14,
    padding: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  vmRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  vmName: {
    fontSize: 13,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  vmRole: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 1,
  },
  vmMeta: {
    fontSize: 10,
    color: WARM_THEME.colors.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  vmActionsRow: { flexDirection: 'row', gap: 8, marginTop: 2 },
  vmActionStart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  vmActionStartText: { fontSize: 11, fontWeight: '800', color: '#2D6A4F' },
  vmActionStop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  vmActionStopText: { fontSize: 11, fontWeight: '800', color: '#C2410C' },
  vmActionConsole: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  vmActionConsoleText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  sectionSub: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: WARM_THEME.colors.servidores,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: WARM_THEME.radii.pill,
  },
  addBtnText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  formInline: { flexDirection: 'row', gap: 8 },
  input: {
    backgroundColor: WARM_THEME.colors.background,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 12,
    color: WARM_THEME.colors.textPrimary,
  },
  saveBtn: {
    backgroundColor: WARM_THEME.colors.primary,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  serviceCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  serviceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  servicePort: {
    fontSize: 10,
    fontWeight: '700',
    color: WARM_THEME.colors.servidores,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  serviceNode: {
    fontSize: 10,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
    marginTop: 1,
    marginBottom: 4,
  },
  serviceDesc: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    lineHeight: 15,
  },
});
