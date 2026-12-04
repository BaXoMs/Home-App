export type DeviceKind = 'phone' | 'watch' | 'earbuds' | 'tablet' | 'laptop';

export interface BatterySample {
  timestampMs: number;
  level: number;
}

export interface DeviceLocationSnapshot {
  lat: number;
  lng: number;
  label: string;
  accuracyMeters?: number;
  capturedAt: string;
}

export interface TrackedDeviceVitals {
  id: string;
  name: string;
  kind: DeviceKind;
  level: number; // 0..100
  isCharging: boolean;
  timeToFullMin: number | null;
  timeToEmptyMin: number | null;
  healthPercent?: number | null;
  cycleCount?: number | null;
  location?: DeviceLocationSnapshot | null;
  locationLabel?: string;
  source?: string;
  updatedAt: string;
}

export interface DevicePowerAlert {
  deviceId: string;
  code: 'FULL_CHARGE' | 'LOW_BATTERY';
  message: string;
}

export const INITIAL_TRACKED_DEVICES: TrackedDeviceVitals[] = [
  {
    id: 'phone',
    name: 'Celular',
    kind: 'phone',
    level: 93,
    isCharging: true,
    timeToFullMin: 14,
    timeToEmptyMin: null,
    locationLabel: 'Esperando lectura GPS',
    source: 'expo-battery',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'watch',
    name: 'Reloj',
    kind: 'watch',
    level: 16,
    isCharging: false,
    timeToFullMin: null,
    timeToEmptyMin: 42,
    locationLabel: 'Última ubicación con Celular',
    source: 'bluetooth-bridge',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'earbuds',
    name: 'Audífonos',
    kind: 'earbuds',
    level: 65,
    isCharging: false,
    timeToFullMin: null,
    timeToEmptyMin: 210,
    locationLabel: 'Emparejados con Laptop',
    source: 'upower-bt',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tablet',
    name: 'Tablet',
    kind: 'tablet',
    level: 42,
    isCharging: false,
    timeToFullMin: null,
    timeToEmptyMin: 295,
    locationLabel: 'Sala (LAN)',
    source: 'expo-battery',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'laptop',
    name: 'Laptop',
    kind: 'laptop',
    level: 88,
    isCharging: false,
    timeToFullMin: null,
    timeToEmptyMin: 260,
    healthPercent: 87,
    cycleCount: 598,
    locationLabel: 'Red local / Tailscale (Linux)',
    source: 'linux-bat0',
    updatedAt: new Date().toISOString(),
  },
];

export class DevicePowerService {
  calculateMinutesFromEnergy(input: {
    energyNowUwh: number;
    energyFullUwh: number;
    powerNowUw: number;
    isCharging: boolean;
  }): number | null {
    const { energyNowUwh, energyFullUwh, powerNowUw, isCharging } = input;
    if (powerNowUw <= 0) return null;

    if (isCharging) {
      const remaining = Math.max(0, energyFullUwh - energyNowUwh);
      return Math.round((remaining / powerNowUw) * 60);
    }
    return Math.round((Math.max(0, energyNowUwh) / powerNowUw) * 60);
  }

  estimateMinutesFromSlope(
    currentLevel: number,
    isCharging: boolean,
    history: BatterySample[]
  ): number | null {
    if (history.length < 2) return null;
    const first = history[0];
    const last = history[history.length - 1];
    const deltaMin = (last.timestampMs - first.timestampMs) / 60_000;
    if (deltaMin <= 0) return null;

    const deltaLevel = last.level - first.level;
    if (isCharging) {
      if (deltaLevel <= 0) return null;
      const ratePerMin = deltaLevel / deltaMin;
      return Math.round(Math.max(0, 100 - currentLevel) / ratePerMin);
    }

    if (deltaLevel >= 0) return null;
    const drainPerMin = Math.abs(deltaLevel) / deltaMin;
    return Math.round(Math.max(0, currentLevel) / drainPerMin);
  }

  evaluateAlert(device: TrackedDeviceVitals): DevicePowerAlert | null {
    if (device.isCharging && device.level >= 98) {
      return {
        deviceId: device.id,
        code: 'FULL_CHARGE',
        message: `${device.name} llegó al ${device.level}% de carga. Ya podés desconectarlo.`,
      };
    }

    const lowByPercent = !device.isCharging && device.level <= 15;
    const lowByTime =
      !device.isCharging &&
      device.timeToEmptyMin !== null &&
      device.timeToEmptyMin <= 15;

    if (lowByPercent || lowByTime) {
      const timeHint =
        device.timeToEmptyMin !== null
          ? ` (${this.formatDuration(device.timeToEmptyMin)} restantes)`
          : '';
      return {
        deviceId: device.id,
        code: 'LOW_BATTERY',
        message: `${device.name} tiene ${device.level}% de batería${timeHint}. Ponelo a cargar pronto.`,
      };
    }

    return null;
  }

  getRingColor(level: number, isCharging: boolean): string {
    if (isCharging && level >= 20) return '#39E75F';
    if (level >= 75) return '#39E75F';
    if (level >= 35) return '#6F9B75';
    if (level >= 20) return '#D99B38';
    return '#E5534B';
  }

  formatDuration(minutes: number | null | undefined): string {
    if (minutes === null || minutes === undefined || minutes < 0) {
      return 'Calculando';
    }
    if (minutes === 0) return 'Carga completa';
    if (minutes < 60) return `${Math.round(minutes)} min`;
    const hours = Math.floor(minutes / 60);
    const rem = Math.round(minutes % 60);
    return rem > 0 ? `${hours} h ${rem} min` : `${hours} h`;
  }

  buildMapUrl(lat: number, lng: number): string {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
}
