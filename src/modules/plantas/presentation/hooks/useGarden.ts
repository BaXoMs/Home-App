import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plant, GardenSettings, CareLog, Species, PotType, SunlightType, PlantOwner } from '../../core/domain/entities/plant.entity';
import { AsyncStoragePlantRepository } from '../../infrastructure/db/async-storage-plant.repository';
import { WateringCalculator, HydrationStatusResult } from '../../core/domain/services/watering-calculator.service';
import { WaterPlantUseCase } from '../../core/use-cases/water-plant.use-case';
import { PostponeWateringUseCase } from '../../core/use-cases/postpone-watering.use-case';

const repository = new AsyncStoragePlantRepository();
const calculator = new WateringCalculator();
const waterPlantUseCase = new WaterPlantUseCase(repository, calculator);
const postponeWateringUseCase = new PostponeWateringUseCase(repository);

export interface PlantWithStatus extends Plant {
  statusResult: HydrationStatusResult;
  whoWateredLabel: string;
  potLabel: string;
}

export function useGarden() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [settings, setSettings] = useState<GardenSettings>({
    currentSeason: 'OTONO',
    customSeasonFactor: 1.15,
    activeUser: 'Sofi',
  });
  const [logs, setLogs] = useState<CareLog[]>([]);
  const [catalog, setCatalog] = useState<Species[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [fetchedPlants, fetchedSettings, fetchedLogs, fetchedCatalog] = await Promise.all([
        repository.getAllPlants(),
        repository.getSettings(),
        repository.getCareLogs(),
        repository.getSpeciesCatalog(),
      ]);

      setPlants(fetchedPlants);
      setSettings(fetchedSettings);
      setLogs(fetchedLogs);
      setCatalog(fetchedCatalog);
    } catch (err) {
      console.error('Error cargando datos del jardín:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const plantsWithStatus: PlantWithStatus[] = useMemo(() => {
    const today = new Date();

    return plants.map((plant) => {
      const nextDate = new Date(plant.nextWateringAt);
      const statusResult = calculator.getHydrationStatus(nextDate, today);

      const lastWateredDate = new Date(plant.lastWateredAt);
      const daysSinceLastWatered = Math.max(
        0,
        Math.round((today.getTime() - lastWateredDate.getTime()) / (1000 * 60 * 60 * 24))
      );

      const whoWateredLabel = calculator.getWhoWateredLabel(
        plant.lastWateredBy || 'Alguien',
        settings.activeUser,
        daysSinceLastWatered
      );

      const potLabels: Record<PotType, string> = {
        BARRO: 'Barro',
        PLASTICO: 'Plástico',
        CERAMICA: 'Cerámica',
      };

      return {
        ...plant,
        statusResult,
        whoWateredLabel,
        potLabel: potLabels[plant.potType] || 'Maceta',
      };
    });
  }, [plants, settings.activeUser]);

  const trafficLightCounts = useMemo(() => {
    let sedientas = 0;
    let tocaHoy = 0;
    let felices = 0;

    for (const p of plantsWithStatus) {
      if (p.statusResult.status === 'SEDIENTA') sedientas++;
      else if (p.statusResult.status === 'TOCA_HOY') tocaHoy++;
      else felices++;
    }

    return { sedientas, tocaHoy, felices, total: plants.length };
  }, [plantsWithStatus, plants.length]);

  const prioritizedPlants = useMemo(() => {
    return [...plantsWithStatus].sort((a, b) => {
      const priorityWeight = { SEDIENTA: 0, TOCA_HOY: 1, FELIZ: 2 };
      const weightDiff = priorityWeight[a.statusResult.status] - priorityWeight[b.statusResult.status];
      if (weightDiff !== 0) return weightDiff;
      return a.statusResult.daysDifference - b.statusResult.daysDifference;
    });
  }, [plantsWithStatus]);

  const waterPlant = async (plantId: string, notes?: string) => {
    const updated = await waterPlantUseCase.execute(plantId, settings.activeUser, notes);
    setPlants((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    const updatedLogs = await repository.getCareLogs();
    setLogs(updatedLogs);
  };

  const postponeWatering = async (plantId: string, days: number = 2) => {
    const updated = await postponeWateringUseCase.execute(plantId, settings.activeUser, days);
    setPlants((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    const updatedLogs = await repository.getCareLogs();
    setLogs(updatedLogs);
  };

  const switchActiveUser = async (user: 'Sofi' | 'Alex') => {
    const updatedSettings = await repository.updateSettings({ activeUser: user });
    setSettings(updatedSettings);
  };

  const updateSeason = async (
    season: GardenSettings['currentSeason'],
    customFactor?: number
  ) => {
    const updatedSettings = await repository.updateSettings({
      currentSeason: season,
      customSeasonFactor: customFactor,
    });
    setSettings(updatedSettings);

    const currentPlants = await repository.getAllPlants();
    const recalculated = currentPlants.map((plant) => {
      const interval = calculator.calculateInterval(
        plant.baseWateringDays,
        season,
        plant.potType,
        customFactor
      );
      return {
        ...plant,
        calculatedWateringDays: interval,
      };
    });

    for (const p of recalculated) {
      await repository.savePlant(p);
    }
    setPlants(recalculated);
  };

  const addPlant = async (newPlantData: {
    nickname: string;
    speciesName: string;
    scientificName?: string;
    speciesId?: string;
    roomLocation: string;
    potType: PotType;
    sunlightType: SunlightType;
    baseWateringDays: number;
    owner: PlantOwner;
    notes?: string;
  }) => {
    const now = new Date();
    const interval = calculator.calculateInterval(
      newPlantData.baseWateringDays,
      settings.currentSeason,
      newPlantData.potType,
      settings.customSeasonFactor
    );
    const nextWatering = calculator.calculateNextWateringDate(now, interval);

    const plant: Plant = {
      ...newPlantData,
      id: `p-${Date.now()}`,
      calculatedWateringDays: interval,
      lastWateredAt: now.toISOString(),
      nextWateringAt: nextWatering.toISOString(),
      lastWateredBy: settings.activeUser,
    };

    await repository.savePlant(plant);
    await repository.addCareLog({
      plantId: plant.id,
      actionType: 'RIEGO',
      performedBy: settings.activeUser,
      performedAt: now.toISOString(),
      notes: `¡Bienvenida a casa! Registrada por ${settings.activeUser}.`,
    });

    await refreshData();
  };

  const deletePlant = async (id: string) => {
    await repository.deletePlant(id);
    await refreshData();
  };

  return {
    plants: plantsWithStatus,
    prioritizedPlants,
    settings,
    logs,
    catalog,
    trafficLightCounts,
    isLoading,
    waterPlant,
    postponeWatering,
    switchActiveUser,
    updateSeason,
    addPlant,
    deletePlant,
    refreshData,
    calculator,
  };
}
