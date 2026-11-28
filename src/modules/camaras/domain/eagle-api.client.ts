import { loadPersistedState, savePersistedState } from '../../../shared/storage/local-store';

export type CameraType = 'ptz' | 'fixed' | 'panoramic';
export type PTZDirection = 'up' | 'down' | 'left' | 'right' | 'stop';

export interface CameraTelemetryCounts {
  persons: number;
  dogs: number;
  cats: number;
  vehicles: number;
  total: number;
  summary_text?: string;
}

export interface CriticalZoneSummary {
  configured: boolean;
  kind?: 'line' | 'box' | null;
  name?: string | null;
  points: number[][];
  updatedBy?: string | null;
}

export interface EagleCamera {
  id: string;
  name: string;
  type: CameraType;
  location: string;
  resolution: string;
  supportsPtz: boolean;
  supportsPatrol: boolean;
  supportsAudio: boolean;
  presets: string[];
  online: boolean;
  ruleLabel: string;
  snapshotUrl?: string;
  counts?: CameraTelemetryCounts;
  criticalZone?: CriticalZoneSummary;
}

export interface EagleAlert {
  id: string;
  cameraName: string;
  label: string;
  category: 'persona' | 'mascota' | 'vehiculo' | 'sistema';
  timestamp: string;
  confidence?: number;
  snapshotUrl?: string;
}

export interface PTZCommandPayload {
  action:
    | 'move'
    | 'step_move'
    | 'stop'
    | 'zoom_in'
    | 'zoom_out'
    | 'patrol'
    | 'home'
    | 'set_home'
    | 'preset';
  direction?: PTZDirection;
  presetName?: string;
  speed?: number;
  step_duration?: number;
}

export function canExecutePTZ(cam: EagleCamera): boolean {
  return cam.type === 'ptz' && cam.supportsPtz;
}

export function canListenAudio(cam: EagleCamera): boolean {
  if (cam.id.toLowerCase().startsWith('dvr')) return false;
  return cam.supportsAudio || cam.type === 'ptz';
}

export function getCameraAspectRatio(cam: EagleCamera): number {
  if (cam.id.toLowerCase().includes('yi_iot')) return 16 / 9;
  if (cam.type === 'ptz' || cam.id.toLowerCase().includes('wonsdar')) return 640 / 720;
  return 16 / 9;
}

export function validatePTZCommand(
  cam: EagleCamera,
  cmd: PTZCommandPayload
): { valid: boolean; reason?: string } {
  if (!canExecutePTZ(cam) && ['move', 'step_move', 'patrol', 'home', 'set_home'].includes(cmd.action)) {
    return {
      valid: false,
      reason: `La cámara ${cam.name} es fija y no cuenta con motor PTZ 360°.`,
    };
  }
  if (cmd.action === 'patrol' && !cam.supportsPatrol) {
    return {
      valid: false,
      reason: `${cam.name} no tiene patrullaje automático habilitado.`,
    };
  }
  if (cmd.action === 'preset' && (!cmd.presetName || !cam.presets.includes(cmd.presetName))) {
    return {
      valid: false,
      reason: `Preset "${cmd.presetName || ''}" no registrado en ${cam.name}.`,
    };
  }
  return { valid: true };
}

export const FALLBACK_EAGLE_CAMERAS: EagleCamera[] = [
  {
    id: 'cam_wonsdar_balcon',
    name: 'Balcón 360° PTZ',
    type: 'ptz',
    location: 'Exterior · Wonsdar Dual-Lens',
    resolution: '6 MP · Dual 640×720',
    supportsPtz: true,
    supportsPatrol: true,
    supportsAudio: true,
    presets: ['Home', 'Entrada', 'Calle'],
    online: true,
    ruleLabel: 'Patrullaje 5m · Home #1',
    counts: { persons: 0, dogs: 0, cats: 0, vehicles: 0, total: 0 },
  },
  {
    id: 'cam_wonsdar_calle_paty',
    name: 'Calle Paty 360°',
    type: 'ptz',
    location: 'Exterior · Wonsdar Dual-Lens',
    resolution: '6 MP · LineZone Vereda',
    supportsPtz: true,
    supportsPatrol: true,
    supportsAudio: true,
    presets: ['Home', 'Vereda', 'Esquina'],
    online: true,
    ruleLabel: 'Acceso Vereda (y=0.38)',
    counts: { persons: 1, dogs: 0, cats: 0, vehicles: 1, total: 2 },
    criticalZone: {
      configured: true,
      kind: 'line',
      name: 'Acceso Vereda',
      points: [[0.08, 0.38], [0.92, 0.38]],
    },
  },
  {
    id: 'dvr_cam3',
    name: 'Patio DVR Ch3',
    type: 'fixed',
    location: 'Patio · Tseye Ethernet',
    resolution: '1080p HD',
    supportsPtz: false,
    supportsPatrol: false,
    supportsAudio: false,
    presets: [],
    online: true,
    ruleLabel: 'Tracking Mascotas',
    counts: { persons: 0, dogs: 1, cats: 0, vehicles: 0, total: 1 },
  },
  {
    id: 'cam_yi_iot',
    name: 'Interior Cuarto',
    type: 'fixed',
    location: 'Interior · YI Hack RTSP',
    resolution: '720p HD · Audio',
    supportsPtz: false,
    supportsPatrol: false,
    supportsAudio: true,
    presets: [],
    online: true,
    ruleLabel: 'Stream continuo OK',
    counts: { persons: 0, dogs: 0, cats: 0, vehicles: 0, total: 0 },
  },
  {
    id: 'dvr_cam2',
    name: 'Garage DVR Ch2',
    type: 'fixed',
    location: 'Cochera · Tseye Ethernet',
    resolution: '1080p HD · LPR',
    supportsPtz: false,
    supportsPatrol: false,
    supportsAudio: false,
    presets: [],
    online: true,
    ruleLabel: 'LineZone Portón (y=0.65)',
    counts: { persons: 0, dogs: 0, cats: 0, vehicles: 1, total: 1 },
    criticalZone: {
      configured: true,
      kind: 'line',
      name: 'Portón Garage',
      points: [[0.1, 0.65], [0.9, 0.65]],
    },
  },
  {
    id: 'dvr_cam1',
    name: 'Azotea DVR Ch1',
    type: 'fixed',
    location: 'Perímetro Superior',
    resolution: '1080p HD',
    supportsPtz: false,
    supportsPatrol: false,
    supportsAudio: false,
    presets: [],
    online: true,
    ruleLabel: 'PolygonZone #1',
    counts: { persons: 0, dogs: 0, cats: 0, vehicles: 0, total: 0 },
  },
  {
    id: 'dvr_cam4',
    name: 'Pasillo DVR Ch4',
    type: 'fixed',
    location: 'Interior · Tseye',
    resolution: '1080p HD',
    supportsPtz: false,
    supportsPatrol: false,
    supportsAudio: false,
    presets: [],
    online: true,
    ruleLabel: 'Snapshot HD Alertas',
    counts: { persons: 0, dogs: 0, cats: 0, vehicles: 0, total: 0 },
  },
];

export const FALLBACK_EAGLE_ALERTS: EagleAlert[] = [
  {
    id: 'al-1',
    cameraName: 'Patio DVR Ch3',
    label: 'Mascota reconocida (Anti-perro-agachado activo)',
    category: 'mascota',
    timestamp: '11:42',
    confidence: 0.91,
  },
  {
    id: 'al-2',
    cameraName: 'Calle Paty 360°',
    label: 'Residente conocido identificado (SFace 128D)',
    category: 'persona',
    timestamp: '10:15',
    confidence: 0.94,
  },
  {
    id: 'al-3',
    cameraName: 'Garage DVR Ch2',
    label: 'Vehículo en Portón Garage (LPR ONNX)',
    category: 'vehiculo',
    timestamp: '09:50',
    confidence: 0.88,
  },
];

const EAGLE_TOKEN_KEY = '@homeapp_eagle_jwt_v1';

export class EagleApiClient {
  private token: string | null = loadPersistedState<string | null>(EAGLE_TOKEN_KEY, null);

  getBaseUrl(networkMode: 'LAN' | 'Tailscale'): string {
    if (typeof window !== 'undefined' && window.location?.port === '3005') {
      return '';
    }
    const host = networkMode === 'Tailscale' ? '100.120.34.14' : '192.168.0.200';
    return `http://${host}:8000`;
  }

  getToken(): string | null {
    return this.token;
  }

  clearToken(): void {
    this.token = null;
    savePersistedState(EAGLE_TOKEN_KEY, null);
  }

  buildSnapshotUrl(networkMode: 'LAN' | 'Tailscale', cameraId: string, tick?: number): string {
    const base = this.getBaseUrl(networkMode);
    const params = [];
    if (this.token) params.push(`token=${encodeURIComponent(this.token)}`);
    params.push(`t=${tick ?? Date.now()}`);
    return `${base}/api/v1/cameras/${cameraId}/snapshot?${params.join('&')}`;
  }

  async login(
    networkMode: 'LAN' | 'Tailscale',
    username: string,
    pin: string
  ): Promise<{ success: boolean; message: string }> {
    const base = this.getBaseUrl(networkMode);
    try {
      const res = await fetch(`${base}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, pin }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.token) {
        return { success: false, message: data.error || `HTTP ${res.status}` };
      }
      this.token = String(data.token);
      savePersistedState(EAGLE_TOKEN_KEY, this.token);
      return { success: true, message: `JWT Eagle Monitor enlazado (${username})` };
    } catch {
      return {
        success: false,
        message: `No se pudo contactar a Eagle Detector (${base}).`,
      };
    }
  }

  async fetchCameras(networkMode: 'LAN' | 'Tailscale', tick?: number): Promise<{
    live: boolean;
    cameras: EagleCamera[];
  }> {
    if (!this.token) {
      return { live: false, cameras: FALLBACK_EAGLE_CAMERAS };
    }
    const base = this.getBaseUrl(networkMode);
    try {
      const res = await fetch(`${base}/api/v1/cameras`, {
        headers: { Authorization: `Bearer ${this.token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const apiCams: any[] = await res.json();
      const mapped: EagleCamera[] = apiCams.map((c) => {
        const id = String(c.id);
        const isPtz = c.type === 'ptz' || Boolean(c.supportsPtz || c.ptz);
        return {
          id,
          name: String(c.name || id),
          type: isPtz ? 'ptz' : 'fixed',
          location: String(c.location || c.locationType || 'NodeR RTSP'),
          resolution: String(c.resolution || 'HD'),
          supportsPtz: isPtz,
          supportsPatrol: isPtz,
          supportsAudio: !id.startsWith('dvr'),
          presets: Array.isArray(c.presets) && c.presets.length ? c.presets : isPtz ? ['Home', 'Entrada'] : [],
          online: c.status !== 'offline',
          ruleLabel: String(c.criticalZone?.name || 'IA Activa'),
          snapshotUrl: this.buildSnapshotUrl(networkMode, id, tick),
          counts: c.counts,
          criticalZone: c.criticalZone,
        };
      });
      return {
        live: true,
        cameras: mapped.length ? mapped : FALLBACK_EAGLE_CAMERAS,
      };
    } catch {
      return { live: false, cameras: FALLBACK_EAGLE_CAMERAS };
    }
  }

  async fetchAlerts(networkMode: 'LAN' | 'Tailscale'): Promise<EagleAlert[]> {
    if (!this.token) return FALLBACK_EAGLE_ALERTS;
    const base = this.getBaseUrl(networkMode);
    try {
      const res = await fetch(`${base}/api/v1/alerts`, {
        headers: { Authorization: `Bearer ${this.token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list: any[] = await res.json();
      if (!Array.isArray(list) || list.length === 0) return FALLBACK_EAGLE_ALERTS;
      return list.slice(0, 18).map((a, i) => {
        const rawSnap = a.snapshotUrl
          ? a.snapshotUrl.startsWith('/')
            ? `${base}${a.snapshotUrl}`
            : a.snapshotUrl
          : undefined;
        return {
          id: String(a.id || `al-${i}`),
          cameraName: String(a.cameraName || a.camera_id || 'Cámara'),
          label: String(a.message || a.type || 'Evento detectado'),
          category: /perro|gato|mascota|pet/i.test(String(a.type || a.message))
            ? 'mascota'
            : /auto|placa|vehic/i.test(String(a.type || a.message))
            ? 'vehiculo'
            : 'persona',
          timestamp: String(a.timestamp || 'Reciente').slice(11, 16) || 'Reciente',
          confidence: typeof a.confidence === 'number' ? a.confidence : undefined,
          snapshotUrl: rawSnap && this.token ? `${rawSnap}${rawSnap.includes('?') ? '&' : '?'}token=${encodeURIComponent(this.token)}` : rawSnap,
        };
      });
    } catch {
      return FALLBACK_EAGLE_ALERTS;
    }
  }

  async sendPtz(
    networkMode: 'LAN' | 'Tailscale',
    camera: EagleCamera,
    payload: PTZCommandPayload
  ): Promise<{ success: boolean; message: string }> {
    const check = validatePTZCommand(camera, payload);
    if (!check.valid) {
      return { success: false, message: check.reason || 'Comando PTZ no permitido.' };
    }
    const base = this.getBaseUrl(networkMode);
    if (!this.token) {
      return {
        success: false,
        message: 'Enlazá tu PIN en "Conexión NodeR" para mover PTZ real.',
      };
    }
    try {
      const res = await fetch(`${base}/api/v1/cameras/${camera.id}/ptz`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.token}`,
        },
        body: JSON.stringify({ cameraId: camera.id, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      return {
        success: true,
        message: data.message || `PTZ ${payload.action} ejecutado en ${camera.name}`,
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Error enviando comando PTZ a NodeR :8000',
      };
    }
  }

  async saveCameraZone(
    networkMode: 'LAN' | 'Tailscale',
    cameraId: string,
    params: { kind: 'line' | 'box'; name: string; points: number[][]; updatedBy: string }
  ): Promise<{ success: boolean; message: string }> {
    const base = this.getBaseUrl(networkMode);
    if (!this.token) {
      return { success: false, message: 'Iniciá sesión JWT en NodeR para guardar zonas críticas.' };
    }
    try {
      const res = await fetch(`${base}/api/v1/cameras/${cameraId}/zones`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.token}`,
        },
        body: JSON.stringify({
          kind: params.kind,
          name: params.name,
          points: params.points,
          source: 'Home-App',
          updated_by: params.updatedBy,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { success: true, message: `Zona "${params.name}" guardada en ${cameraId}.` };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Error guardando zona crítica.' };
    }
  }

  async deleteCameraZone(
    networkMode: 'LAN' | 'Tailscale',
    cameraId: string
  ): Promise<{ success: boolean; message: string }> {
    const base = this.getBaseUrl(networkMode);
    if (!this.token) {
      return { success: false, message: 'Iniciá sesión JWT en NodeR para eliminar zonas.' };
    }
    try {
      const res = await fetch(`${base}/api/v1/cameras/${cameraId}/zones`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${this.token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { success: true, message: `Zona crítica eliminada de ${cameraId}.` };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Error eliminando zona.' };
    }
  }
}

export const eagleApiClient = new EagleApiClient();
