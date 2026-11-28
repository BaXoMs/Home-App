import { WARM_THEME } from '../theme/warm-theme';

export type AppSectionId =
  | 'inicio'
  | 'plantas'
  | 'acuarios'
  | 'servidores'
  | 'domotica'
  | 'finanzas'
  | 'recetas'
  | 'mantenimiento'
  | 'camaras';

export type DeviceClass = 'mobile' | 'tablet' | 'tablet_xl';
export type NavigationMode = 'bottom_bar' | 'navigation_rail';

export interface SectionDescriptor {
  id: AppSectionId;
  label: string;
  shortLabel: string;
  icon: string;
  accentColor: string;
  softColor: string;
  isPrimaryMobileTab?: boolean;
  isPausedModule?: boolean;
}

export interface ResponsiveLayoutProfile {
  width: number;
  height: number;
  deviceClass: DeviceClass;
  navigationMode: NavigationMode;
  bentoColumns: 1 | 2 | 3 | 4;
  supportsMasterDetail: boolean;
  contentMaxWidth: number;
  horizontalPadding: number;
}

const OFFICIAL_SECTIONS: SectionDescriptor[] = [
  {
    id: 'inicio',
    label: 'Inicio',
    shortLabel: 'Inicio',
    icon: 'home',
    accentColor: WARM_THEME.colors.primary,
    softColor: WARM_THEME.colors.primarySoft,
    isPrimaryMobileTab: true,
  },
  {
    id: 'plantas',
    label: 'Plantas',
    shortLabel: 'Plantas',
    icon: 'leaf',
    accentColor: WARM_THEME.colors.plantas,
    softColor: WARM_THEME.colors.plantasSoft,
    isPrimaryMobileTab: true,
  },
  {
    id: 'acuarios',
    label: 'Acuarios',
    shortLabel: 'Acuarios',
    icon: 'water',
    accentColor: WARM_THEME.colors.acuarios,
    softColor: WARM_THEME.colors.acuariosSoft,
    isPrimaryMobileTab: true,
  },
  {
    id: 'servidores',
    label: 'Servidores',
    shortLabel: 'Servidores',
    icon: 'server',
    accentColor: WARM_THEME.colors.servidores,
    softColor: WARM_THEME.colors.servidoresSoft,
  },
  {
    id: 'domotica',
    label: 'Domótica',
    shortLabel: 'Domótica',
    icon: 'bulb',
    accentColor: WARM_THEME.colors.domotica,
    softColor: WARM_THEME.colors.domoticaSoft,
    isPrimaryMobileTab: true,
  },
  {
    id: 'finanzas',
    label: 'Finanzas',
    shortLabel: 'Finanzas',
    icon: 'wallet',
    accentColor: WARM_THEME.colors.finanzas,
    softColor: WARM_THEME.colors.finanzasSoft,
  },
  {
    id: 'recetas',
    label: 'Recetas',
    shortLabel: 'Recetas',
    icon: 'restaurant',
    accentColor: WARM_THEME.colors.recetas,
    softColor: WARM_THEME.colors.recetasSoft,
    isPausedModule: true,
  },
  {
    id: 'mantenimiento',
    label: 'Mantenimiento',
    shortLabel: 'Tareas',
    icon: 'construct',
    accentColor: WARM_THEME.colors.mantenimiento,
    softColor: WARM_THEME.colors.mantenimientoSoft,
  },
  {
    id: 'camaras',
    label: 'Cámaras Eagle',
    shortLabel: 'Cámaras',
    icon: 'videocam',
    accentColor: WARM_THEME.colors.camaras,
    softColor: WARM_THEME.colors.camarasSoft,
  },
];

export class ResponsiveLayoutService {
  resolveLayout(width: number, height: number): ResponsiveLayoutProfile {
    if (width >= 1100) {
      return {
        width,
        height,
        deviceClass: 'tablet_xl',
        navigationMode: 'navigation_rail',
        bentoColumns: 4,
        supportsMasterDetail: true,
        contentMaxWidth: 1440,
        horizontalPadding: 28,
      };
    }

    if (width >= 768) {
      return {
        width,
        height,
        deviceClass: 'tablet',
        navigationMode: 'navigation_rail',
        bentoColumns: 3,
        supportsMasterDetail: width >= 960,
        contentMaxWidth: 1200,
        horizontalPadding: 22,
      };
    }

    return {
      width,
      height,
      deviceClass: 'mobile',
      navigationMode: 'bottom_bar',
      bentoColumns: width < 350 ? 1 : 2,
      supportsMasterDetail: false,
      contentMaxWidth: 760,
      horizontalPadding: 16,
    };
  }

  getAllSections(): SectionDescriptor[] {
    return OFFICIAL_SECTIONS;
  }

  getMobilePrimarySections(): SectionDescriptor[] {
    return OFFICIAL_SECTIONS.filter((s) => s.isPrimaryMobileTab);
  }

  getSectionById(id: AppSectionId): SectionDescriptor {
    return OFFICIAL_SECTIONS.find((s) => s.id === id) || OFFICIAL_SECTIONS[0];
  }
}
