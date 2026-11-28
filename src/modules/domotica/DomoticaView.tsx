import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WARM_THEME } from '../../shared/theme/warm-theme';
import { ResponsiveLayoutProfile } from '../../shared/layout/responsive-layout.service';

export interface SmartDeviceItem {
  id: string;
  name: string;
  room: 'Sala' | 'Recámara' | 'Cocina' | 'Estudio' | 'Patio';
  type: 'light' | 'plug' | 'climate';
  isOn: boolean;
  detail: string;
}

interface DomoticaViewProps {
  layout: ResponsiveLayoutProfile;
  devices: SmartDeviceItem[];
  activeScene: string;
  onToggleDevice: (id: string) => void;
  onActivateScene: (sceneName: string) => void;
}

export const DomoticaView: React.FC<DomoticaViewProps> = ({
  layout,
  devices,
  activeScene,
  onToggleDevice,
  onActivateScene,
}) => {
  const [selectedRoom, setSelectedRoom] = useState<string>('Todas');
  const rooms = ['Todas', 'Sala', 'Recámara', 'Cocina', 'Estudio', 'Patio'];

  const filtered = devices.filter(
    (d) => selectedRoom === 'Todas' || d.room === selectedRoom
  );

  const cardWidth = layout.bentoColumns >= 3 ? '31.8%' : '48.2%';

  const scenes = [
    { name: 'Tarde Cálida', icon: 'sunny', desc: 'Luz cálida en Sala y Cocina' },
    { name: 'Modo Cine', icon: 'film', desc: 'Atenúa Sala al 20% y apaga pasillo' },
    { name: 'Buenas Noches', icon: 'moon', desc: 'Apaga áreas comunes, deja guardia' },
    { name: 'Fuera de Casa', icon: 'lock-closed', desc: 'Solo Acuario, NodeR y Cámaras' },
  ];

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: layout.horizontalPadding },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Master Scenes */}
      <Text style={styles.sectionTitle}>Escenas Rápidas del Hogar</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scenesRow}
      >
        {scenes.map((sc) => {
          const isCurrent = activeScene === sc.name;
          return (
            <TouchableOpacity
              key={sc.name}
              activeOpacity={0.82}
              onPress={() => onActivateScene(sc.name)}
              style={[styles.sceneCard, isCurrent && styles.sceneCardActive]}
            >
              <Ionicons
                name={sc.icon as any}
                size={18}
                color={isCurrent ? '#FFFFFF' : WARM_THEME.colors.domotica}
              />
              <Text
                style={[styles.sceneName, isCurrent && styles.sceneNameActive]}
              >
                {sc.name}
              </Text>
              <Text
                style={[styles.sceneDesc, isCurrent && styles.sceneDescActive]}
              >
                {sc.desc}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Room Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.roomsRow}
      >
        {rooms.map((r) => {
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

      {/* Smart Devices Grid */}
      <View style={styles.devicesGrid}>
        {filtered.map((dev) => (
          <View
            key={dev.id}
            style={[
              styles.deviceCard,
              { width: cardWidth as any },
              dev.isOn && styles.deviceCardActive,
            ]}
          >
            <View style={styles.deviceTop}>
              <View
                style={[
                  styles.deviceIconBox,
                  dev.isOn && { backgroundColor: WARM_THEME.colors.domotica },
                ]}
              >
                <Ionicons
                  name={
                    dev.type === 'light'
                      ? 'bulb'
                      : dev.type === 'climate'
                      ? 'thermometer'
                      : 'flash'
                  }
                  size={17}
                  color={dev.isOn ? '#FFFFFF' : WARM_THEME.colors.textSecondary}
                />
              </View>
              <Switch
                value={dev.isOn}
                onValueChange={() => onToggleDevice(dev.id)}
                trackColor={{ false: '#D6D3D1', true: WARM_THEME.colors.domotica }}
              />
            </View>
            <Text style={styles.deviceName}>{dev.name}</Text>
            <Text style={styles.deviceMeta}>
              {dev.room} · {dev.detail}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingTop: 14, paddingBottom: 36, gap: 14 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  scenesRow: { gap: 10 },
  sceneCard: {
    width: 172,
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
    gap: 5,
  },
  sceneCardActive: {
    backgroundColor: WARM_THEME.colors.domotica,
    borderColor: WARM_THEME.colors.domotica,
  },
  sceneName: {
    fontSize: 13,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  sceneNameActive: { color: '#FFFFFF' },
  sceneDesc: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    lineHeight: 15,
  },
  sceneDescActive: { color: '#FDECE6' },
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
    backgroundColor: WARM_THEME.colors.textPrimary,
    borderColor: WARM_THEME.colors.textPrimary,
  },
  roomChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: WARM_THEME.colors.textSecondary,
  },
  roomChipTextActive: { color: '#FFFFFF' },
  devicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  deviceCard: {
    backgroundColor: WARM_THEME.colors.surface,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: WARM_THEME.colors.border,
  },
  deviceCardActive: {
    borderColor: '#E5B8A6',
    backgroundColor: '#FFFDFB',
  },
  deviceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  deviceIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: WARM_THEME.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '800',
    color: WARM_THEME.colors.textPrimary,
  },
  deviceMeta: {
    fontSize: 11,
    color: WARM_THEME.colors.textSecondary,
    marginTop: 2,
  },
});
