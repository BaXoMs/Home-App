export type ModalidadCompra = 'fisica' | 'en_linea';

export interface TarjetaCredito {
  s: number;    // saldo / deuda actual
  l: number;    // límite
  m: number;    // pago mínimo
  pngi: number; // pago para no generar intereses
  r: number;    // tasa anual %
  cat: number;  // CAT %
  co: number;   // día de corte
  pa: number;   // día límite de pago
}

export interface PartidaPresupuesto {
  id: number;
  n: string;
  monto: number;
  freq: string;
  cat: string;
}

export interface ServicioFijo {
  id: string;
  n: string;
  monto: number;
  dia: number;
  cat: string;
  pagado: boolean;
}

export interface ResultadoParseoNotificacion {
  monto: number;
  comercio: string;
  banco: string;
  modalidad: ModalidadCompra;
  categoria: string;
  tarjetaTerminacion?: string;
}

export interface TarjetaDeudaItem {
  nombre: string;
  s0: number;
  sR: number;
  r: number;
  m: number;
  cat: number;
  mL?: number;
}

export interface AvalancheResult {
  tdcs: TarjetaDeudaItem[];
  mes: number;
  ti: number;
  smi: number;
  ahorro: number;
}

export const FREQ_FACTOR: Record<string, number> = {
  semanal: 4.33,
  quincenal: 2,
  mensual: 1,
  bimestral: 0.5,
  trimestral: 0.333,
  semestral: 0.167,
  anual: 0.0833,
};

export const montoMensual = (monto: number, freq: string): number => {
  return Math.round(monto * (FREQ_FACTOR[freq] ?? 1));
};

export const rankingCAT = (tdc: Record<string, TarjetaCredito>) => {
  return Object.entries(tdc)
    .map(([nombre, t]) => ({ nombre, ...t }))
    .sort((a, b) => (b.cat || 0) - (a.cat || 0));
};

export const calcAvalanche = (
  tdc: Record<string, TarjetaCredito>,
  pagoMensual: number
): AvalancheResult => {
  const tdcs: TarjetaDeudaItem[] = Object.entries(tdc)
    .filter(([, t]) => t.s > 0)
    .map(([nombre, t]) => ({
      nombre,
      s0: t.s,
      sR: t.s,
      r: t.r || 0,
      m: t.m || 0,
      cat: t.cat || 0,
    }))
    .sort((a, b) => b.r - a.r);

  if (!tdcs.length) {
    return { tdcs: [], mes: 0, ti: 0, smi: 0, ahorro: 0 };
  }

  let smi = 0;
  {
    const sim = tdcs.map((t) => ({ ...t }));
    for (let i = 0; i < 360; i++) {
      const activas = sim.filter((t) => t.sR > 0);
      if (!activas.length) break;
      activas.forEach((t) => {
        const im = t.sR * (t.r / 100 / 12);
        smi += im;
        const pm = t.m > 0 ? t.m : Math.max(im * 1.1, t.sR * 0.025);
        t.sR = Math.max(0, t.sR + im - pm);
      });
    }
  }

  let mes = 0;
  let ti = 0;
  const mL: (number | null)[] = new Array(tdcs.length).fill(null);

  for (let i = 0; i < 360; i++) {
    if (!tdcs.some((t) => t.sR > 0)) break;
    mes++;

    tdcs.forEach((t) => {
      if (t.sR > 0) {
        const im = t.sR * (t.r / 100 / 12);
        ti += im;
        t.sR += im;
      }
    });

    let disponible = pagoMensual;

    tdcs.forEach((t) => {
      if (t.sR <= 0) return;
      const pm = t.m > 0 ? t.m : Math.max(50, t.sR * 0.02);
      const p = Math.min(pm, t.sR, disponible);
      t.sR = Math.max(0, t.sR - p);
      disponible -= p;
    });

    for (let j = 0; j < tdcs.length; j++) {
      if (tdcs[j].sR > 0 && disponible > 0) {
        const p = Math.min(tdcs[j].sR, disponible);
        tdcs[j].sR = Math.max(0, tdcs[j].sR - p);
        disponible -= p;
        if (tdcs[j].sR <= 0 && mL[j] === null) {
          mL[j] = mes;
        }
      }
    }
  }

  tdcs.forEach((t, i) => {
    t.mL = mL[i] || mes;
  });

  return {
    tdcs,
    mes,
    ti: Math.round(ti),
    smi: Math.round(smi),
    ahorro: Math.round(Math.max(0, smi - ti)),
  };
};

const ONLINE_KEYWORDS = [
  '.com', 'internet', 'en linea', 'en línea', 'web', 'amazon',
  'mercadolibre', 'mercado libre', 'shein', 'temu', 'uber', 'didi',
  'rappi', 'paypal', 'netflix', 'spotify', 'apple.com', 'steam',
];

export const detectarModalidadCompra = (comercio: string): ModalidadCompra => {
  const norm = comercio.toLowerCase();
  return ONLINE_KEYWORDS.some((kw) => norm.includes(kw)) ? 'en_linea' : 'fisica';
};

export const clasificarCategoriaComercio = (comercio: string): string => {
  const norm = comercio.toLowerCase();
  if (/oxxo|walmart|costco|chedraui|soriana|aurrera|super/i.test(norm)) return 'Supermercado';
  if (/cfe|totalplay|telmex|agua|gas|netflix|spotify|internet/i.test(norm)) return 'Servicios';
  if (/vivero|acuario|petco|home depot/i.test(norm)) return 'Plantas y Acuario';
  if (/starbucks|tacos|pizza|burger|cafe|cine|restaurante/i.test(norm)) return 'Ocio';
  return 'Hogar';
};

const limpiarMonto = (montoStr: string): number =>
  parseFloat(montoStr.replace(/,/g, ''));

export const parsearNotificacionBancaria = (
  texto: string
): ResultadoParseoNotificacion | null => {
  if (!texto || !texto.trim()) return null;

  const bbvaMatch = texto.match(
    /Compra por \$([0-9,]+(?:\.[0-9]{2})?) en (.+?)(?: con tu tarjeta|\.|$)/i
  );
  if (bbvaMatch) {
    const comercio = bbvaMatch[2].trim();
    const termMatch = texto.match(/tarjeta \*?([0-9]{4})/i);
    return {
      monto: limpiarMonto(bbvaMatch[1]),
      comercio,
      banco: 'BBVA',
      modalidad: detectarModalidadCompra(comercio),
      categoria: clasificarCategoriaComercio(comercio),
      tarjetaTerminacion: termMatch ? termMatch[1] : undefined,
    };
  }

  const nuMatch = texto.match(
    /Compra aprobada en (.+?) por \$([0-9,]+(?:\.[0-9]{2})?)/i
  );
  if (nuMatch) {
    const comercio = nuMatch[1].trim();
    return {
      monto: limpiarMonto(nuMatch[2]),
      comercio,
      banco: 'Nu',
      modalidad: detectarModalidadCompra(comercio),
      categoria: clasificarCategoriaComercio(comercio),
    };
  }

  const spinMatch = texto.match(
    /Pagaste \$([0-9,]+(?:\.[0-9]{2})?) en (.+?)(?: con tu tarjeta|\.|$)/i
  );
  if (spinMatch) {
    const comercio = spinMatch[2].trim();
    return {
      monto: limpiarMonto(spinMatch[1]),
      comercio,
      banco: 'Spin',
      modalidad: detectarModalidadCompra(comercio),
      categoria: clasificarCategoriaComercio(comercio),
    };
  }

  const genericMatch = texto.match(
    /(?:compra|cargo|pago|retiro).*?\$([0-9,]+(?:\.[0-9]{2})?).*?en (.+?)(?:\.|\scon|\sel\s|$)/i
  );
  if (genericMatch) {
    const comercio = genericMatch[2].trim();
    return {
      monto: limpiarMonto(genericMatch[1]),
      comercio,
      banco: 'Banco',
      modalidad: detectarModalidadCompra(comercio),
      categoria: clasificarCategoriaComercio(comercio),
    };
  }

  return null;
};
