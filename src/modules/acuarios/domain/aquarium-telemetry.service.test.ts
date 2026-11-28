import { AquariumTelemetryService } from './aquarium-telemetry.service';

describe('AquariumTelemetryService', () => {
  const service = new AquariumTelemetryService();

  it('evaluates optimal vs low/high critical water temperatures for ESP32 sensor', () => {
    expect(service.evaluateTemperature(25.4, 24.5, 26.5)).toBe('OPTIMO');
    expect(service.evaluateTemperature(22.9, 24.5, 26.5)).toBe('BAJA_CRITICA');
    expect(service.evaluateTemperature(27.8, 24.5, 26.5)).toBe('ALTA_CRITICA');
  });

  it('applies heater hysteresis deadband to prevent relay chatter on ESP32', () => {
    // Below target - 0.4 -> turns ON
    expect(service.computeAutoHeaterState(24.9, 25.5, false)).toBe(true);
    // Inside deadband (25.4 when target is 25.5): keeps previous ON state until >= 25.7
    expect(service.computeAutoHeaterState(25.4, 25.5, true)).toBe(true);
    // Reaches target + 0.2 -> turns OFF
    expect(service.computeAutoHeaterState(25.7, 25.5, true)).toBe(false);
  });

  it('evaluates automatic LED lamp photoperiod schedule accurately', () => {
    expect(service.isPhotoperiodActive(15, 14, 22)).toBe(true);
    expect(service.isPhotoperiodActive(23, 14, 22)).toBe(false);
  });

  it('generates an actionable Telegram alert when temperature breaches safe bounds', () => {
    const alert = service.buildTelegramAlert({
      tankName: 'Acuario Principal',
      currentTempC: 22.4,
      minIdealC: 24.5,
      maxIdealC: 26.5,
      heaterOn: true,
      esp32Online: true,
    });
    expect(alert).not.toBeNull();
    expect(alert).toContain('22.4°C');
    expect(alert).toContain('Acuario Principal');
  });
});
