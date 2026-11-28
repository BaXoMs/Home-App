export type ThermalStatus = 'BAJA_CRITICA' | 'OPTIMO' | 'ALTA_CRITICA';

export interface AquariumAlertCheck {
  tankName: string;
  currentTempC: number;
  minIdealC: number;
  maxIdealC: number;
  heaterOn: boolean;
  esp32Online: boolean;
}

export class AquariumTelemetryService {
  evaluateTemperature(currentC: number, minIdealC: number, maxIdealC: number): ThermalStatus {
    if (currentC < minIdealC - 0.5) return 'BAJA_CRITICA';
    if (currentC > maxIdealC + 0.5) return 'ALTA_CRITICA';
    return 'OPTIMO';
  }

  /**
   * Hysteresis deadband prevents ESP32 relay from toggling rapidly around targetC.
   * Turns ON below (targetC - 0.4°C) and turns OFF at or above (targetC + 0.2°C).
   */
  computeAutoHeaterState(currentC: number, targetC: number, currentlyOn: boolean): boolean {
    if (currentC <= targetC - 0.4) return true;
    if (currentC >= targetC + 0.2) return false;
    return currentlyOn;
  }

  isPhotoperiodActive(currentHour24: number, startHour24: number, endHour24: number): boolean {
    if (startHour24 <= endHour24) {
      return currentHour24 >= startHour24 && currentHour24 < endHour24;
    }
    return currentHour24 >= startHour24 || currentHour24 < endHour24;
  }

  buildTelegramAlert(input: AquariumAlertCheck): string | null {
    if (!input.esp32Online) {
      return `⚠️ ${input.tankName}: Sin respuesta del módulo ESP32 en los últimos 5 min. Verificá alimentación o Wi-Fi.`;
    }

    const status = this.evaluateTemperature(input.currentTempC, input.minIdealC, input.maxIdealC);
    if (status === 'BAJA_CRITICA') {
      return `🚨 ALERTA TÉRMICA (${input.tankName}): Agua en ${input.currentTempC.toFixed(1)}°C (debajo del ideal ${input.minIdealC}°C). Calentador: ${input.heaterOn ? 'ENCENDIDO' : 'REVISAR RELÉ'}.`;
    }
    if (status === 'ALTA_CRITICA') {
      return `🚨 ALERTA TÉRMICA (${input.tankName}): Agua elevada en ${input.currentTempC.toFixed(1)}°C (máx ideal ${input.maxIdealC}°C). Calentador cortado por seguridad.`;
    }
    return null;
  }
}
