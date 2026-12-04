import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';
import {
  RealSmartDevice,
  SmartBrand,
} from '../../shared/auth/home-auth.client';

interface DomoticaViewProps {
  layout: ResponsiveLayoutProfile;
  devices: RealSmartDevice[];
  onToggleDevice: (device: RealSmartDevice) => Promise<string>;
  onAddDevice: (payload: {
    name: string;
    room: string;
    brand: SmartBrand;
    kind: 'light' | 'plug' | 'switch';
    ip: string;
    deviceId?: string;
    localKey?: string;
    protocolVersion?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  onDeleteDevice: (id: string) => Promise<void>;
  onDiscoverLan: () => Promise<
    Array<{ ip: string; device_id: string; protocol_version: string; brand_hint: string }>
  >;
}

const BRAND_OPTIONS: Array<{ id: SmartBrand; label: string; needsTuyaKey: boolean }> = [
  { id: 'cozylife', label: 'CozyLife', needsTuyaKey: false },
  { id: 'lloyds_smart', label: "Lloyd's Smart", needsTuyaKey: true },
  { id: 'tecnolite', label: 'Tecnolite', needsTuyaKey: true },
  { id: 'tuya_switch', label: 'Apagador Wi-Fi', needsTuyaKey: true },
  { id: 'other', label: 'Otra marca', needsTuyaKey: false },
];

const ROOMS = ['Todas', 'Sala', 'Recámara', 'Cocina', 'Estudio', 'Patio'];

export const DomoticaView: React.FC<DomoticaViewProps> = ({
  layout,
  devices,
  onToggleDevice,
  onAddDevice,
  onDeleteDevice,
  onDiscoverLan,
}) => {
  const [selectedRoom, setSelectedRoom] = useState<string>('Todas');
  const [showAddForm, setShowAddForm] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [discovered, setDiscovered] = useState<
    Array<{ ip: string; device_id: string; protocol_version: string; brand_hint: string }>
  >([]);

  // Add Device Form State
  const [name, setName] = useState('');
  const [room, setRoom] = useState('Sala');
  const [brand, setBrand] = useState<SmartBrand>('cozylife');
  const [kind, setKind] = useState<'light' | 'plug' | 'switch'>('light');
  const [ip, setIp] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [localKey, setLocalKey] = useState('');
  const [protocolVersion, setProtocolVersion] = useState('3.3');

  const brandMeta = BRAND_OPTIONS.find((b) => b.id === brand) || BRAND_OPTIONS[0];
  const filtered = devices.filter(
    (d) => selectedRoom === 'Todas' || d.room === selectedRoom
  );
  const cardWidth = layout.bentoColumns >= 3 ? '31.8%' : '48.2%';

  const handleScan = async () => {
    setScanning(true);
    setFeedback('Escaneando red local desde NodeR...');
    const list = await onDiscoverLan();
    setDiscovered(list);
    setScanning(false);
    setFeedback(
      list.length > 0
        ? `Se detectaron ${list.length} dispositivos en tu LAN. Tocá uno para autocompletar.`
        : 'No se detectaron dispositivos Tuya automáticamente. Podés cargar la IP manual (para CozyLife solo necesitás la IP).'
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setFeedback('Escribí un nombre para el foco, enchufe o apagador.');
      return;
    }
    const res = await onAddDevice({
      name: name.trim(),
      room,
      brand,
      kind,
      ip: ip.trim(),
      deviceId: deviceId.trim(),
      localKey: localKey.trim(),
      protocolVersion: protocolVersion.trim() || '3.3',
    });
    if (res.success) {
      setName('');
      setIp('');
      setDeviceId('');
      setLocalKey('');
      setShowAddForm(false);
      setFeedback('Dispositivo guardado en NodeR.');
    } else {
      setFeedback(res.error || 'No se pudo guardar.');
    }
  };

  const handleToggle = async (dev: RealSmartDevice) => {
    setFeedback(`Enviando comando a ${dev.name}...`);
    const msg = await onToggleDevice(dev);
    setFeedback(msg);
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
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Domótica real del hogar</Text>
          <Text style={styles.sectionSub}>
            Control directo por LAN desde NodeR: CozyLife (:5555), Lloyd's Smart,
            Tecnolite y apagadores Wi-Fi.
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowAddForm((v) => !v)}
          style={styles.addBtn}
        >
          <Text style={styles.addBtnText}>
            {showAddForm ? 'Cerrar' : 'Agregar equipo'}
          </Text>
        </TouchableOpacity>
      </View>

      {feedback && (
        <View style={styles.feedbackBar}>
          <Text style={styles.feedbackText}>{feedback}</Text>
          <TouchableOpacity onPress={() => setFeedback(null)}>
            <Ionicons name="close" size={16} color={WARM_THEME.colors.textPrimary} />
          </TouchableOpacity>
        </View>
      )}

      {showAddForm && (
        <View style={styles.formCard}>
          <View style={styles.formTopRow}>
            <Text style={styles.formTitle}>Registrar foco, enchufe o apagador</Text>
            <TouchableOpacity
              onPress={handleScan}
              disabled={scanning}
              style={styles.scanBtn}
            >
              {scanning ? (
                <ActivityIndicator size="small" color={WARM_THEME.colors.domotica} />
              ) : (
                <Text style={styles.scanBtnText}>Buscar en red LAN</Text>
              )}
            </TouchableOpacity>
          </View>

          {discovered.length > 0 && (
            <View style={styles.discoveredList}>
              {discovered.map((d) => (
                <TouchableOpacity
                  key={`${d.ip}-${d.device_id}`}
                  onPress={() => {
                    setIp(d.ip);
                    setDeviceId(d.device_id);
                    setProtocolVersion(d.protocol_version || '3.3');
                    if (d.brand_hint === 'lloyds_smart') setBrand('lloyds_smart');
                  }}
                  style={styles.discoveredChip}
                >
                  <Text style={styles.discoveredText}>
                    IP {d.ip} (ID {d.device_id.slice(0, 10)}...)
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Text style={styles.fieldLabel}>Marca / ecosistema</Text>
          <View style={styles.chipsRow}>
            {BRAND_OPTIONS.map((b) => (
              <TouchableOpacity
                key={b.id}
                onPress={() => {
                  setBrand(b.id);
                  if (b.id === 'tecnolite') setKind('plug');
                  else if (b.id === 'tuya_switch') setKind('switch');
                  else setKind('light');
                }}
                style={[styles.chip, brand === b.id && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, brand === b.id && styles.chipTextActive]}
                >
                  {b.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Tipo</Text>
          <View style={styles.chipsRow}>
            {(
              [
                { id: 'light', label: 'Foco / Luz' },
                { id: 'plug', label: 'Enchufe' },
                { id: 'switch', label: 'Apagador' },
              ] as const
            ).map((k) => (
              <TouchableOpacity
                key={k.id}
                onPress={() => setKind(k.id)}
                style={[styles.chip, kind === k.id && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, kind === k.id && styles.chipTextActive]}
                >
                  {k.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>Habitación</Text>
          <View style={styles.chipsRow}>
            {ROOMS.filter((r) => r !== 'Todas').map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setRoom(r)}
                style={[styles.chip, room === r && styles.chipActive]}
              >
                <Text style={[styles.chipText, room === r && styles.chipTextActive]}>
                  {r}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nombre (ej. Foco CozyLife Sala, Enchufe Tecnolite)"
            placeholderTextColor={WARM_THEME.colors.textMuted}
            style={styles.input}
          />

          <TextInput
            value={ip}
            onChangeText={setIp}
            placeholder="IP local en tu Wi-Fi (ej. 192.168.0.145)"
            placeholderTextColor={WARM_THEME.colors.textMuted}
            style={styles.input}
          />

          {brandMeta.needsTuyaKey && (
            <>
              <TextInput
                value={deviceId}
                onChangeText={setDeviceId}
                placeholder="Tuya Device ID (de Smart Life / Tuya IoT)"
                placeholderTextColor={WARM_THEME.colors.textMuted}
                style={styles.input}
              />
              <View style={styles.inlineRow}>
                <TextInput
                  value={localKey}
                  onChangeText={setLocalKey}
                  placeholder="Tuya Local Key"
                  placeholderTextColor={WARM_THEME.colors.textMuted}
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  value={protocolVersion}
                  onChangeText={setProtocolVersion}
                  placeholder="3.3"
                  placeholderTextColor={WARM_THEME.colors.textMuted}
                  style={[styles.input, { width: 70 }]}
                />
              </View>
            </>
          )}

          <TouchableOpacity onPress={handleSave} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Guardar dispositivo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Room Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.roomsRow}
      >
        {ROOMS.map((r) => {
          const selected = selectedRoom === r;
          return (
            <TouchableOpacity
              key={r}
              onPress={() => setSelectedRoom(r)}
              style={[styles.roomChip, selected && styles.roomChipActive]}
            >
              <Text
                style={[styles.roomChipText, selected && styles.roomChipTextActive]}
              >
                {r}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Sin dispositivos registrados</Text>
          <Text style={styles.emptySub}>
            Tocá "Agregar equipo" para vincular tus focos CozyLife, Lloyd's Smart,
            enchufe Tecnolite o apagadores Wi-Fi.
          </Text>
        </View>
      ) : (
        <View style={styles.devicesGrid}>
          {filtered.map((dev) => {
            const brandLabel =
              BRAND_OPTIONS.find((b) => b.id === dev.brand)?.label || dev.brand;
            const iconName =
              dev.kind === 'plug'
                ? 'power'
                : dev.kind === 'switch'
                ? 'toggle'
                : 'bulb';
            return (
              <View
                key={dev.id}
                style={[
                  styles.deviceCard,
                  dev.isOn && styles.deviceCardOn,
                  { width: cardWidth as any },
                ]}
              >
                <View style={styles.deviceTop}>
                  <View
                    style={[
                      styles.deviceIconBox,
                      dev.isOn && styles.deviceIconBoxOn,
                    ]}
                  >
                    <Ionicons
                      name={iconName as any}
                      size={18}
                      color={dev.isOn ? '#FFFFFF' : WARM_THEME.colors.textSecondary}
                    />
                  </View>
                  <Switch
                    value={dev.isOn}
                    onValueChange={() => void handleToggle(dev)}
                    trackColor={{
                      false: '#D6D3D1',
                      true: WARM_THEME.colors.domotica,
                    }}
                  />
                </View>

                <Text style={styles.deviceName}>{dev.name}</Text>
                <Text style={styles.deviceMeta}>
                  {dev.room} — {brandLabel}
                </Text>
                <Text style={styles.deviceIp}>
                  {dev.ip || 'Sin IP asignada'}
                </Text>

                <TouchableOpacity
                  onPress={() => void onDeleteDevice(dev.id)}
                  style={styles.deleteBtn}
                >
                  <Text style={styles.deleteBtnText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingTop: 12, paddingBottom: 36, gap: 14 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  sectionSub: {
    fontSize: 12,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    backgroundColor: WARM_THEME.colors.domotica,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  feedbackBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: WARM_THEME.colors.domoticaSoft,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    gap: 8,
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  formCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 10,
  },
  formTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  scanBtn: {
    backgroundColor: WARM_THEME.colors.domoticaSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  scanBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: WARM_THEME.colors.domotica,
  },
  discoveredList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  discoveredChip: {
    backgroundColor: WARM_THEME.colors.background,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.domotica,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  discoveredText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },
  chipActive: {
    backgroundColor: WARM_THEME.colors.domotica,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textPrimary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: WARM_THEME.colors.background,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: WARM_THEME.colors.textPrimary,
  },
  inlineRow: {
    flexDirection: 'row',
    gap: 8,
  },
  saveBtn: {
    backgroundColor: WARM_THEME.colors.primary,
    borderRadius: 11,
    paddingVertical: 11,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  roomsRow: { gap: 8 },
  roomChip: {
    backgroundColor: WARM_THEME.colors.surface,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: WARM_THEME.radii.pill,
  },
  roomChipActive: {
    backgroundColor: WARM_THEME.colors.domotica,
    borderColor: WARM_THEME.colors.domotica,
  },
  roomChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
  },
  roomChipTextActive: {
    color: '#FFFFFF',
  },
  emptyBox: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  emptySub: {
    fontSize: 12,
    lineHeight: 18,
    color: WARM_THEME.colors.textSecondary,
  },
  devicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  deviceCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: WARM_THEME.radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 4,
  },
  deviceCardOn: {
    borderColor: WARM_THEME.colors.domotica,
    backgroundColor: '#FFFDF8',
  },
  deviceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  deviceIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceIconBoxOn: {
    backgroundColor: WARM_THEME.colors.domotica,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  deviceMeta: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
  },
  deviceIp: {
    fontSize: 11,
    color: WARM_THEME.colors.textMuted,
  },
  deleteBtn: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  deleteBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: WARM_THEME.colors.textMuted,
  },
});
