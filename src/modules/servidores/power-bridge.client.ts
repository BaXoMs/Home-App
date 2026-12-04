export interface PowerBridgeStatus {
  online: boolean;
  proxmoxReachable: boolean;
  proxmoxNode: string;
  rpiNode: string;
  ecoMode: string;
  ecoSchedule: string;
  pausedCount: number;
  pausedContainers: string[];
  hostVitals?: {
    cpuPercent: number;
    ramUsedGb: number;
    ramTotalGb: number;
    diskPercent: number;
    diskAvailGb: number;
    tempC: number;
  };
}

export class PowerBridgeClient {
  private token: string | null = null;

  getBaseUrl(networkMode: 'LAN' | 'Tailscale'): string {
    if (typeof window !== 'undefined' && window.location?.port === '3005') {
      return '';
    }
    const host = networkMode === 'Tailscale' ? '100.120.34.14' : '192.168.0.200';
    return `http://${host}:3006`;
  }

  setSessionToken(token: string | null) {
    this.token = token;
  }

  async fetchStatus(networkMode: 'LAN' | 'Tailscale'): Promise<PowerBridgeStatus> {
    const baseUrl = this.getBaseUrl(networkMode);
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(`${baseUrl}/api/power/status`, {
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      let pausedContainers: string[] = [];
      try {
        const ecoRes = await fetch(`${baseUrl}/api/power/eco/status`);
        if (ecoRes.ok) {
          const ecoData = await ecoRes.json();
          pausedContainers = Array.isArray(ecoData.paused_containers)
            ? ecoData.paused_containers
            : [];
        }
      } catch {
        // Optional eco detail
      }

      return {
        online: true,
        proxmoxReachable: Boolean(data.proxmox_reachable),
        proxmoxNode: String(data.proxmox_node || 'jj'),
        rpiNode: String(data.rpi_node || 'NodeR'),
        ecoMode: String(data.eco?.mode || 'day'),
        ecoSchedule: String(data.eco?.schedule || '23:00 a 11:00'),
        pausedCount: Number(data.eco?.paused_count || pausedContainers.length || 0),
        pausedContainers,
        hostVitals: data.host_vitals
          ? {
              cpuPercent: Number(data.host_vitals.cpu_percent ?? 0),
              ramUsedGb: Number(data.host_vitals.ram_used_gb ?? 0),
              ramTotalGb: Number(data.host_vitals.ram_total_gb ?? 3.7),
              diskPercent: Number(data.host_vitals.disk_percent ?? 0),
              diskAvailGb: Number(data.host_vitals.disk_avail_gb ?? 0),
              tempC: Number(data.host_vitals.temp_c ?? 0),
            }
          : undefined,
      };
    } catch {
      return {
        online: false,
        proxmoxReachable: false,
        proxmoxNode: 'jj',
        rpiNode: 'NodeR',
        ecoMode: 'day',
        ecoSchedule: '23:00 a 11:00',
        pausedCount: 0,
        pausedContainers: [],
      };
    }
  }

  async login(
    networkMode: 'LAN' | 'Tailscale',
    username: string,
    password: string
  ): Promise<{ success: boolean; message: string; username?: string; role?: string }> {
    const baseUrl = this.getBaseUrl(networkMode);
    try {
      const res = await fetch(`${baseUrl}/api/power/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        return { success: false, message: data.error || `HTTP ${res.status}` };
      }
      this.token = data.token;
      return {
        success: true,
        message: data.message || `Sesión activa como ${data.username}`,
        username: data.username,
        role: data.role,
      };
    } catch {
      return {
        success: false,
        message: 'No se pudo conectar a Power Bridge (:3006) en esta red.',
      };
    }
  }

  async controlVm(
    networkMode: 'LAN' | 'Tailscale',
    vmid: number,
    type: 'LXC' | 'QEMU',
    action: 'start' | 'stop'
  ): Promise<{ success: boolean; message: string }> {
    const baseUrl = this.getBaseUrl(networkMode);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const res = await fetch(`${baseUrl}/api/power/vm/${action}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ vmid, type: type.toLowerCase() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          message:
            data.error ||
            'Iniciá sesión como BaXoMs para encender/apagar VMs en Proxmox.',
        };
      }
      return {
        success: true,
        message:
          data.message ||
          `Orden ${action.toUpperCase()} enviada a ${type} ${vmid}.`,
      };
    } catch {
      return {
        success: false,
        message: `Power Bridge (${baseUrl}) no responde desde este dispositivo.`,
      };
    }
  }
}

export const powerBridgeClient = new PowerBridgeClient();
