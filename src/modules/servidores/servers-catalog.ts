export interface ServerServiceEndpoint {
  id: string;
  name: string;
  node: 'NodeR (Raspberry Pi 4)' | 'Proxmox VE (jj)' | 'Red Local';
  category: 'Red y DNS' | 'Contenedores' | 'Seguridad' | 'Monitoreo';
  lanUrl: string;
  tailscaleUrl: string | null;
  portLabel: string;
  status: 'online' | 'eco' | 'standby';
  description: string;
}

export interface ProxmoxWorkload {
  vmid: number;
  name: string;
  type: 'LXC' | 'QEMU';
  os: string;
  role: string;
  lanEndpoint: string;
  tailscaleEndpoint: string;
  status: 'online' | 'standby' | 'pending';
}

export const INITIAL_SERVER_SERVICES: ServerServiceEndpoint[] = [
  {
    id: 'adguard',
    name: 'AdGuard Home',
    node: 'NodeR (Raspberry Pi 4)',
    category: 'Red y DNS',
    lanUrl: 'http://192.168.0.200:8088',
    tailscaleUrl: 'http://100.120.34.14:8088',
    portLabel: ':8088 · DNS :53',
    status: 'online',
    description: 'Servidor DNS/DHCP perimetral y bloqueo de rastreadores.',
  },
  {
    id: 'npm',
    name: 'Nginx Proxy Manager',
    node: 'NodeR (Raspberry Pi 4)',
    category: 'Red y DNS',
    lanUrl: 'http://192.168.0.200:81',
    tailscaleUrl: 'http://100.120.34.14:81',
    portLabel: ':81 · SSL :443',
    status: 'online',
    description: 'Proxy inverso para dominios locales y certificados SSL.',
  },
  {
    id: 'uptime-kuma',
    name: 'Uptime Kuma',
    node: 'NodeR (Raspberry Pi 4)',
    category: 'Monitoreo',
    lanUrl: 'http://192.168.0.200:3001',
    tailscaleUrl: 'http://100.120.34.14:3001',
    portLabel: ':3001',
    status: 'online',
    description: 'Salud en vivo e historial de disponibilidad de servicios.',
  },
  {
    id: 'vaultwarden',
    name: 'Vaultwarden',
    node: 'NodeR (Raspberry Pi 4)',
    category: 'Seguridad',
    lanUrl: 'http://192.168.0.200:8080',
    tailscaleUrl: 'http://100.120.34.14:8080',
    portLabel: ':8080',
    status: 'online',
    description: 'Bóveda cifrada local compatible con Bitwarden.',
  },
  {
    id: 'portainer',
    name: 'Portainer CE',
    node: 'NodeR (Raspberry Pi 4)',
    category: 'Contenedores',
    lanUrl: 'http://192.168.0.200:9000',
    tailscaleUrl: 'http://100.120.34.14:9000',
    portLabel: ':9000',
    status: 'online',
    description: 'Orquestación visual de contenedores, stacks y volúmenes.',
  },
  {
    id: 'watchtower',
    name: 'Watchtower Auditor',
    node: 'NodeR (Raspberry Pi 4)',
    category: 'Monitoreo',
    lanUrl: 'http://192.168.0.200:9000',
    tailscaleUrl: 'http://100.120.34.14:9000',
    portLabel: 'Monitor-only',
    status: 'online',
    description: 'Auditoría automática de actualizaciones de imágenes Docker.',
  },
  {
    id: 'router-archer',
    name: 'Router TP-Link Archer C50',
    node: 'Red Local',
    category: 'Red y DNS',
    lanUrl: 'http://192.168.0.1',
    tailscaleUrl: null,
    portLabel: ':80 LAN',
    status: 'online',
    description: 'Gateway Wi-Fi y asignaciones estáticas de Red A.',
  },
  {
    id: 'proxmox-ui',
    name: 'Consola Proxmox VE (jj)',
    node: 'Proxmox VE (jj)',
    category: 'Contenedores',
    lanUrl: 'https://192.168.0.104:8006',
    tailscaleUrl: 'https://100.77.123.25:8006',
    portLabel: ':8006 HTTPS',
    status: 'standby',
    description: 'Hipervisor central dedicado a levantamiento de contenedores y VMs.',
  },
];

export const PROXMOX_WORKLOADS: ProxmoxWorkload[] = [
  {
    vmid: 200,
    name: 'coolify',
    type: 'LXC',
    os: 'Debian 12 LXC',
    role: 'Coolify PaaS · n8n (:5678) · PostgreSQL · Redis',
    lanEndpoint: 'http://192.168.0.112:8000',
    tailscaleEndpoint: 'http://100.120.169.85:8000',
    status: 'online',
  },
  {
    vmid: 102,
    name: 'opnsense-lab',
    type: 'QEMU',
    os: 'FreeBSD / OPNsense',
    role: 'Firewall perimetral, IDS/IPS y enrutamiento avanzado',
    lanEndpoint: 'https://192.168.0.102',
    tailscaleEndpoint: 'https://100.77.123.25:8443',
    status: 'standby',
  },
  {
    vmid: 106,
    name: 'Ollama-Qwen',
    type: 'QEMU',
    os: 'Ubuntu 22.04 · GTX 1650S',
    role: 'Inferencia IA local con aceleración GPU (:11434) y Docker-OSX',
    lanEndpoint: 'http://192.168.0.104:11434',
    tailscaleEndpoint: 'http://100.77.123.25:11434',
    status: 'standby',
  },
  {
    vmid: 107,
    name: 'Nessus-Scanner',
    type: 'QEMU',
    os: 'Ubuntu 22.04 LTS',
    role: 'Auditoría de vulnerabilidades Tenable Nessus (:8834)',
    lanEndpoint: 'https://192.168.0.104:8834',
    tailscaleEndpoint: 'https://100.77.123.25:8834',
    status: 'standby',
  },
  {
    vmid: 100,
    name: 'PopOs',
    type: 'QEMU',
    os: 'Pop!_OS 22.04 LTS',
    role: 'Estación de desarrollo Linux con GPU Passthrough',
    lanEndpoint: '192.168.0.104',
    tailscaleEndpoint: '100.77.123.25',
    status: 'standby',
  },
  {
    vmid: 101,
    name: 'Alma-linux',
    type: 'QEMU',
    os: 'AlmaLinux 9 Enterprise',
    role: 'Laboratorio RHEL Enterprise',
    lanEndpoint: '192.168.0.104',
    tailscaleEndpoint: '100.77.123.25',
    status: 'pending',
  },
  {
    vmid: 103,
    name: 'kali-lab',
    type: 'QEMU',
    os: 'Kali Linux Rolling',
    role: 'Laboratorio de seguridad ofensiva y pentesting',
    lanEndpoint: '192.168.0.104',
    tailscaleEndpoint: '100.77.123.25',
    status: 'pending',
  },
];
