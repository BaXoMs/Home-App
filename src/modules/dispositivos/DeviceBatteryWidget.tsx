import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Animated,
  Easing,
  Linking,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import {
  DeviceKind,
  DevicePowerService,
  TrackedDeviceVitals,
} from './domain/device-power.service';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const powerService = new DevicePowerService();

function getDeviceIcon(kind: DeviceKind): string {
  switch (kind) {
    case 'phone':
      return 'phone-portrait-outline';
    case 'watch':
      return 'watch-outline';
    case 'earbuds':
      return 'headset-outline';
    case 'tablet':
      return 'tablet-landscape-outline';
    case 'laptop':
      return 'laptop-outline';
  }
}

interface BatteryRingItemProps {
  device: TrackedDeviceVitals;
  size: number;
  onPress: () => void;
}

const BatteryRingItem: React.FC<BatteryRingItemProps> = ({
  device,
  size,
  onPress,
}) => {
  const strokeWidth = Math.max(6, Math.round(size * 0.088));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const progressAnim = useRef(new Animated.Value(device.level)).current;
  const boltOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: Math.max(0, Math.min(100, device.level)),
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [device.level, progressAnim]);

  useEffect(() => {
    if (!device.isCharging) {
      boltOpacity.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(boltOpacity, {
          toValue: 0.35,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(boltOpacity, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [device.isCharging, boltOpacity]);

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  const ringColor = powerService.getRingColor(device.level, device.isCharging);

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={styles.ringTouchable}
    >
      <View style={[styles.ringFrame, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#32373E"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>

        <View style={styles.ringCenter}>
          <Ionicons
            name={getDeviceIcon(device.kind) as any}
            size={Math.round(size * 0.28)}
            color="#F3F4F6"
          />
          <View style={styles.pctRow}>
            <Text style={[styles.pctText, { fontSize: Math.round(size * 0.175) }]}>
              {device.level}%
            </Text>
            {device.isCharging && (
              <Animated.View style={{ opacity: boltOpacity }}>
                <Ionicons
                  name="flash"
                  size={Math.round(size * 0.15)}
                  color="#39E75F"
                />
              </Animated.View>
            )}
          </View>
        </View>
      </View>

      <Text style={styles.deviceLabel} numberOfLines={1}>
        {device.name}
      </Text>
    </TouchableOpacity>
  );
};

interface DeviceBatteryWidgetProps {
  devices: TrackedDeviceVitals[];
  compact?: boolean;
  onRefreshCurrentDevice: (deviceId: 'phone' | 'tablet') => Promise<void>;
  onSyncAll: () => Promise<void>;
}

export const DeviceBatteryWidget: React.FC<DeviceBatteryWidgetProps> = ({
  devices,
  compact = false,
  onRefreshCurrentDevice,
  onSyncAll,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const selectedDevice = devices.find((d) => d.id === selectedId) || null;
  const activeAlert = selectedDevice
    ? powerService.evaluateAlert(selectedDevice)
    : null;

  const ringSize = compact ? 74 : 92;

  const handleRequestLiveLocation = async () => {
    if (!selectedDevice) return;
    setLocating(true);
    try {
      if (selectedDevice.kind === 'phone' || selectedDevice.kind === 'tablet') {
        await onRefreshCurrentDevice(selectedDevice.kind);
      } else {
        await onSyncAll();
      }
    } finally {
      setLocating(false);
    }
  };

  return (
    <>
      <View style={styles.widgetShell}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.ringsRow}
        >
          {devices.map((dev) => (
            <BatteryRingItem
              key={dev.id}
              device={dev}
              size={ringSize}
              onPress={() => setSelectedId(dev.id)}
            />
          ))}
        </ScrollView>
      </View>

      <Modal
        visible={!!selectedDevice}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedId(null)}
      >
        <View style={styles.modalBackdrop}>
          {selectedDevice && (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <View style={styles.modalTitleGroup}>
                  <Ionicons
                    name={getDeviceIcon(selectedDevice.kind) as any}
                    size={22}
                    color="#F3F4F6"
                  />
                  <View>
                    <Text style={styles.modalTitle}>{selectedDevice.name}</Text>
                    <Text style={styles.modalSub}>
                      {selectedDevice.isCharging
                        ? selectedDevice.level >= 100
                          ? 'Carga completa'
                          : 'Cargando energía'
                        : 'Usando batería'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => setSelectedId(null)}
                  style={styles.closeBtn}
                >
                  <Ionicons name="close" size={20} color="#D1D5DB" />
                </TouchableOpacity>
              </View>

              <View style={styles.modalRingWrap}>
                <BatteryRingItem
                  device={selectedDevice}
                  size={122}
                  onPress={() => {}}
                />
              </View>

              <View style={styles.specList}>
                <View style={styles.specRow}>
                  <Text style={styles.specKey}>
                    {selectedDevice.isCharging
                      ? 'Termina de cargar en'
                      : 'Autonomía restante'}
                  </Text>
                  <Text style={styles.specVal}>
                    {selectedDevice.isCharging
                      ? powerService.formatDuration(selectedDevice.timeToFullMin)
                      : powerService.formatDuration(selectedDevice.timeToEmptyMin)}
                  </Text>
                </View>

                {selectedDevice.healthPercent !== undefined &&
                  selectedDevice.healthPercent !== null && (
                    <View style={styles.specRow}>
                      <Text style={styles.specKey}>Salud de batería</Text>
                      <Text style={styles.specVal}>
                        {selectedDevice.healthPercent}%
                        {selectedDevice.cycleCount
                          ? ` (${selectedDevice.cycleCount} ciclos)`
                          : ''}
                      </Text>
                    </View>
                  )}

                <View style={styles.specRow}>
                  <Text style={styles.specKey}>Ubicación</Text>
                  <Text style={styles.specVal} numberOfLines={2}>
                    {selectedDevice.location
                      ? `${selectedDevice.location.lat}, ${selectedDevice.location.lng}`
                      : selectedDevice.locationLabel || 'Sin coordenada registrada'}
                  </Text>
                </View>
              </View>

              {activeAlert && (
                <View style={styles.alertBox}>
                  <Text style={styles.alertBoxText}>{activeAlert.message}</Text>
                </View>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity
                  onPress={handleRequestLiveLocation}
                  style={styles.primaryModalBtn}
                >
                  <Text style={styles.primaryModalBtnText}>
                    {locating
                      ? 'Actualizando...'
                      : 'Actualizar carga y ubicación'}
                  </Text>
                </TouchableOpacity>

                {selectedDevice.location && (
                  <TouchableOpacity
                    onPress={() =>
                      Linking.openURL(
                        powerService.buildMapUrl(
                          selectedDevice.location!.lat,
                          selectedDevice.location!.lng
                        )
                      ).catch(() => {})
                    }
                    style={styles.secondaryModalBtn}
                  >
                    <Text style={styles.secondaryModalBtnText}>
                      Abrir en mapa
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  widgetShell: {
    backgroundColor: '#121417',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#24282E',
    paddingVertical: 16,
    paddingHorizontal: 10,
  },
  ringsRow: {
    flexGrow: 1,
    justifyContent: 'space-around',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 6,
  },
  ringTouchable: {
    alignItems: 'center',
    gap: 8,
  },
  ringFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  pctRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  pctText: {
    color: '#F9FAFB',
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  deviceLabel: {
    color: '#D1D5DB',
    fontSize: 12,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#16191D',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2A2F37',
    gap: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F9FAFB',
  },
  modalSub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#22272E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalRingWrap: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  specList: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#262B33',
    paddingVertical: 10,
    gap: 10,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  specKey: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  specVal: {
    fontSize: 13,
    color: '#F9FAFB',
    fontWeight: '700',
    textAlign: 'right',
    flexShrink: 1,
  },
  alertBox: {
    backgroundColor: '#2C1E1B',
    borderRadius: 12,
    padding: 12,
  },
  alertBoxText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  modalActions: {
    gap: 8,
  },
  primaryModalBtn: {
    backgroundColor: '#39E75F',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryModalBtnText: {
    color: '#0D130F',
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryModalBtn: {
    backgroundColor: '#242930',
    borderRadius: 14,
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryModalBtnText: {
    color: '#F3F4F6',
    fontSize: 13,
    fontWeight: '700',
  },
});
