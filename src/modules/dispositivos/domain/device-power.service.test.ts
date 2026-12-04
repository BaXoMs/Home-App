import {
  DevicePowerService,
  TrackedDeviceVitals,
} from './device-power.service';

describe('DevicePowerService', () => {
  const service = new DevicePowerService();

  it('calculates charging time-to-full from energy and power readings', () => {
    // 10 Wh remaining at 20 W -> 30 minutes
    const mins = service.calculateMinutesFromEnergy({
      energyNowUwh: 30_000_000,
      energyFullUwh: 40_000_000,
      powerNowUw: 20_000_000,
      isCharging: true,
    });
    expect(mins).toBe(30);
  });

  it('calculates discharging autonomy from energy and power readings', () => {
    // 20 Wh remaining at 10 W -> 120 minutes
    const mins = service.calculateMinutesFromEnergy({
      energyNowUwh: 20_000_000,
      energyFullUwh: 40_000_000,
      powerNowUw: 10_000_000,
      isCharging: false,
    });
    expect(mins).toBe(120);
  });

  it('estimates time-to-full and time-to-empty from percentage slope history', () => {
    // Dropped 10% in 30 min -> 0.333%/min -> at 40% remaining => 120 min
    const emptyMins = service.estimateMinutesFromSlope(40, false, [
      { timestampMs: 0, level: 50 },
      { timestampMs: 30 * 60_000, level: 40 },
    ]);
    expect(emptyMins).toBe(120);

    // Charged 20% in 20 min -> 1%/min -> at 80% => 20 min to 100%
    const fullMins = service.estimateMinutesFromSlope(80, true, [
      { timestampMs: 0, level: 60 },
      { timestampMs: 20 * 60_000, level: 80 },
    ]);
    expect(fullMins).toBe(20);
  });

  it('triggers FULL_CHARGE and LOW_BATTERY alerts accurately', () => {
    const fullDevice: TrackedDeviceVitals = {
      id: 'phone',
      name: 'Celular',
      kind: 'phone',
      level: 100,
      isCharging: true,
      timeToFullMin: 0,
      timeToEmptyMin: null,
      updatedAt: new Date().toISOString(),
    };
    expect(service.evaluateAlert(fullDevice)?.code).toBe('FULL_CHARGE');

    const lowDevice: TrackedDeviceVitals = {
      id: 'watch',
      name: 'Reloj',
      kind: 'watch',
      level: 14,
      isCharging: false,
      timeToFullMin: null,
      timeToEmptyMin: 12,
      updatedAt: new Date().toISOString(),
    };
    expect(service.evaluateAlert(lowDevice)?.code).toBe('LOW_BATTERY');
  });

  it('formats durations cleanly and builds a valid real-time map URL', () => {
    expect(service.formatDuration(24)).toBe('24 min');
    expect(service.formatDuration(135)).toBe('2 h 15 min');
    expect(service.buildMapUrl(19.4326, -99.1332)).toBe(
      'https://www.google.com/maps/search/?api=1&query=19.4326,-99.1332'
    );
  });
});
