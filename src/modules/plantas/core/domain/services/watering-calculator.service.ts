import { Season, PotType, HydrationStatus } from '../entities/plant.entity';

export interface HydrationStatusResult {
  status: HydrationStatus;
  daysDifference: number;
  label: string;
}

export class WateringCalculator {
  private readonly seasonFactors: Record<Season, number> = {
    PRIMAVERA: 0.8,
    VERANO: 0.8,
    OTONO: 1.0,
    INVIERNO: 1.4,
  };

  private readonly potFactors: Record<PotType, number> = {
    BARRO: 0.85,
    PLASTICO: 1.0,
    CERAMICA: 1.0,
  };

  /**
   * Días entre riegos = round(Días Base * F_estación * F_maceta)
   */
  public calculateInterval(
    baseDays: number,
    season: Season,
    potType: PotType,
    customFactor?: number
  ): number {
    const sFactor = customFactor ?? this.seasonFactors[season];
    const pFactor = this.potFactors[potType] ?? 1.0;

    const rawDays = baseDays * sFactor * pFactor;
    return Math.max(1, Math.round(rawDays));
  }

  public getSeasonFactor(season: Season): number {
    return this.seasonFactors[season] ?? 1.0;
  }

  public getPotFactor(potType: PotType): number {
    return this.potFactors[potType] ?? 1.0;
  }

  public calculateNextWateringDate(lastWateredDate: Date, intervalDays: number): Date {
    const nextDate = new Date(lastWateredDate);
    nextDate.setDate(nextDate.getDate() + intervalDays);
    return nextDate;
  }

  public postponeWatering(currentNextWateringDate: Date, additionalDays: number = 2): Date {
    const postponedDate = new Date(currentNextWateringDate);
    postponedDate.setDate(postponedDate.getDate() + additionalDays);
    return postponedDate;
  }

  /**
   * Clasifica la urgencia de riego comparando fechas por día de calendario (sin interferencia de horas)
   */
  public getHydrationStatus(
    nextWateringDate: Date,
    referenceDate: Date = new Date()
  ): HydrationStatusResult {
    const target = new Date(
      nextWateringDate.getFullYear(),
      nextWateringDate.getMonth(),
      nextWateringDate.getDate()
    );
    const reference = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );

    const diffTime = target.getTime() - reference.getTime();
    const daysDiff = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (daysDiff < 0) {
      return {
        status: 'SEDIENTA',
        daysDifference: daysDiff,
        label: `Atrasada ${Math.abs(daysDiff)}d`,
      };
    }

    if (daysDiff === 0) {
      return {
        status: 'TOCA_HOY',
        daysDifference: 0,
        label: 'Toca hoy',
      };
    }

    return {
      status: 'FELIZ',
      daysDifference: daysDiff,
      label: daysDiff === 1 ? 'Mañana' : `En ${daysDiff} días`,
    };
  }

  /**
   * Etiqueta humana para el log de cuidados y prevenir doble riego
   */
  public getWhoWateredLabel(
    lastWateredBy: string,
    activeUser: string,
    daysAgo: number
  ): string {
    const isCurrentUser = lastWateredBy.toLowerCase() === activeUser.toLowerCase();
    let subject = isCurrentUser ? 'Tú' : (lastWateredBy.toLowerCase() === 'sofi' ? 'Ella' : (lastWateredBy.toLowerCase() === 'alex' ? 'Él' : lastWateredBy));

    if (daysAgo === 0) {
      return `Regó ${subject} hoy`;
    }

    return `Regó ${subject} hace ${daysAgo}d`;
  }
}
