import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
  Image,
  Linking,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';
import {
  canExecutePTZ,
  canListenAudio,
  EagleAlert,
  eagleApiClient,
  EagleCamera,
  FALLBACK_EAGLE_ALERTS,
  FALLBACK_EAGLE_CAMERAS,
  PTZCommandPayload,
  PTZDirection,
} from './domain/eagle-api.client';

type CamSubTab = 'paneles' | 'alertas' | 'zonas' | 'conexion';
type GridLayoutMode = '1x1' | '2x2' | '3x3';

interface CamarasEagleViewProps {
  layout: ResponsiveLayoutProfile;
  networkMode: 'LAN' | 'Tailscale';
  onRecordInteraction: () => void;
}

const HOLD_THRESHOLD_MS = 220;

export const CamarasEagleView: React.FC<CamarasEagleViewProps> = ({
  layout,
  networkMode,
  onRecordInteraction,
}) => {
  const [subTab, setSubTab] = useState<CamSubTab>('paneles');
  const [gridMode, setGridMode] = useState<GridLayoutMode>(
    layout.bentoColumns >= 3 ? '2x2' : '1x1'
  );
  const [fitMode, setFitMode] = useState<'contain' | 'cover'>('cover');
  const [digitalZoom, setDigitalZoom] = useState<1 | 1.5 | 2>(1);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [frameTick, setFrameTick] = useState<number>(Date.now());

  const [cameras, setCameras] = useState<EagleCamera[]>(FALLBACK_EAGLE_CAMERAS);
  const [alerts, setAlerts] = useState<EagleAlert[]>(FALLBACK_EAGLE_ALERTS);
  const [alertFilter, setAlertFilter] = useState<'todas' | 'persona' | 'mascota' | 'vehiculo'>('todas');
  const [liveConnected, setLiveConnected] = useState<boolean>(Boolean(eagleApiClient.getToken()));

  const [selectedCamId, setSelectedCamId] = useState<string>('cam_wonsdar_balcon');
  const [ptzStatus, setPtzStatus] = useState<string>('Toque corto: paso fino · Mantener: giro fluido 360°');

  // Critical Zone Editor State
  const [zoneName, setZoneName] = useState('Acceso Principal');
  const [zoneKind, setZoneKind] = useState<'line' | 'box'>('line');
  const [zoneLineY, setZoneLineY] = useState<number>(0.45);
  const [zoneFeedback, setZoneFeedback] = useState<string | null>(null);

  // JWT Auth State
  const [username, setUsername] = useState('baxoms');
  const [pin, setPin] = useState('');
  const [authFeedback, setAuthFeedback] = useState<string | null>(null);

  // PTZ Hold vs Short-Tap refs (ported from Eagle Monitor PTZPad)
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isContinuousRef = useRef<boolean>(false);

  const selectedCam =
    cameras.find((c) => c.id === selectedCamId) || cameras[0];

  const baseHost =
    networkMode === 'Tailscale' ? '100.120.34.14' : '192.168.0.200';

  const syncLiveFeed = async (tickVal?: number) => {
    const [camRes, alertRes] = await Promise.all([
      eagleApiClient.fetchCameras(networkMode, tickVal ?? Date.now()),
      eagleApiClient.fetchAlerts(networkMode),
    ]);
    setCameras(camRes.cameras);
    setAlerts(alertRes);
    setLiveConnected(camRes.live);
  };

  useEffect(() => {
    if (eagleApiClient.getToken()) {
      syncLiveFeed();
    }
  }, [networkMode]);

  useEffect(() => {
    if (!autoRefresh || !liveConnected) return;
    const id = setInterval(() => {
      const nextTick = Date.now();
      setFrameTick(nextTick);
      setCameras((prev) =>
        prev.map((c) => ({
          ...c,
          snapshotUrl: eagleApiClient.buildSnapshotUrl(networkMode, c.id, nextTick),
        }))
      );
    }, 1800);
    return () => clearInterval(id);
  }, [autoRefresh, liveConnected, networkMode]);

  const handleLoginAndSync = async () => {
    const res = await eagleApiClient.login(networkMode, username, pin);
    setAuthFeedback(res.message);
    if (res.success) {
      await syncLiveFeed();
      setPin('');
      setSubTab('paneles');
    }
  };

  const handleLogout = () => {
    eagleApiClient.clearToken();
    setLiveConnected(false);
    setCameras(FALLBACK_EAGLE_CAMERAS);
    setAuthFeedback('Sesión JWT desconectada.');
  };

  const triggerPtz = async (label: string, payload: PTZCommandPayload) => {
    setPtzStatus(`${selectedCam.name} → ${label}...`);
    onRecordInteraction();
    const res = await eagleApiClient.sendPtz(networkMode, selectedCam, payload);
    setPtzStatus(res.message);
  };

  const handlePtzPressIn = (dir: Exclude<PTZDirection, 'stop'>) => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    isContinuousRef.current = false;
    holdTimerRef.current = setTimeout(() => {
      isContinuousRef.current = true;
      triggerPtz(`Giro continuo ${dir}`, { action: 'move', direction: dir });
    }, HOLD_THRESHOLD_MS);
  };

  const handlePtzPressOut = (dir: Exclude<PTZDirection, 'stop'>) => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (isContinuousRef.current) {
      isContinuousRef.current = false;
      triggerPtz('Freno instantáneo', { action: 'stop', direction: 'stop' });
    } else {
      triggerPtz(`Paso fino ${dir}`, { action: 'step_move', direction: dir, step_duration: 0.28 });
    }
  };

  const handleSaveZone = async () => {
    const points =
      zoneKind === 'line'
        ? [[0.08, zoneLineY], [0.92, zoneLineY]]
        : [[0.15, 0.2], [0.85, 0.2], [0.85, 0.85], [0.15, 0.85]];
    const res = await eagleApiClient.saveCameraZone(networkMode, selectedCam.id, {
      kind: zoneKind,
      name: zoneName.trim() || 'Zona Crítica',
      points,
      updatedBy: username || 'BaXoMs',
    });
    setZoneFeedback(res.message);
  };

  const handleDeleteZone = async () => {
    const res = await eagleApiClient.deleteCameraZone(networkMode, selectedCam.id);
    setZoneFeedback(res.message);
  };

  const camCardWidth =
    gridMode === '1x1' ? '100%' : gridMode === '2x2' ? '48.8%' : '31.9%';
  const camViewportHeight =
    gridMode === '1x1'
      ? layout.supportsMasterDetail
        ? 360
        : 250
      : gridMode === '2x2'
      ? 185
      : 135;

  const displayedCameras = gridMode === '1x1' ? [selectedCam] : cameras;
  const filteredAlerts = alerts.filter(
    (a) => alertFilter === 'todas' || a.category === alertFilter
  );

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Sub-Tabs + Layout Switcher */}
      <View style={styles.headerControls}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subTabsRow}
        >
          {(
            [
              { id: 'paneles', label: 'Paneles & PTZ', icon: 'grid' },
              { id: 'alertas', label: `Alertas IA (${alerts.length})`, icon: 'notifications' },
              { id: 'zonas', label: 'Zonas Críticas', icon: 'scan' },
              { id: 'conexion', label: liveConnected ? 'JWT Activo' : 'Conectar PIN', icon: 'key' },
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
                  color={active ? '#FFFFFF' : WARM_THEME.colors.camaras}
                />
                <Text
                  style={[styles.subTabText, active && styles.subTabTextActive]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {subTab === 'paneles' && (
          <View style={styles.layoutSwitcher}>
            {(['1x1', '2x2', '3x3'] as const).map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setGridMode(m)}
                style={[
                  styles.layoutPill,
                  gridMode === m && styles.layoutPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.layoutPillText,
                    gridMode === m && styles.layoutPillTextActive,
                  ]}
                >
                  {m}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Live Daemon Status Strip */}
      <View style={styles.daemonBanner}>
        <Ionicons
          name={liveConnected ? 'shield-checkmark' : 'radio'}
          size={16}
          color="#2D6A4F"
        />
        <Text style={styles.daemonText}>
          Eagle Detector ({baseHost}:8000 · go2rtc :1984) ·{' '}
          {liveConnected
            ? `Streaming activo (${autoRefresh ? 'Auto 1.8s' : 'Manual'})`
            : 'Vista lista — ingresá tu PIN en "Conectar PIN" para ver video HD en vivo'}
        </Text>
        <TouchableOpacity
          onPress={() => syncLiveFeed(Date.now())}
          style={styles.refreshMiniBtn}
        >
          <Ionicons name="refresh" size={14} color="#2D6A4F" />
        </TouchableOpacity>
      </View>

      {/* TAB 1: ENHANCED CAMERA PANELS + FULL PTZ */}
      {subTab === 'paneles' && (
        <>
          {/* Quick Camera Strip when in 1x1 Cine Focus Mode */}
          {gridMode === '1x1' && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.camStripRow}
            >
              {cameras.map((cam) => {
                const active = cam.id === selectedCam.id;
                return (
                  <TouchableOpacity
                    key={cam.id}
                    onPress={() => setSelectedCamId(cam.id)}
                    style={[
                      styles.camStripPill,
                      active && styles.camStripPillActive,
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: cam.online ? '#2D6A4F' : '#C2410C' },
                      ]}
                    />
                    <Text
                      style={[
                        styles.camStripText,
                        active && styles.camStripTextActive,
                      ]}
                    >
                      {cam.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* Camera Panels Grid */}
          <View style={styles.camGrid}>
            {displayedCameras.map((cam) => {
              const isSelected = cam.id === selectedCam.id;
              return (
                <TouchableOpacity
                  key={cam.id}
                  activeOpacity={0.9}
                  onPress={() => {
                    setSelectedCamId(cam.id);
                    if (gridMode !== '1x1' && isSelected) {
                      setGridMode('1x1');
                    }
                  }}
                  style={[
                    styles.camCard,
                    { width: camCardWidth as any },
                    isSelected && styles.camCardSelected,
                  ]}
                >
                  <View
                    style={[
                      styles.camViewport,
                      { height: camViewportHeight },
                    ]}
                  >
                    {cam.snapshotUrl ? (
                      <Image
                        source={{ uri: cam.snapshotUrl }}
                        style={[
                          styles.snapshotImg,
                          gridMode === '1x1' &&
                            digitalZoom > 1 && {
                              transform: [{ scale: digitalZoom }],
                            },
                        ]}
                        resizeMode={fitMode}
                      />
                    ) : (
                      <View style={styles.offlineCanvas}>
                        <Ionicons name="videocam" size={34} color="#D6D3D1" />
                        <Text style={styles.offlineCanvasTitle}>{cam.name}</Text>
                        <Text style={styles.offlineCanvasSub}>{cam.location}</Text>
                      </View>
                    )}

                    {/* Top Left Live + Telemetry Badges */}
                    <View style={styles.overlayTopLeft}>
                      <View style={styles.liveBadge}>
                        <View style={styles.liveDot} />
                        <Text style={styles.liveText}>
                          {cam.online ? 'EN VIVO' : 'OFFLINE'}
                        </Text>
                      </View>
                      {cam.counts && cam.counts.total > 0 && (
                        <View style={styles.aiCountBadge}>
                          <Text style={styles.aiCountText}>
                            {cam.counts.persons > 0 ? `👤${cam.counts.persons} ` : ''}
                            {cam.counts.dogs + cam.counts.cats > 0
                              ? `🐾${cam.counts.dogs + cam.counts.cats} `
                              : ''}
                            {cam.counts.vehicles > 0 ? `🚗${cam.counts.vehicles}` : ''}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* Top Right Expand / Audio indicators */}
                    <View style={styles.overlayTopRight}>
                      {canListenAudio(cam) && (
                        <View style={styles.miniBadgeDark}>
                          <Ionicons name="volume-high" size={11} color="#FFFFFF" />
                        </View>
                      )}
                      {gridMode !== '1x1' && (
                        <TouchableOpacity
                          onPress={() => {
                            setSelectedCamId(cam.id);
                            setGridMode('1x1');
                          }}
                          style={styles.miniBadgeDark}
                        >
                          <Ionicons name="expand" size={12} color="#FFFFFF" />
                        </TouchableOpacity>
                      )}
                    </View>

                    <Text style={styles.camResOverlay}>{cam.resolution}</Text>
                  </View>

                  <View style={styles.camFooterRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.camName}>{cam.name}</Text>
                      <Text style={styles.camRule}>
                        {cam.criticalZone?.configured
                          ? `🎯 Zona: ${cam.criticalZone.name}`
                          : cam.ruleLabel}
                      </Text>
                    </View>
                    {canExecutePTZ(cam) && (
                      <View style={styles.ptzTag}>
                        <Text style={styles.ptzTagText}>360° PTZ</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Viewport Toolbar (Zoom / Fit / Auto-Refresh / go2rtc HD) */}
          <View style={styles.toolbarCard}>
            <View style={styles.toolbarGroup}>
              <Text style={styles.toolbarLabel}>Ajuste:</Text>
              {(['cover', 'contain'] as const).map((fm) => (
                <TouchableOpacity
                  key={fm}
                  onPress={() => setFitMode(fm)}
                  style={[
                    styles.miniChip,
                    fitMode === fm && styles.miniChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.miniChipText,
                      fitMode === fm && { color: '#FFFFFF' },
                    ]}
                  >
                    {fm === 'cover' ? 'Llenar' : 'Completo'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.toolbarGroup}>
              <Text style={styles.toolbarLabel}>Zoom:</Text>
              {([1, 1.5, 2] as const).map((z) => (
                <TouchableOpacity
                  key={z}
                  onPress={() => setDigitalZoom(z)}
                  style={[
                    styles.miniChip,
                    digitalZoom === z && styles.miniChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.miniChipText,
                      digitalZoom === z && { color: '#FFFFFF' },
                    ]}
                  >
                    {z}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.toolbarGroup}>
              <Text style={styles.toolbarLabel}>Auto-refresco</Text>
              <Switch
                value={autoRefresh}
                onValueChange={setAutoRefresh}
                trackColor={{ false: '#D6D3D1', true: '#2D6A4F' }}
              />
            </View>
          </View>

          {/* Bottom Split: Full PTZ Pad + go2rtc / Presets */}
          <View
            style={[
              styles.bottomSplit,
              layout.supportsMasterDetail && styles.bottomSplitRow,
            ]}
          >
            {/* Full Interactive PTZ Pad */}
            <View style={styles.ptzCard}>
              <View style={styles.ptzInfoCol}>
                <Text style={styles.cardTitle}>
                  Control PTZ 360° ({selectedCam.name})
                </Text>
                <Text style={styles.ptzStatusText}>{ptzStatus}</Text>

                <View style={styles.ptzBtnWrap}>
                  <TouchableOpacity
                    onPress={() => triggerPtz('Ir a Punto Home', { action: 'home' })}
                    style={styles.homePresetBtn}
                  >
                    <Ionicons name="home" size={13} color="#FFFFFF" />
                    <Text style={styles.homePresetText}>Ir a Home</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => triggerPtz('Fijar Punto Home', { action: 'set_home' })}
                    style={styles.secondaryBtn}
                  >
                    <Text style={styles.secondaryBtnText}>Fijar Home</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => triggerPtz('Patrullaje 360°', { action: 'patrol' })}
                    style={styles.secondaryBtn}
                  >
                    <Text style={styles.secondaryBtnText}>Patrullar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => triggerPtz('Zoom +', { action: 'zoom_in' })}
                    style={styles.secondaryBtn}
                  >
                    <Text style={styles.secondaryBtnText}>Zoom +</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => triggerPtz('Zoom -', { action: 'zoom_out' })}
                    style={styles.secondaryBtn}
                  >
                    <Text style={styles.secondaryBtnText}>Zoom -</Text>
                  </TouchableOpacity>
                </View>

                {selectedCam.presets.length > 0 && (
                  <View style={styles.presetsRow}>
                    {selectedCam.presets.map((pr) => (
                      <TouchableOpacity
                        key={pr}
                        onPress={() =>
                          triggerPtz(`Preset ${pr}`, {
                            action: 'preset',
                            presetName: pr,
                          })
                        }
                        style={styles.presetChip}
                      >
                        <Text style={styles.presetChipText}>📍 {pr}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.dpadCircle}>
                <Pressable
                  onPressIn={() => handlePtzPressIn('up')}
                  onPressOut={() => handlePtzPressOut('up')}
                  style={[styles.dpadBtn, styles.dpadUp]}
                >
                  <Ionicons name="chevron-up" size={20} color={WARM_THEME.colors.textPrimary} />
                </Pressable>
                <Pressable
                  onPressIn={() => handlePtzPressIn('left')}
                  onPressOut={() => handlePtzPressOut('left')}
                  style={[styles.dpadBtn, styles.dpadLeft]}
                >
                  <Ionicons name="chevron-back" size={20} color={WARM_THEME.colors.textPrimary} />
                </Pressable>
                <TouchableOpacity
                  onPress={() => triggerPtz('Detener motor', { action: 'stop', direction: 'stop' })}
                  style={styles.dpadCenter}
                >
                  <Ionicons name="stop" size={14} color="#FFFFFF" />
                </TouchableOpacity>
                <Pressable
                  onPressIn={() => handlePtzPressIn('right')}
                  onPressOut={() => handlePtzPressOut('right')}
                  style={[styles.dpadBtn, styles.dpadRight]}
                >
                  <Ionicons name="chevron-forward" size={20} color={WARM_THEME.colors.textPrimary} />
                </Pressable>
                <Pressable
                  onPressIn={() => handlePtzPressIn('down')}
                  onPressOut={() => handlePtzPressOut('down')}
                  style={[styles.dpadBtn, styles.dpadDown]}
                >
                  <Ionicons name="chevron-down" size={20} color={WARM_THEME.colors.textPrimary} />
                </Pressable>
              </View>
            </View>

            {/* go2rtc WebRTC / HD Launcher */}
            <View style={styles.eventsCard}>
              <Text style={styles.cardTitle}>Stream HD go2rtc & Bot Táctico</Text>
              <Text style={styles.ptzStatusText}>
                Multiplexor H.264/HEVC corriendo 24/7 en NodeR (`:1984`). También podés usar los comandos `/foto`, `/heatmap` y `/buscar` desde tu Bot de Telegram.
              </Text>
              <TouchableOpacity
                onPress={() =>
                  Linking.openURL(`http://${baseHost}:1984`).catch(() => {})
                }
                style={styles.go2rtcBtn}
              >
                <Ionicons name="open-outline" size={15} color="#FFFFFF" />
                <Text style={styles.homePresetText}>
                  Abrir Video HD en go2rtc ({baseHost}:1984)
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}

      {/* TAB 2: ALERTAS IA */}
      {subTab === 'alertas' && (
        <View style={styles.eventsCard}>
          <Text style={styles.cardTitle}>
            Alertas y Detecciones IA (YOLOv8n · SFace 128D · LPR ONNX)
          </Text>
          <View style={styles.subTabsRow}>
            {(['todas', 'persona', 'mascota', 'vehiculo'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setAlertFilter(f)}
                style={[
                  styles.filterPill,
                  alertFilter === f && styles.filterPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    alertFilter === f && { color: '#FFFFFF' },
                  ]}
                >
                  {f.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {filteredAlerts.map((al) => (
            <View key={al.id} style={styles.alertRow}>
              {al.snapshotUrl ? (
                <Image
                  source={{ uri: al.snapshotUrl }}
                  style={styles.alertThumb}
                />
              ) : (
                <View style={styles.alertIconBox}>
                  <Ionicons
                    name={
                      al.category === 'mascota'
                        ? 'paw'
                        : al.category === 'vehiculo'
                        ? 'car'
                        : 'person'
                    }
                    size={16}
                    color={WARM_THEME.colors.primary}
                  />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.camName}>{al.cameraName}</Text>
                <Text style={styles.eventText}>{al.label}</Text>
              </View>
              <Text style={styles.camRule}>
                {al.timestamp}
                {al.confidence ? ` · ${Math.round(al.confidence * 100)}%` : ''}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* TAB 3: EDITOR DE ZONAS CRÍTICAS */}
      {subTab === 'zonas' && (
        <View style={styles.eventsCard}>
          <Text style={styles.cardTitle}>
            🎯 Gestor de Zonas Críticas ({selectedCam.name})
          </Text>
          <Text style={styles.ptzStatusText}>
            Definí una línea de cruce (`LineZone`) o polígono perimetral (`PolygonZone`) directamente sobre Eagle Detector (`POST /api/v1/cameras/{selectedCam.id}/zones`).
          </Text>

          <TextInput
            value={zoneName}
            onChangeText={setZoneName}
            placeholder="Nombre de zona (ej. Acceso Vereda, Portón Garage)"
            placeholderTextColor={WARM_THEME.colors.textMuted}
            style={styles.input}
          />

          <View style={styles.toolbarGroup}>
            <Text style={styles.toolbarLabel}>Tipo:</Text>
            {(['line', 'box'] as const).map((k) => (
              <TouchableOpacity
                key={k}
                onPress={() => setZoneKind(k)}
                style={[styles.miniChip, zoneKind === k && styles.miniChipActive]}
              >
                <Text
                  style={[
                    styles.miniChipText,
                    zoneKind === k && { color: '#FFFFFF' },
                  ]}
                >
                  {k === 'line' ? 'Línea de Cruce' : 'Polígono / Caja'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {zoneKind === 'line' && (
            <View style={styles.toolbarGroup}>
              <Text style={styles.toolbarLabel}>Altura de línea (Y):</Text>
              {[0.35, 0.5, 0.65, 0.78].map((yVal) => (
                <TouchableOpacity
                  key={yVal}
                  onPress={() => setZoneLineY(yVal)}
                  style={[
                    styles.miniChip,
                    zoneLineY === yVal && styles.miniChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.miniChipText,
                      zoneLineY === yVal && { color: '#FFFFFF' },
                    ]}
                  >
                    {Math.round(yVal * 100)}%
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.ptzBtnWrap}>
            <TouchableOpacity onPress={handleSaveZone} style={styles.homePresetBtn}>
              <Text style={styles.homePresetText}>Guardar Zona en NodeR</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDeleteZone} style={styles.secondaryBtn}>
              <Text style={[styles.secondaryBtnText, { color: '#C2410C' }]}>
                Eliminar Zona
              </Text>
            </TouchableOpacity>
          </View>
          {zoneFeedback && (
            <Text style={styles.ptzSelectedLabel}>{zoneFeedback}</Text>
          )}
        </View>
      )}

      {/* TAB 4: CONEXIÓN JWT NODER */}
      {subTab === 'conexion' && (
        <View style={styles.eventsCard}>
          <Text style={styles.cardTitle}>
            Sesión JWT Persistente · Eagle Detector ({baseHost}:8000)
          </Text>
          <Text style={styles.ptzStatusText}>
            Tu token JWT se guarda automáticamente en el dispositivo para no volver a pedirte el PIN en cada recarga.
          </Text>
          <TextInput
            value={username}
            onChangeText={setUsername}
            placeholder="Usuario (baxoms)"
            placeholderTextColor={WARM_THEME.colors.textMuted}
            style={styles.input}
          />
          <TextInput
            value={pin}
            onChangeText={setPin}
            secureTextEntry
            placeholder="PIN de Eagle Monitor (EAGLE_ADMIN_PIN)"
            placeholderTextColor={WARM_THEME.colors.textMuted}
            style={styles.input}
          />
          <View style={styles.ptzBtnWrap}>
            <TouchableOpacity onPress={handleLoginAndSync} style={styles.go2rtcBtn}>
              <Text style={styles.homePresetText}>Conectar y Activar HD</Text>
            </TouchableOpacity>
            {liveConnected && (
              <TouchableOpacity onPress={handleLogout} style={styles.secondaryBtn}>
                <Text style={styles.secondaryBtnText}>Cerrar Sesión</Text>
              </TouchableOpacity>
            )}
          </View>
          {authFeedback && (
            <Text style={styles.ptzSelectedLabel}>{authFeedback}</Text>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingTop: 12, paddingBottom: 36, gap: 14 },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  subTabsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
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
    backgroundColor: WARM_THEME.colors.camaras,
    borderColor: WARM_THEME.colors.camaras,
  },
  subTabText: { fontSize: 12, fontWeight: '700', color: WARM_THEME.colors.camaras },
  subTabTextActive: { color: '#FFFFFF' },
  layoutSwitcher: {
    flexDirection: 'row',
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 14,
    padding: 3,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  layoutPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  layoutPillActive: { backgroundColor: WARM_THEME.colors.primary },
  layoutPillText: { fontSize: 11, fontWeight: '800', color: WARM_THEME.colors.textSecondary },
  layoutPillTextActive: { color: '#FFFFFF' },
  daemonBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F5EE',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
  },
  daemonText: { fontSize: 11, fontWeight: '700', color: '#2D6A4F', flex: 1 },
  refreshMiniBtn: {
    padding: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(45, 106, 79, 0.12)',
  },
  camStripRow: { gap: 8 },
  camStripPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: WARM_THEME.radii.pill,
  },
  camStripPillActive: {
    backgroundColor: WARM_THEME.colors.primary,
    borderColor: WARM_THEME.colors.primary,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  camStripText: { fontSize: 12, fontWeight: '700', color: WARM_THEME.colors.textPrimary },
  camStripTextActive: { color: '#FFFFFF' },
  camGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  camCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 18,
    padding: 10,
    borderWidth: 1.5,
    borderColor: WARM_THEME.colors.border,
  },
  camCardSelected: { borderColor: WARM_THEME.colors.primary },
  camViewport: {
    borderRadius: 12,
    backgroundColor: '#2E2A27',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  snapshotImg: { width: '100%', height: '100%' },
  offlineCanvas: { alignItems: 'center', gap: 4 },
  offlineCanvasTitle: { fontSize: 14, fontWeight: '800', color: '#F5F5F4' },
  offlineCanvasSub: { fontSize: 11, color: '#A8A29E' },
  overlayTopLeft: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    gap: 6,
  },
  overlayTopRight: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    gap: 6,
  },
  miniBadgeDark: {
    backgroundColor: 'rgba(0,0,0,0.55)',
    padding: 5,
    borderRadius: 8,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(45, 106, 79, 0.92)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#A7F3D0' },
  liveText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  aiCountBadge: {
    backgroundColor: 'rgba(200, 90, 50, 0.92)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  aiCountText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF' },
  camResOverlay: {
    position: 'absolute',
    bottom: 6,
    right: 8,
    fontSize: 10,
    color: '#E7E5E4',
    fontWeight: '700',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  camFooterRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  camName: { fontSize: 13, fontWeight: '800', color: WARM_THEME.colors.textPrimary },
  camRule: { fontSize: 11, color: WARM_THEME.colors.textSecondary, marginTop: 1 },
  ptzTag: {
    backgroundColor: WARM_THEME.colors.primarySoft,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
  },
  ptzTagText: { fontSize: 9, fontWeight: '800', color: WARM_THEME.colors.primary },
  toolbarCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  toolbarGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toolbarLabel: { fontSize: 11, fontWeight: '700', color: WARM_THEME.colors.textSecondary },
  miniChip: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  miniChipActive: { backgroundColor: WARM_THEME.colors.camaras },
  miniChipText: { fontSize: 11, fontWeight: '700', color: WARM_THEME.colors.textPrimary },
  bottomSplit: { gap: 14 },
  bottomSplitRow: { flexDirection: 'row', alignItems: 'stretch' },
  ptzCard: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 12,
  },
  ptzInfoCol: { flex: 1, gap: 6 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: WARM_THEME.colors.textPrimary },
  ptzSelectedLabel: { fontSize: 12, fontWeight: '700', color: WARM_THEME.colors.primary },
  ptzStatusText: { fontSize: 11, color: WARM_THEME.colors.textSecondary, lineHeight: 16 },
  ptzBtnWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 4 },
  homePresetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: WARM_THEME.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  secondaryBtn: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 14,
  },
  secondaryBtnText: { fontSize: 11, fontWeight: '800', color: WARM_THEME.colors.textPrimary },
  presetsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  presetChip: {
    backgroundColor: WARM_THEME.colors.background,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  presetChipText: { fontSize: 10, fontWeight: '700', color: WARM_THEME.colors.textPrimary },
  go2rtcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: WARM_THEME.colors.camaras,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
  },
  homePresetText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  dpadCircle: {
    width: 118,
    height: 118,
    borderRadius: 59,
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dpadCenter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: WARM_THEME.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dpadBtn: { position: 'absolute', padding: 7 },
  dpadUp: { top: 4 },
  dpadDown: { bottom: 4 },
  dpadLeft: { left: 4 },
  dpadRight: { right: 4 },
  eventsCard: {
    flex: 1,
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 11,
  },
  filterPill: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  filterPillActive: { backgroundColor: WARM_THEME.colors.camaras },
  filterPillText: { fontSize: 10, fontWeight: '800', color: WARM_THEME.colors.textPrimary },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: WARM_THEME.colors.border,
  },
  alertThumb: { width: 52, height: 38, borderRadius: 8 },
  alertIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: WARM_THEME.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventText: { fontSize: 12, color: WARM_THEME.colors.textSecondary },
  input: {
    backgroundColor: WARM_THEME.colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: WARM_THEME.colors.textPrimary,
  },
});
