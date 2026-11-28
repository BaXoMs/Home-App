export interface PlantDiagnosis {
  id: string;
  title: string;
  severity: 'BAJA' | 'MEDIA' | 'ALTA';
  symptomKeywords: string[];
  symptomSummary: string;
  rootCause: string;
  organicTreatment: string;
  preventionTip: string;
}

const DIAGNOSIS_CATALOG: PlantDiagnosis[] = [
  {
    id: 'EXCESO_RIEGO',
    title: 'Exceso de riego / Asfixia radicular',
    severity: 'ALTA',
    symptomKeywords: ['hojas amarillas', 'amarilla', 'tallo blando', 'olor humedad', 'caida de hojas'],
    symptomSummary: 'Hojas inferiores amarillas y blandas con sustrato húmedo por varios días.',
    rootCause: 'Falta de oxigenación en las raíces por regar antes de que seque la capa superior.',
    organicTreatment:
      'Suspendé el riego de inmediato, verificá que el drenaje no esté tapado, aireá la tierra con un palito de madera y espolvoreá canela en polvo en la superficie como antifúngico natural.',
    preventionTip: 'Usá siempre el botón +2d si al meter el dedo 3 cm el sustrato sigue fresco.',
  },
  {
    id: 'PUNTAS_SECAS',
    title: 'Puntas marrones o crujientes',
    severity: 'BAJA',
    symptomKeywords: ['puntas secas', 'puntas marrones', 'bordes secos', 'crujientes'],
    symptomSummary: 'Las puntas de hojas tropicales (Monstera, Calathea, Cuna de Moisés) se tornan cafés.',
    rootCause: 'Baja humedad ambiental o acumulación de sales/cloro del agua de la canilla.',
    organicTreatment:
      'Regá con agua reposada 24h o filtrada. Agrupá tus plantas tropicales para crear microclima húmedo y limpiá las hojas con un paño húmedo.',
    preventionTip: 'Evitá corrientes directas de aire acondicionado o calefactores.',
  },
  {
    id: 'COCHINILLA_ALGODONOSA',
    title: 'Cochinilla algodonosa',
    severity: 'ALTA',
    symptomKeywords: ['cochinilla', 'algodon', 'motas blancas', 'bichitos blancos', 'melaza', 'pegajoso'],
    symptomSummary: 'Pequeñas motas blancas como algodón en axilas de hojas y tallos tiernos.',
    rootCause: 'Insecto chupador de savia favorecido por ambientes cálidos y secos.',
    organicTreatment:
      'Retirá manualmente las visibles con hisopo embebido en alcohol al 70%. Luego pulverizá jabón potásico diluido (5 ml/L) + aceite de neem al atardecer cada 5 días (3 aplicaciones).',
    preventionTip: 'Aislá la maceta afectada unos días para que no pase a las vecinas.',
  },
  {
    id: 'MOSCA_SUSTRATO',
    title: 'Mosca del sustrato (Sciaridae)',
    severity: 'MEDIA',
    symptomKeywords: ['mosca', 'mosquitas negras', 'insectos tierra', 'sustrato'],
    symptomSummary: 'Mosquitas negras diminutas revoloteando al mover la maceta o regar.',
    rootCause: 'Capa superficial de la tierra permanentemente húmeda con materia orgánica.',
    organicTreatment:
      'Dejá secar bien los primeros 3-4 cm entre riegos, colocá una capa fina de perlita o arena de cuarzo arriba y espolvoreá canela o tierra de diatomeas.',
    preventionTip: 'Regá por inmersión desde el plato en plantas que lo permitan.',
  },
  {
    id: 'ARANA_ROJA',
    title: 'Arañuela roja (Ácaros)',
    severity: 'ALTA',
    symptomKeywords: ['telarana', 'puntitos amarillos', 'arana roja', 'acaros', 'hojas opacas'],
    symptomSummary: 'Puntilleo amarillento fino en hojas y micro-telarañas en el envés.',
    rootCause: 'Sequedad ambiental extrema y calor.',
    organicTreatment:
      'Duchá el follaje con agua tibia para barrer colonias y aplicá jabón potásico + aceite de neem cubriendo bien el envés de cada hoja.',
    preventionTip: 'Aumentá la humedad ambiental en primavera y verano.',
  },
  {
    id: 'HONGOS_OIDIO',
    title: 'Oídio / Manchas fúngicas foliares',
    severity: 'MEDIA',
    symptomKeywords: ['polvo blanco', 'hongos', 'manchas blancas', 'oidio', 'moho'],
    symptomSummary: 'Polvillo blanquecino o ceniciento sobre la cara superior de las hojas.',
    rootCause: 'Humedad estancada sobre las hojas con poca circulación de aire.',
    organicTreatment:
      'Retirá las hojas muy afectadas, mejorá la ventilación y pulverizá una solución suave de bicarbonato de sodio (1 cdita + unas gotas de jabón neutro en 1 litro de agua).',
    preventionTip: 'No mojes las hojas de noche; regá siempre directo al sustrato por la mañana.',
  },
];

export class PlantDoctorService {
  getAllDiagnoses(): PlantDiagnosis[] {
    return DIAGNOSIS_CATALOG;
  }

  searchBySymptom(query: string): PlantDiagnosis[] {
    const normalized = query
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (!normalized) {
      return DIAGNOSIS_CATALOG;
    }

    return DIAGNOSIS_CATALOG.filter((item) => {
      const haystack = [
        item.title,
        item.symptomSummary,
        item.rootCause,
        ...item.symptomKeywords,
      ]
        .join(' ')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      return haystack.includes(normalized);
    });
  }

  buildTelegramMorningReminder(
    duePlants: Array<{ nickname: string; roomLocation: string; urgent: boolean }>
  ): string {
    if (duePlants.length === 0) {
      return '🌿 Nuestro Jardín: Todas las plantas están hidratadas y felices hoy.';
    }

    const lines = duePlants.map(
      (p) => `${p.urgent ? '🚨 Sedienta' : '💧 Toca hoy'}: ${p.nickname} (${p.roomLocation})`
    );

    return [
      '🌿 Recordatorio · Nuestro Jardín',
      `Tenés ${duePlants.length} planta(s) para revisar hoy:`,
      ...lines,
      'Tip: Tocá el sustrato 3 cm antes de regar.',
    ].join('\n');
  }
}
