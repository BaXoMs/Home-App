import { HomeUser } from '../../modules/metas/domain/shared-goals.service';

export interface HomeAuthSession {
  token: string;
  user: HomeUser;
  email: string;
  picture?: string;
  mode: 'google' | 'local';
}

export interface HomeAuthConfig {
  googleClientId: string;
  googleConfigured: boolean;
  allowedUsers: HomeUser[];
  allowLocalQuickAuth: boolean;
  configuredEmailsCount: number;
}

export type SmartBrand =
  | 'cozylife'
  | 'lloyds_smart'
  | 'tecnolite'
  | 'tuya_switch'
  | 'other';

export interface RealSmartDevice {
  id: string;
  name: string;
  room: string;
  brand: SmartBrand;
  kind: 'light' | 'plug' | 'switch';
  ip: string;
  deviceId: string;
  hasLocalKey: boolean;
  protocolVersion: string;
  isOn: boolean;
  brightness: number;
  updatedAt?: string;
}

export class HomeHubClient {
  getBaseUrl(networkMode: 'LAN' | 'Tailscale'): string {
    if (typeof window !== 'undefined' && window.location?.port === '3005') {
      return '';
    }
    const host = networkMode === 'Tailscale' ? '100.120.34.14' : '192.168.0.200';
    return `http://${host}:3006`;
  }

  private headers(token?: string): Record<string, string> {
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) h['X-Home-Token'] = token;
    return h;
  }

  async fetchAuthConfig(networkMode: 'LAN' | 'Tailscale'): Promise<HomeAuthConfig> {
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/auth/config`);
      if (!res.ok) throw new Error();
      return (await res.json()) as HomeAuthConfig;
    } catch {
      return {
        googleClientId: '',
        googleConfigured: false,
        allowedUsers: ['Mayetezi', 'Sebastián'],
        allowLocalQuickAuth: true,
        configuredEmailsCount: 0,
      };
    }
  }

  async loginWithGoogle(
    networkMode: 'LAN' | 'Tailscale',
    accessToken: string,
    idToken?: string
  ): Promise<{ success: boolean; session?: HomeAuthSession; error?: string }> {
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/auth/google`, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify({ accessToken, idToken: idToken || '' }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'No autorizado.' };
      }
      return {
        success: true,
        session: {
          token: data.token,
          user: data.user as HomeUser,
          email: data.email || '',
          picture: data.picture || '',
          mode: 'google',
        },
      };
    } catch {
      return {
        success: false,
        error: 'No se pudo conectar con NodeR (:3006). Revisá tu red o Tailscale.',
      };
    }
  }

  async loginLocalQuick(
    networkMode: 'LAN' | 'Tailscale',
    user: HomeUser
  ): Promise<{ success: boolean; session?: HomeAuthSession; error?: string }> {
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/auth/local`, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify({ user }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'No se pudo iniciar sesión.' };
      }
      return {
        success: true,
        session: {
          token: data.token,
          user: data.user as HomeUser,
          email: '',
          mode: 'local',
        },
      };
    } catch {
      // Offline fallback so user can still enter the app locally
      return {
        success: true,
        session: {
          token: '',
          user,
          email: '',
          mode: 'local',
        },
      };
    }
  }

  async configureGoogleAuth(
    networkMode: 'LAN' | 'Tailscale',
    token: string,
    payload: {
      googleClientId: string;
      mayeteziEmail: string;
      sebastianEmail: string;
      allowLocalQuickAuth: boolean;
    }
  ): Promise<{ success: boolean; message: string }> {
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/auth/configure`, {
        method: 'POST',
        headers: this.headers(token),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      return {
        success: res.ok && Boolean(data.success),
        message: data.message || data.error || 'Error guardando configuración.',
      };
    } catch {
      return { success: false, message: 'No se pudo conectar con NodeR.' };
    }
  }

  // --- SHARED STATE (Metas, Plantas, Acuario, Recetas, Mantenimiento, Actividad) ---
  async fetchSharedState(
    networkMode: 'LAN' | 'Tailscale',
    token: string
  ): Promise<Record<string, any> | null> {
    if (!token) return null;
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/sync/shared`, {
        headers: this.headers(token),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.shared || {};
    } catch {
      return null;
    }
  }

  async pushSharedState(
    networkMode: 'LAN' | 'Tailscale',
    token: string,
    key: string,
    value: unknown
  ): Promise<boolean> {
    if (!token) return false;
    try {
      const res = await fetch(
        `${this.getBaseUrl(networkMode)}/api/home/sync/shared/${encodeURIComponent(key)}`,
        {
          method: 'POST',
          headers: this.headers(token),
          body: JSON.stringify({ value }),
        }
      );
      return res.ok;
    } catch {
      return false;
    }
  }

  // --- PRIVATE STATE (Finanzas — STRICTLY ISOLATED PER USER) ---
  async fetchPrivateState(
    networkMode: 'LAN' | 'Tailscale',
    token: string
  ): Promise<Record<string, any> | null> {
    if (!token) return null;
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/sync/private`, {
        headers: this.headers(token),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.private || {};
    } catch {
      return null;
    }
  }

  async pushPrivateState(
    networkMode: 'LAN' | 'Tailscale',
    token: string,
    key: string,
    value: unknown
  ): Promise<boolean> {
    if (!token) return false;
    try {
      const res = await fetch(
        `${this.getBaseUrl(networkMode)}/api/home/sync/private/${encodeURIComponent(key)}`,
        {
          method: 'POST',
          headers: this.headers(token),
          body: JSON.stringify({ value }),
        }
      );
      return res.ok;
    } catch {
      return false;
    }
  }

  // --- REAL DOMÓTICA BRIDGE ---
  async fetchDomoticaDevices(
    networkMode: 'LAN' | 'Tailscale',
    token: string
  ): Promise<RealSmartDevice[] | null> {
    if (!token) return null;
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/domotica/devices`, {
        headers: this.headers(token),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return (data.devices || []) as RealSmartDevice[];
    } catch {
      return null;
    }
  }

  async saveDomoticaDevice(
    networkMode: 'LAN' | 'Tailscale',
    token: string,
    payload: {
      id?: string;
      name: string;
      room: string;
      brand: SmartBrand;
      kind: 'light' | 'plug' | 'switch';
      ip: string;
      deviceId?: string;
      localKey?: string;
      protocolVersion?: string;
    }
  ): Promise<{ success: boolean; device?: RealSmartDevice; error?: string }> {
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/domotica/devices`, {
        method: 'POST',
        headers: this.headers(token),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Error al guardar.' };
      return { success: true, device: data.device as RealSmartDevice };
    } catch {
      return { success: false, error: 'Sin conexión con NodeR.' };
    }
  }

  async deleteDomoticaDevice(
    networkMode: 'LAN' | 'Tailscale',
    token: string,
    id: string
  ): Promise<boolean> {
    try {
      const res = await fetch(
        `${this.getBaseUrl(networkMode)}/api/home/domotica/devices/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: this.headers(token),
        }
      );
      return res.ok;
    } catch {
      return false;
    }
  }

  async sendDomoticaCommand(
    networkMode: 'LAN' | 'Tailscale',
    token: string,
    id: string,
    isOn: boolean,
    brightness?: number
  ): Promise<{ success: boolean; reachable: boolean; message: string; device?: RealSmartDevice }> {
    try {
      const res = await fetch(
        `${this.getBaseUrl(networkMode)}/api/home/domotica/devices/${encodeURIComponent(id)}/command`,
        {
          method: 'POST',
          headers: this.headers(token),
          body: JSON.stringify({ isOn, brightness }),
        }
      );
      const data = await res.json();
      return {
        success: res.ok && Boolean(data.success),
        reachable: Boolean(data.reachable),
        message: data.message || data.error || 'Comando enviado.',
        device: data.device as RealSmartDevice | undefined,
      };
    } catch {
      return {
        success: false,
        reachable: false,
        message: 'Sin conexión con NodeR para controlar el dispositivo.',
      };
    }
  }

  async discoverDomoticaLan(
    networkMode: 'LAN' | 'Tailscale',
    token: string
  ): Promise<Array<{ ip: string; device_id: string; protocol_version: string; brand_hint: string }>> {
    try {
      const res = await fetch(`${this.getBaseUrl(networkMode)}/api/home/domotica/discover`, {
        headers: this.headers(token),
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.discovered || [];
    } catch {
      return [];
    }
  }
}

export const homeHubClient = new HomeHubClient();
