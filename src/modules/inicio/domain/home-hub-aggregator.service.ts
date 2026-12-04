import { AppSectionId } from '../../../shared/layout/responsive-layout.service';
import { WARM_THEME } from '../../../shared/theme/warm-theme';
import { ThermalStatus } from '../../acuarios/domain/aquarium-telemetry.service';

export interface HomeSnapshotInput {
  plants: { sedientas: number; tocaHoy: number; felices: number };
  aquarium: { tempC: number; lampOn: boolean; heaterOn: boolean; status: ThermalStatus };
  servers: { rpiOnline: boolean; proxmoxEcoMode: boolean; activeServices: number; totalServices: number };
  domotica: { activeLights: number; activeScene: string };
  finanzas: { budgetUsedPercent: number; availableAmount: number; nextDueLabel: string };
  recetas: { featuredRecipe: string; pausedForUpdates: boolean };
  mantenimiento: { nextTaskTitle: string; assignedTo: 'Mayetezi' | 'Sebastián'; pendingCount: number };
  camaras: { onlineCameras: number; totalCameras: number; lastEventLabel: string };
}

export interface BentoSectionCardModel {
  sectionId: Exclude<AppSectionId, 'inicio'>;
  title: string;
  headline: string;
  subline: string;
  icon: string;
  accentColor: string;
  softColor: string;
  badgeTone: 'ok' | 'warn' | 'alert' | 'paused';
  badgeLabel: string;
}

export interface SectionUsageEntry {
  sectionId: Exclude<AppSectionId, 'inicio'>;
  interactions: number;
}

export interface UsageAnalyticsSummary {
  totalInteractions: number;
  mostActiveSection: Exclude<AppSectionId, 'inicio'> | null;
  breakdown: Array<{
    sectionId: Exclude<AppSectionId, 'inicio'>;
    interactions: number;
    percentage: number;
  }>;
}

export class HomeHubAggregatorService {
  buildBentoCards(snapshot: HomeSnapshotInput): BentoSectionCardModel[] {
    const { plants, aquarium, servers, domotica, finanzas, recetas, mantenimiento, camaras } = snapshot;

    return [
      {
        sectionId: 'plantas',
        title: 'Plantas',
        headline: `${plants.sedientas} Sedienta${plants.sedientas === 1 ? '' : 's'} · ${plants.tocaHoy} Hoy`,
        subline: `${plants.felices} plantas felices en casa`,
        icon: 'leaf',
        accentColor: WARM_THEME.colors.plantas,
        softColor: WARM_THEME.colors.plantasSoft,
        badgeTone: plants.sedientas > 0 ? 'alert' : plants.tocaHoy > 0 ? 'warn' : 'ok',
        badgeLabel: plants.sedientas > 0 ? 'Regar hoy' : 'Al día',
      },
      {
        sectionId: 'acuarios',
        title: 'Acuario ESP32',
        headline: `${aquarium.tempC.toFixed(1)}°C · Luz ${aquarium.lampOn ? 'ON' : 'OFF'}`,
        subline: `Calentador ${aquarium.heaterOn ? 'Activo' : 'Auto'} · Telegram activo`,
        icon: 'water',
        accentColor: WARM_THEME.colors.acuarios,
        softColor: WARM_THEME.colors.acuariosSoft,
        badgeTone: aquarium.status === 'OPTIMO' ? 'ok' : 'alert',
        badgeLabel: aquarium.status === 'OPTIMO' ? 'Óptimo' : 'Alerta temp',
      },
      {
        sectionId: 'servidores',
        title: 'Servidores',
        headline: `NodeR ${servers.rpiOnline ? 'OK' : 'Off'} · Proxmox ${servers.proxmoxEcoMode ? 'Eco' : 'ON'}`,
        subline: `${servers.activeServices}/${servers.totalServices} servicios activos en red`,
        icon: 'server',
        accentColor: WARM_THEME.colors.servidores,
        softColor: WARM_THEME.colors.servidoresSoft,
        badgeTone: servers.rpiOnline ? 'ok' : 'alert',
        badgeLabel: 'LAN / Tailscale',
      },
      {
        sectionId: 'domotica',
        title: 'Domótica',
        headline: `${domotica.activeLights} luces encendidas`,
        subline: `Escena: ${domotica.activeScene}`,
        icon: 'bulb',
        accentColor: WARM_THEME.colors.domotica,
        softColor: WARM_THEME.colors.domoticaSoft,
        badgeTone: 'ok',
        badgeLabel: 'Control rápido',
      },
      {
        sectionId: 'finanzas',
        title: 'Finanzas',
        headline: `${finanzas.budgetUsedPercent}% presupuesto mes`,
        subline: `Disponible $${finanzas.availableAmount.toLocaleString('es-MX')} · ${finanzas.nextDueLabel}`,
        icon: 'wallet',
        accentColor: WARM_THEME.colors.finanzas,
        softColor: WARM_THEME.colors.finanzasSoft,
        badgeTone: finanzas.budgetUsedPercent > 85 ? 'warn' : 'ok',
        badgeLabel: 'Mayetezi & Sebastián',
      },
      {
        sectionId: 'recetas',
        title: 'Recetas',
        headline: `${recetas.featuredRecipe}${recetas.pausedForUpdates ? ' · En pausa' : ''}`,
        subline: 'Recetario disponible en modo lectura',
        icon: 'restaurant',
        accentColor: WARM_THEME.colors.recetas,
        softColor: WARM_THEME.colors.recetasSoft,
        badgeTone: 'paused',
        badgeLabel: 'En pausa',
      },
      {
        sectionId: 'mantenimiento',
        title: 'Tareas Hogar',
        headline: `${mantenimiento.nextTaskTitle} · ${mantenimiento.assignedTo}`,
        subline: `${mantenimiento.pendingCount} mantenimiento(s) esta semana`,
        icon: 'construct',
        accentColor: WARM_THEME.colors.mantenimiento,
        softColor: WARM_THEME.colors.mantenimientoSoft,
        badgeTone: mantenimiento.pendingCount > 2 ? 'warn' : 'ok',
        badgeLabel: `Turno ${mantenimiento.assignedTo}`,
      },
      {
        sectionId: 'camaras',
        title: 'Cámaras Eagle',
        headline: `${camaras.onlineCameras}/${camaras.totalCameras} Online · ${camaras.lastEventLabel}`,
        subline: 'Motor YOLOv8n + PTZ 360° en NodeR',
        icon: 'videocam',
        accentColor: WARM_THEME.colors.camaras,
        softColor: WARM_THEME.colors.camarasSoft,
        badgeTone: camaras.onlineCameras === camaras.totalCameras ? 'ok' : 'warn',
        badgeLabel: '24/7 IA',
      },
    ];
  }

  computeUsageAnalytics(entries: SectionUsageEntry[]): UsageAnalyticsSummary {
    const totalInteractions = entries.reduce((sum, e) => sum + e.interactions, 0);
    if (totalInteractions === 0) {
      return { totalInteractions: 0, mostActiveSection: null, breakdown: [] };
    }

    const sorted = [...entries].sort((a, b) => b.interactions - a.interactions);
    const breakdown = sorted.map((entry) => ({
      sectionId: entry.sectionId,
      interactions: entry.interactions,
      percentage: Math.round((entry.interactions / totalInteractions) * 100),
    }));

    return {
      totalInteractions,
      mostActiveSection: sorted[0].sectionId,
      breakdown,
    };
  }
}
