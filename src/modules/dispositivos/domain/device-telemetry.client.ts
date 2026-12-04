import {
  INITIAL_TRACKED_DEVICES,
  TrackedDeviceVitals,
} from './device-power.service';

export class DeviceTelemetryClient {
  getBaseUrl(networkMode: 'LAN' | 'Tailscale'): string {
    if (typeof window !== 'undefined' && window.location?.port === '3005') {
      return '';
    }
    const host = networkMode === 'Tailscale' ? '100.120.34.14' : '192.168.0.200';
    return `http://${host}:3006`;
  }

  async fetchDevices(networkMode: 'LAN' | 'Tailscale'): Promise<{
    live: boolean;
    devices: TrackedDeviceVitals[];
  }> {
    const base = this.getBaseUrl(networkMode);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(`${base}/api/devices/status`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const map = (data.devices || {}) as Record<string, Partial<TrackedDeviceVitals>>;

      const merged = INITIAL_TRACKED_DEVICES.map((seed) => {
        const remote = map[seed.id];
        if (!remote) return seed;
        return {
          ...seed,
          ...remote,
          level:
            typeof remote.level === 'number'
              ? Math.max(0, Math.min(100, Math.round(remote.level)))
              : seed.level,
        };
      });

      return { live: true, devices: merged };
    } catch {
      return { live: false, devices: INITIAL_TRACKED_DEVICES };
    }
  }

  async pushDeviceTelemetry(
    networkMode: 'LAN' | 'Tailscale',
    payload: Partial<TrackedDeviceVitals> & { id: string }
  ): Promise<boolean> {
    const base = this.getBaseUrl(networkMode);
    try {
      const res = await fetch(`${base}/api/devices/telemetry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async readCurrentDeviceVitals(
    deviceId: 'phone' | 'tablet',
    requestLocation: boolean = false
  ): Promise<Partial<TrackedDeviceVitals> | null> {
    const patch: Partial<TrackedDeviceVitals> = {
      id: deviceId,
      name: deviceId === 'tablet' ? 'Tablet' : 'Celular',
      kind: deviceId,
      updatedAt: new Date().toISOString(),
    };

    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Battery = require('expo-battery');
      const level = await Battery.getBatteryLevelAsync();
      const state = await Battery.getBatteryStateAsync();
      if (typeof level === 'number' && level >= 0) {
        patch.level = Math.round(level * 100);
        // BatteryState: 2 = CHARGING, 3 = FULL
        patch.isCharging = state === 2 || state === 3;
        if (state === 3) patch.timeToFullMin = 0;
        patch.source = 'expo-battery';
      }
    } catch {
      // Running in web browser or module unavailable
    }

    if (requestLocation) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const Location = require('expo-location');
        const perm = await Location.requestForegroundPermissionsAsync();
        if (perm?.status === 'granted') {
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          patch.location = {
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6)),
            label: 'GPS en vivo',
            accuracyMeters: Math.round(pos.coords.accuracy || 0),
            capturedAt: new Date().toISOString(),
          };
          patch.locationLabel = `${patch.location.lat}, ${patch.location.lng}`;
        }
      } catch {
        // Fallback if location denied or unavailable on web
      }
    }

    return patch.level !== undefined || patch.location ? patch : null;
  }
}

export const deviceTelemetryClient = new DeviceTelemetryClient();
