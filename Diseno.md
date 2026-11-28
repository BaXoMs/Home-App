import React, { useState, useMemo } from 'react';
import {
  Droplets,
  Sun,
  CloudSun,
  Cloud,
  Plus,
  Home,
  Sprout,
  Sliders,
  BookOpen,
  ShieldAlert,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Calendar,
  MapPin,
  Heart,
  Sparkles,
  ChevronLeft,
  Search,
  Info,
  ThermometerSun,
  Scissors,
  FlaskConical,
  RefreshCw,
  UserCheck,
  AlertTriangle,
  Check
} from 'lucide-react';

// ==========================================
// 1. CATÁLOGO BOTÁNICO (ENCICLOPEDIA SEMILLA)
// ==========================================
const SPECIES_CATALOG = [
  {
    id: 'monstera',
    commonName: 'Costilla de Adán',
    scientificName: 'Monstera deliciosa',
    sunlight: 'SEMISOMBRA',
    sunlightLabel: 'Luz indirecta brillante',
    baseWaterDays: 7,
    humidity: 'Alta (60-80%)',
    soil: 'Sustrato universal + 30% perlita + corteza de pino',
    isToxicPets: true,
    emoji: '🌿',
    bgGradient: 'from-emerald-800 to-teal-900',
    accentColor: '#2d6a4f',
    careTips: [
      'Limpia sus hojas con un paño húmedo cada 2 semanas para que respire mejor.',
      'No la pongas al sol directo del mediodía o sus hojas se quemarán.',
      'Le encanta que le pongas un tutor de musgo para trepar.'
    ],
    symptoms: [
      { issue: 'Hojas amarillas en la base', cause: 'Exceso de riego. Deja secar el sustrato antes de volver a regar.' },
      { issue: 'Puntas cafés y crujientes', cause: 'Falta de humedad en el ambiente. Rocía sus hojas con agua.' },
      { issue: 'Hojas nuevas sin agujeros', cause: 'Le falta iluminación indirecta o nutrientes.' }
    ]
  },
  {
    id: 'spathiphyllum',
    commonName: 'Cuna de Moisés',
    scientificName: 'Spathiphyllum wallisii',
    sunlight: 'SOMBRA',
    sunlightLabel: 'Sombra o luz suave',
    baseWaterDays: 5,
    humidity: 'Alta',
    soil: 'Tierra rica en materia orgánica que retenga humedad ligera',
    isToxicPets: true,
    emoji: '🕊️',
    bgGradient: 'from-teal-800 to-emerald-950',
    accentColor: '#1b4332',
    careTips: [
      'Es muy expresiva: cuando tiene sed, sus hojas se decaen dramáticamente, pero se levantan horas después de regarla.',
      'Evita corrientes de aire frío o cerca del aire acondicionado.',
      'Para que dé flores blancas, necesita un poco de claridad sin sol directo.'
    ],
    symptoms: [
      { issue: 'Hojas totalmente caídas ("tristes")', cause: 'Sed inmediata. Riégala profundamente y en 3 horas volverá a subir.' },
      { issue: 'Flores verdes en lugar de blancas', cause: 'Es el ciclo natural de la flor envejeciendo o exceso de fertilizante.' }
    ]
  },
  {
    id: 'sansevieria',
    commonName: 'Lengua de Suegra',
    scientificName: 'Dracaena trifasciata',
    sunlight: 'SEMISOMBRA',
    sunlightLabel: 'Todo terreno (Sol a Sombra)',
    baseWaterDays: 14,
    humidity: 'Baja (Seco)',
    soil: 'Sustrato para cactus y suculentas con muy buen drenaje',
    isToxicPets: true,
    emoji: '🗡️',
    bgGradient: 'from-lime-900 to-emerald-900',
    accentColor: '#40916c',
    careTips: [
      '¡La regla de oro es olvidarte de ella! Soporta mejor la sequía que el exceso de agua.',
      'En invierno puedes regarla solo una vez cada 3 semanas.',
      'Purifica el aire y libera oxígeno por la noche, ideal para la recámara.'
    ],
    symptoms: [
      { issue: 'Hojas blandas, aguadas o con mal olor', cause: 'Pudrición de raíz por exceso de agua. Suspende el riego de inmediato.' },
      { issue: 'Hojas arrugadas', cause: 'Sequía extrema acumulada.' }
    ]
  },
  {
    id: 'helecho_boston',
    commonName: 'Helecho Boston',
    scientificName: 'Nephrolepis exaltata',
    sunlight: 'SOMBRA',
    sunlightLabel: 'Sombra luminosa / Resolana suave',
    baseWaterDays: 4,
    humidity: 'Muy Alta',
    soil: 'Turba, fibra de coco y humus de lombriz (siempre fresco)',
    isToxicPets: false,
    emoji: '🪴',
    bgGradient: 'from-green-700 to-emerald-900',
    accentColor: '#52b788',
    careTips: [
      '100% Pet Friendly: Totalmente segura si los perros o gatos juegan cerca.',
      'Nunca dejes que su tierra se seque por completo; le gusta el sustrato ligeramente húmedo como esponja exprimida.',
      'Queda increíble en el baño por el vapor de la regadera.'
    ],
    symptoms: [
      { issue: 'Hojas secas que caen como confeti', cause: 'Aire muy seco o falta de riego oportuno.' },
      { issue: 'Frondas pálidas o descoloridas', cause: 'Demasiada luz solar directa.' }
    ]
  },
  {
    id: 'calathea',
    commonName: 'Calathea Orbifolia',
    scientificName: 'Goeppertia orbifolia',
    sunlight: 'SOMBRA',
    sunlightLabel: 'Sombra / Luz filtrada',
    baseWaterDays: 5,
    humidity: 'Alta',
    soil: 'Fibra de coco + perlita + humus de lombriz',
    isToxicPets: false,
    emoji: '🍃',
    bgGradient: 'from-emerald-700 to-teal-950',
    accentColor: '#2d6a4f',
    careTips: [
      'Segura para perros y gatos (No tóxica).',
      'Mueve sus hojas hacia arriba de noche ("planta de la oración") y las abre de día.',
      'Prefiere agua filtrada o de garrafón; el cloro de la llave suele dorar sus bordes.'
    ],
    symptoms: [
      { issue: 'Hojas enrolladas como taquito', cause: 'Tiene sed o el ambiente está demasiado seco.' },
      { issue: 'Bordes cafés', cause: 'Sales del agua del grifo o falta de humedad.' }
    ]
  },
  {
    id: 'echeveria',
    commonName: 'Suculenta Rosa de Alabastro',
    scientificName: 'Echeveria elegans',
    sunlight: 'SOL_DIRECTO',
    sunlightLabel: 'Sol directo (4-6 hrs)',
    baseWaterDays: 12,
    humidity: 'Baja',
    soil: '50% sustrato mineral (tepojal/perlita) + 50% tierra negra',
    isToxicPets: false,
    emoji: '🪷',
    bgGradient: 'from-amber-800 to-stone-900',
    accentColor: '#bc6c25',
    careTips: [
      'Endémica de México y 100% segura para mascotas.',
      'Riega directamente en la tierra, evitando dejar agua estancada en el centro de la roseta.',
      'Necesita mucho sol para mantener su forma compacta.'
    ],
    symptoms: [
      { issue: 'Tallo largo y hojas separadas (Etiolación)', cause: '¡Le falta sol! Se está estirando buscando luz.' },
      { issue: 'Hojas inferiores transparentes y gorditas', cause: 'Exceso de agua.' }
    ]
  },
  {
    id: 'pothos',
    commonName: 'Teléfono / Potos Dorado',
    scientificName: 'Epipremnum aureum',
    sunlight: 'SEMISOMBRA',
    sunlightLabel: 'Semisombra o luz media',
    baseWaterDays: 6,
    humidity: 'Media',
    soil: 'Sustrato universal ligero con perlita',
    isToxicPets: true,
    emoji: '🌱',
    bgGradient: 'from-green-800 to-teal-900',
    accentColor: '#40916c',
    careTips: [
      'Ideal para poner en repisas altas donde cuelguen sus ramas (fuera del alcance de mascotas).',
      'Muy fácil de reproducir en un vasito con agua cortando debajo de un nodo.',
      'Mientras más luz indirecta reciba, más manchitas amarillas/doradas tendrá.'
    ],
    symptoms: [
      { issue: 'Pierde las manchas doradas y se vuelve todo verde', cause: 'Poca luz. Acércalo un poco más a la ventana.' },
      { issue: 'Hojas lacias', cause: 'Toca regar hoy mismo.' }
    ]
  },
  {
    id: 'bugambilia',
    commonName: 'Bugambilia Mini',
    scientificName: 'Bougainvillea glabra',
    sunlight: 'SOL_DIRECTO',
    sunlightLabel: 'Sol pleno todo el día',
    baseWaterDays: 6,
    humidity: 'Baja a Media',
    soil: 'Tierra de jardín bien drenada con arena gruesa',
    isToxicPets: false,
    emoji: '🌺',
    bgGradient: 'from-rose-900 to-pink-950',
    accentColor: '#b5179e',
    careTips: [
      'Ama el sol directo de balcón, terraza o patio.',
      'Truco de floración: si la riegas demasiado dará puras hojas verdes; un ligero estrés hídrico la estimula a llenarse de flores fucsias.',
      'Ten cuidado con sus espinas al podarla.'
    ],
    symptoms: [
      { issue: 'No da flores, solo hojas verdes', cause: 'Falta de sol directo o exceso de agua/nitrógeno.' },
      { issue: 'Caída súbita de brácteas (flores)', cause: 'Cambio brusco de lugar o corriente de viento fuerte.' }
    ]
  },
  {
    id: 'lavanda',
    commonName: 'Lavanda Aromática',
    scientificName: 'Lavandula dentata',
    sunlight: 'SOL_DIRECTO',
    sunlightLabel: 'Sol directo (Mínimo 6 hrs)',
    baseWaterDays: 7,
    humidity: 'Baja',
    soil: 'Sustrato alcalino, arenoso y muy drenante',
    isToxicPets: true,
    emoji: '🪻',
    bgGradient: 'from-purple-900 to-indigo-950',
    accentColor: '#7209b7',
    careTips: [
      'Excelente en maceta de barro porque permite que sus raíces respiren y sequen rápido.',
      'Poda las flores secas para estimular nuevos brotes aromáticos.',
      'Nunca mojes su follaje al regar, solo la base.'
    ],
    symptoms: [
      { issue: 'Tallos negros desde abajo', cause: 'Exceso de humedad en la raíz. Necesita maceta de barro y más sol.' }
    ]
  }
];

// ==========================================
// 2. FACTORES DE CÁLCULO (ESTACIÓN Y MACETA)
// ==========================================
const SEASONS = {
  PRIMAVERA_VERANO: {
    id: 'PRIMAVERA_VERANO',
    name: 'Primavera / Verano',
    factor: 0.85,
    desc: 'Calor activo • Evaporación rápida (×0.85)',
    icon: '☀️'
  },
  OTONO: {
    id: 'OTONO',
    name: 'Otoño Templado',
    factor: 1.15,
    desc: 'Clima fresco • Riego más espaciado (×1.15)',
    icon: '🍂'
  },
  INVIERNO: {
    id: 'INVIERNO',
    name: 'Invierno Frío',
    factor: 1.4,
    desc: 'Reposo vegetativo • Sustrato tarda en secar (×1.4)',
    icon: '❄️'
  }
};

const POT_TYPES = {
  BARRO: { id: 'BARRO', name: 'Barro / Terracota', factor: 0.85, desc: 'Transpira y seca rápido (×0.85)' },
  PLASTICO: { id: 'PLASTICO', name: 'Plástico / Vivero', factor: 1.0, desc: 'Retención estándar (×1.0)' },
  CERAMICA: { id: 'CERAMICA', name: 'Cerámica Esmaltada', factor: 1.1, desc: 'Guarda más humedad (×1.1)' }
};

// Función para calcular el intervalo real en días
function calculateIntervalDays(baseDays, potType, seasonKey) {
  const potFactor = POT_TYPES[potType]?.factor || 1.0;
  const seasonFactor = SEASONS[seasonKey]?.factor || 1.0;
  return Math.max(2, Math.round(baseDays * potFactor * seasonFactor));
}

// ==========================================
// 3. PLANTAS INICIALES DE LA PAREJA
// ==========================================
const INITIAL_USER_PLANTS = [
  {
    id: 'up-1',
    speciesId: 'spathiphyllum',
    nickname: 'Doña Blanca (Cuna de Moisés)',
    room: 'Sala',
    potType: 'CERAMICA',
    daysAgoWatered: 7, // Con base 5 * 1.1 * 1.15 = 6 días -> Atrasada 1 día
    lastWateredBy: 'Ella',
    snoozedDays: 0,
    story: 'La compramos juntos en el vivero de Atlixco para estrenar la esquina de la sala.',
    logs: [
      { id: 'l1', type: 'RIEGO', by: 'Ella', daysAgo: 7, note: 'Riego con agua filtrada, tenía las hojas un poquito bajas.' },
      { id: 'l2', type: 'LIMPIEZA', by: 'Tú', daysAgo: 15, note: 'Limpieza de polvo en las hojas con trapo húmedo.' }
    ]
  },
  {
    id: 'up-2',
    speciesId: 'monstera',
    nickname: 'Monstera del Sillón',
    room: 'Sala',
    potType: 'BARRO',
    daysAgoWatered: 7, // Con base 7 * 0.85 * 1.15 = 7 días -> ¡Toca Hoy!
    lastWateredBy: 'Tú',
    snoozedDays: 0,
    story: 'Regalo de nuestro aniversario. Ya sacó dos hojas nuevas con fenestraciones grandes.',
    logs: [
      { id: 'l3', type: 'RIEGO', by: 'Tú', daysAgo: 7, note: 'Riego profundo hasta que salió por el plato.' },
      { id: 'l4', type: 'ABONO', by: 'Ella', daysAgo: 21, note: 'Humus de lombriz en la capa superior.' }
    ]
  },
  {
    id: 'up-3',
    speciesId: 'helecho_boston',
    nickname: 'Greñudo (Helecho)',
    room: 'Estudio',
    potType: 'PLASTICO',
    daysAgoWatered: 5, // Base 4 * 1.0 * 1.15 = 5 días -> ¡Toca Hoy!
    lastWateredBy: 'Ella',
    snoozedDays: 0,
    story: 'Nuestro favorito porque es 100% seguro para las mascotas.',
    logs: [
      { id: 'l5', type: 'RIEGO', by: 'Ella', daysAgo: 5, note: 'Riego y rociado de hojas con atomizador.' }
    ]
  },
  {
    id: 'up-4',
    speciesId: 'bugambilia',
    nickname: 'Bugambilia Fucsia',
    room: 'Balcón',
    potType: 'BARRO',
    daysAgoWatered: 2, // Base 6 * 0.85 * 1.15 = 6 días -> Faltan 4 días (Feliz)
    lastWateredBy: 'Tú',
    snoozedDays: 0,
    story: 'Le da todo el sol de la tarde en el balcón y siempre tiene flores.',
    logs: [
      { id: 'l6', type: 'RIEGO', by: 'Tú', daysAgo: 2, note: 'Riego ligero por la mañana.' },
      { id: 'l7', type: 'PODA', by: 'Tú', daysAgo: 12, note: 'Poda de puntas para que florezca más tupido.' }
    ]
  },
  {
    id: 'up-5',
    speciesId: 'calathea',
    nickname: 'Calathea Rezandera',
    room: 'Recámara',
    potType: 'PLASTICO',
    daysAgoWatered: 2, // Base 5 * 1.0 * 1.15 = 6 días -> Faltan 4 días (Feliz)
    lastWateredBy: 'Ella',
    snoozedDays: 0,
    story: 'Se escucha cómo mueve sus hojas en la noche antes de dormir.',
    logs: [
      { id: 'l8', type: 'RIEGO', by: 'Ella', daysAgo: 2, note: 'Agua de garrafón para cuidar las puntas.' }
    ]
  },
  {
    id: 'up-6',
    speciesId: 'echeveria',
    nickname: 'Rosita (Suculenta)',
    room: 'Balcón',
    potType: 'BARRO',
    daysAgoWatered: 4, // Base 12 * 0.85 * 1.15 = 12 días -> Faltan 8 días (Feliz)
    lastWateredBy: 'Ella',
    snoozedDays: 0,
    story: 'Pequeñita pero resistente al sol directo.',
    logs: [
      { id: 'l9', type: 'RIEGO', by: 'Ella', daysAgo: 4, note: 'Riego solo en el sustrato sin mojar roseta.' }
    ]
  },
  {
    id: 'up-7',
    speciesId: 'sansevieria',
    nickname: 'La Indestructible',
    room: 'Recámara',
    potType: 'CERAMICA',
    daysAgoWatered: 6, // Base 14 * 1.1 * 1.15 = 18 días -> Faltan 12 días (Feliz)
    lastWateredBy: 'Tú',
    snoozedDays: 0,
    story: 'Purifica el aire de la recámara y casi no pide agua.',
    logs: [
      { id: 'l10', type: 'RIEGO', by: 'Tú', daysAgo: 6, note: 'Poquita agua cada dos semanas.' }
    ]
  }
];

export default function App() {
  // Estados globales de la app
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'garden' | 'add' | 'settings'
  const [seasonKey, setSeasonKey] = useState('OTONO');
  const [activeUser, setActiveUser] = useState('Ella'); // 'Ella' | 'Tú'
  const [partnerNames, setPartnerNames] = useState({ her: 'Sofi', him: 'Alex' });
  const [petSafeHighlight, setPetSafeHighlight] = useState(false);

  // Estado de las plantas de la casa
  const [userPlants, setUserPlants] = useState(INITIAL_USER_PLANTS);
  const [selectedPlantId, setSelectedPlantId] = useState(null);
  const [detailTab, setDetailTab] = useState('tips'); // 'tips' | 'logs'

  // Filtros en la pestaña "Mi Jardín"
  const [sunFilter, setSunFilter] = useState('ALL'); // 'ALL' | 'SOL_DIRECTO' | 'SEMISOMBRA' | 'SOMBRA'
  const [roomFilter, setRoomFilter] = useState('ALL');
  const [onlyPetSafeFilter, setOnlyPetSafeFilter] = useState(false);

  // Estado para Agregar Planta / Enciclopedia
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpeciesForAdd, setSelectedSpeciesForAdd] = useState(SPECIES_CATALOG[0]);
  const [newPlantNickname, setNewPlantNickname] = useState('');
  const [newPlantRoom, setNewPlantRoom] = useState('Sala');
  const [newPlantPot, setNewPlantPot] = useState('BARRO');
  const [newPlantStory, setNewPlantStory] = useState('');

  // Notificación flotante (Toast)
  const [toast, setToast] = useState(null);

  const showToast = (message, icon = '💧') => {
    setToast({ message, icon });
    setTimeout(() => {
      setToast(null);
    }, 3200);
  };

  const currentPerformerName = activeUser === 'Ella' ? partnerNames.her : partnerNames.him;

  // Enriquecer cada planta con datos de su especie y cálculos de riego en tiempo real
  const enrichedPlants = useMemo(() => {
    return userPlants.map((plant) => {
      const species = SPECIES_CATALOG.find((s) => s.id === plant.speciesId) || SPECIES_CATALOG[0];
      const intervalDays = calculateIntervalDays(species.baseWaterDays, plant.potType, seasonKey);
      const effectiveCycle = intervalDays + (plant.snoozedDays || 0);
      const daysRemaining = effectiveCycle - plant.daysAgoWatered;

      let status = 'UPCOMING'; // 🟢 Feliz
      if (daysRemaining < 0) {
        status = 'OVERDUE'; // 🔴 Atrasada
      } else if (daysRemaining === 0) {
        status = 'TODAY'; // 🟡 Toca hoy
      }

      const hydrationPercent = Math.max(
        5,
        Math.min(100, Math.round(((effectiveCycle - plant.daysAgoWatered) / effectiveCycle) * 100))
      );

      return {
        ...plant,
        species,
        intervalDays,
        effectiveCycle,
        daysRemaining,
        status,
        hydrationPercent
      };
    });
  }, [userPlants, seasonKey]);

  // Ordenar por urgencia para el Dashboard
  const sortedByUrgency = useMemo(() => {
    return [...enrichedPlants].sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [enrichedPlants]);

  // Contadores de resumen
  const counts = useMemo(() => {
    return {
      overdue: enrichedPlants.filter((p) => p.status === 'OVERDUE').length,
      today: enrichedPlants.filter((p) => p.status === 'TODAY').length,
      happy: enrichedPlants.filter((p) => p.status === 'UPCOMING').length
    };
  }, [enrichedPlants]);

  // Acciones de Cuidado
  const handleWaterPlant = (plantId, e) => {
    if (e) e.stopPropagation();
    const target = enrichedPlants.find((p) => p.id === plantId);
    setUserPlants((prev) =>
      prev.map((p) => {
        if (p.id !== plantId) return p;
        const newLog = {
          id: `log-${Date.now()}`,
          type: 'RIEGO',
          by: currentPerformerName,
          daysAgo: 0,
          note: `Riego completado por ${currentPerformerName}. Próximo en ${target.intervalDays} días.`
        };
        return {
          ...p,
          daysAgoWatered: 0,
          snoozedDays: 0,
          lastWateredBy: currentPerformerName,
          logs: [newLog, ...p.logs]
        };
      })
    );
    showToast(
      `¡${target?.nickname} regada por ${currentPerformerName}! Próximo riego en ${target?.intervalDays} días.`,
      '💧'
    );
  };

  const handleSnoozePlant = (plantId, e) => {
    if (e) e.stopPropagation();
    const target = enrichedPlants.find((p) => p.id === plantId);
    setUserPlants((prev) =>
      prev.map((p) => {
        if (p.id !== plantId) return p;
        const newLog = {
          id: `log-${Date.now()}`,
          type: 'POSPUESTO',
          by: currentPerformerName,
          daysAgo: 0,
          note: `${currentPerformerName} revisó la tierra y aún estaba húmeda (+2 días).`
        };
        return {
          ...p,
          snoozedDays: (p.snoozedDays || 0) + 2,
          logs: [newLog, ...p.logs]
        };
      })
    );
    showToast(`Posponiendo a ${target?.nickname} por +2 días (tierra húmeda).`, '⏳');
  };

  const handleLogCareAction = (plantId, actionType, actionLabel, emoji) => {
    setUserPlants((prev) =>
      prev.map((p) => {
        if (p.id !== plantId) return p;
        const newLog = {
          id: `log-${Date.now()}`,
          type: actionType,
          by: currentPerformerName,
          daysAgo: 0,
          note: `${actionLabel} realizado por ${currentPerformerName}.`
        };
        return {
          ...p,
          logs: [newLog, ...p.logs]
        };
      })
    );
    showToast(`${actionLabel} registrado en la bitácora por ${currentPerformerName}`, emoji);
  };

  const handleAddNewPlant = (e) => {
    e.preventDefault();
    const finalName = newPlantNickname.trim() || `${selectedSpeciesForAdd.commonName} de ${newPlantRoom}`;
    const newEntry = {
      id: `up-${Date.now()}`,
      speciesId: selectedSpeciesForAdd.id,
      nickname: finalName,
      room: newPlantRoom,
      potType: newPlantPot,
      daysAgoWatered: 0,
      lastWateredBy: currentPerformerName,
      snoozedDays: 0,
      story: newPlantStory.trim() || `Agregada al jardín por ${currentPerformerName}.`,
      logs: [
        {
          id: `log-${Date.now()}`,
          type: 'TRASPLANTE',
          by: currentPerformerName,
          daysAgo: 0,
          note: `¡Bienvenida a casa! Ubicada en ${newPlantRoom} con maceta de ${POT_TYPES[newPlantPot].name.toLowerCase()}.`
        }
      ]
    };

    setUserPlants((prev) => [newEntry, ...prev]);
    setNewPlantNickname('');
    setNewPlantStory('');
    setActiveTab('garden');
    showToast(`¡${finalName} se unió a Nuestro Jardín!`, '🌱');
  };

  // Planta seleccionada actualmente para el modal de detalle
  const selectedPlant = useMemo(() => {
    if (!selectedPlantId) return null;
    return enrichedPlants.find((p) => p.id === selectedPlantId) || null;
  }, [selectedPlantId, enrichedPlants]);

  // Filtrado de plantas en "Mi Jardín"
  const filteredGardenPlants = useMemo(() => {
    return enrichedPlants.filter((plant) => {
      if (sunFilter !== 'ALL' && plant.species.sunlight !== sunFilter) return false;
      if (roomFilter !== 'ALL' && plant.room !== roomFilter) return false;
      if (onlyPetSafeFilter && plant.species.isToxicPets) return false;
      return true;
    });
  }, [enrichedPlants, sunFilter, roomFilter, onlyPetSafeFilter]);

  // Helper para renderizar el badge de luz
  const renderSunlightBadge = (sunType, compact = false) => {
    if (sunType === 'SOL_DIRECTO') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800 border border-amber-200">
          <Sun className="w-3 h-3 text-amber-600" />
          {compact ? 'Sol directo' : '☀️ Sol Directo'}
        </span>
      );
    }
    if (sunType === 'SEMISOMBRA') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-teal-50 text-teal-800 border border-teal-200">
          <CloudSun className="w-3 h-3 text-teal-600" />
          {compact ? 'Semisombra' : '⛅ Semisombra'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
        <Cloud className="w-3 h-3 text-slate-500" />
        {compact ? 'Sombra' : '☁️ Sombra'}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-stone-900 flex flex-col items-center justify-center p-0 sm:p-4 md:p-6 font-sans select-none">
      {/* Barra superior informativa solo visible en pantallas grandes (Desktop) */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-[420px] mb-3 px-2 text-stone-300 text-xs">
        <span className="flex items-center gap-1.5 font-medium text-emerald-400">
          <Sprout className="w-4 h-4" /> Prototipo Móvil Interactivo
        </span>
        <span>Nuestro Jardín • App para Pareja</span>
      </div>

      {/* =========================================================
          MARCO DE TELÉFONO MÓVIL (Full screen en móvil, Frame en PC)
         ========================================================= */}
      <div className="relative w-full sm:w-[412px] h-screen sm:h-[850px] bg-[#FAF7F2] sm:rounded-[46px] sm:shadow-[0_25px_70px_-15px_rgba(0,0,0,0.7)] sm:border-[10px] sm:border-stone-800 overflow-hidden flex flex-col text-stone-800">
        {/* Isla Dinámica / Barra de Estado Móvil */}
        <div className="bg-[#1B3B2B] text-stone-100 pt-2.5 pb-2 px-6 flex items-center justify-between text-[11px] font-medium z-30 shrink-0">
          <span>9:41</span>
          <div className="hidden sm:flex w-24 h-4 bg-black rounded-full items-center justify-end px-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500/80 animate-pulse" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] bg-emerald-800/90 px-2 py-0.5 rounded-full text-emerald-200 border border-emerald-600/40">
              {SEASONS[seasonKey].icon} {SEASONS[seasonKey].name.split(' ')[0]}
            </span>
          </div>
        </div>

        {/* Switch Rápido de Quién usa la App (Tú vs Tu Novia) */}
        <div className="bg-[#1B3B2B] text-white px-4 pb-3 pt-1 flex items-center justify-between border-b border-emerald-900/60 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-700/70 flex items-center justify-center text-lg shadow-inner">
              🌿
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight flex items-center gap-1">
                Nuestro Jardín
                <Heart className="w-3.5 h-3.5 text-rose-400 fill-rose-400 inline" />
              </h1>
              <p className="text-[11px] text-emerald-200/80">
                {userPlants.length} plantas en casa • Factor {SEASONS[seasonKey].factor}x
              </p>
            </div>
          </div>

          {/* Selector de quién está regando ahora */}
          <div className="flex items-center bg-emerald-950/90 p-0.5 rounded-full border border-emerald-700/50 text-[11px]">
            <button
              onClick={() => setActiveUser('Ella')}
              className={`px-2.5 py-1 rounded-full font-medium transition-all flex items-center gap-1 ${
                activeUser === 'Ella'
                  ? 'bg-amber-400 text-stone-900 shadow-sm'
                  : 'text-emerald-200 hover:text-white'
              }`}
            >
              👩🏻 {partnerNames.her}
            </button>
            <button
              onClick={() => setActiveUser('Tú')}
              className={`px-2.5 py-1 rounded-full font-medium transition-all flex items-center gap-1 ${
                activeUser === 'Tú'
                  ? 'bg-emerald-400 text-stone-900 shadow-sm'
                  : 'text-emerald-200 hover:text-white'
              }`}
            >
              🧑🏻 {partnerNames.him}
            </button>
          </div>
        </div>

        {/* Notificación Toast Flotante */}
        {toast && (
          <div className="absolute top-24 left-4 right-4 z-50 bg-stone-900/95 text-white px-4 py-3 rounded-2xl shadow-xl border border-emerald-500/40 flex items-center gap-3 animate-bounce">
            <span className="text-xl">{toast.icon}</span>
            <p className="text-xs font-medium leading-snug">{toast.message}</p>
          </div>
        )}

        {/* =========================================================
            ÁREA DE CONTENIDO PRINCIPAL SCROLLABLE
           ========================================================= */}
        <div className="flex-1 overflow-y-auto pb-24">
          {/* -------------------------------------------------------
              PESTAÑA 1: INICIO / DASHBOARD ("TAREAS DE HOY")
             ------------------------------------------------------- */}
          {activeTab === 'home' && (
            <div className="p-4 space-y-5">
              {/* Tarjeta Resumen del Semáforo de Hidratación */}
              <div className="bg-gradient-to-br from-[#1B3B2B] via-[#234B37] to-[#2D5A43] rounded-3xl p-4 text-white shadow-md relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-emerald-200 font-medium">
                      Hola, {currentPerformerName} 👋
                    </span>
                    <button
                      onClick={() => setActiveTab('settings')}
                      className="text-[11px] bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-full flex items-center gap-1 text-emerald-100 transition"
                    >
                      <ThermometerSun className="w-3 h-3" />
                      {SEASONS[seasonKey].name}
                    </button>
                  </div>
                  <h2 className="text-base font-bold mb-3">Semáforo de Riego de Hoy</h2>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-rose-500/20 border border-rose-400/30 rounded-2xl p-2.5 text-center">
                      <div className="text-lg font-extrabold text-rose-300 flex items-center justify-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
                        {counts.overdue}
                      </div>
                      <div className="text-[10px] text-rose-100 font-medium">Sedientas</div>
                    </div>

                    <div className="bg-amber-500/20 border border-amber-300/30 rounded-2xl p-2.5 text-center">
                      <div className="text-lg font-extrabold text-amber-300">{counts.today}</div>
                      <div className="text-[10px] text-amber-100 font-medium">Toca hoy</div>
                    </div>

                    <div className="bg-emerald-500/20 border border-emerald-300/30 rounded-2xl p-2.5 text-center">
                      <div className="text-lg font-extrabold text-emerald-300">{counts.happy}</div>
                      <div className="text-[10px] text-emerald-100 font-medium">Felices</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cola de Riego Prioritaria */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-sm font-bold text-stone-800 flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-emerald-700" />
                    Prioridad de Cuidados
                  </h3>
                  <span className="text-[11px] text-stone-500">Toca una planta para ver tips</span>
                </div>

                <div className="space-y-3">
                  {sortedByUrgency.map((plant) => {
                    const isOverdue = plant.status === 'OVERDUE';
                    const isToday = plant.status === 'TODAY';

                    return (
                      <div
                        key={plant.id}
                        onClick={() => {
                          setSelectedPlantId(plant.id);
                          setDetailTab('tips');
                        }}
                        className={`rounded-2xl p-3.5 transition-all cursor-pointer border shadow-sm hover:shadow-md ${
                          isOverdue
                            ? 'bg-rose-50/70 border-rose-200'
                            : isToday
                            ? 'bg-amber-50/70 border-amber-200'
                            : 'bg-white border-stone-200/80'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Avatar de la Planta */}
                          <div
                            className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${plant.species.bgGradient} flex items-center justify-center text-2xl shrink-0 shadow-inner relative`}
                          >
                            {plant.species.emoji}
                            {plant.species.isToxicPets && petSafeHighlight && (
                              <span
                                title="Tóxica para mascotas"
                                className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full p-0.5 shadow"
                              >
                                <ShieldAlert className="w-3 h-3" />
                              </span>
                            )}
                          </div>

                          {/* Información central */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <h4 className="font-bold text-sm text-stone-900 truncate">
                                {plant.nickname}
                              </h4>
                              {/* Badge Semáforo */}
                              {isOverdue && (
                                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-300">
                                  🔴 Atrasada {Math.abs(plant.daysRemaining)}d
                                </span>
                              )}
                              {isToday && (
                                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                  🟡 Toca hoy
                                </span>
                              )}
                              {!isOverdue && !isToday && (
                                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  🟢 En {plant.daysRemaining} días
                                </span>
                              )}
                            </div>

                            <p className="text-[11px] text-stone-500 truncate mt-0.5">
                              {plant.species.commonName} • 📍 {plant.room}
                            </p>

                            {/* Metadatos rápidos: Luz y último riego en pareja */}
                            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                              {renderSunlightBadge(plant.species.sunlight, true)}
                              <span className="text-[10px] text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                                Regó <strong className="text-stone-700">{plant.lastWateredBy}</strong>{' '}
                                {plant.daysAgoWatered === 0
                                  ? 'hoy'
                                  : `hace ${plant.daysAgoWatered}d`}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Barra de acciones rápidas si necesita agua o si el usuario quiere regarla */}
                        <div className="mt-3 pt-2.5 border-t border-stone-200/60 flex items-center justify-between gap-2">
                          <div className="text-[11px] text-stone-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-stone-400" />
                            Ciclo: cada <strong>{plant.intervalDays}d</strong> ({POT_TYPES[plant.potType].name.split(' ')[0]})
                          </div>

                          <div className="flex items-center gap-1.5">
                            {(isOverdue || isToday) && (
                              <button
                                onClick={(e) => handleSnoozePlant(plant.id, e)}
                                className="px-2.5 py-1.5 rounded-xl text-[11px] font-medium bg-stone-200/80 hover:bg-stone-300 text-stone-700 transition"
                                title="Posponer 2 días si la tierra sigue húmeda"
                              >
                                ⏳ +2d
                              </button>
                            )}
                            <button
                              onClick={(e) => handleWaterPlant(plant.id, e)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 transition shadow-sm ${
                                isOverdue || isToday
                                  ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                              }`}
                            >
                              <Droplets className="w-3.5 h-3.5" />
                              {plant.daysAgoWatered === 0 ? 'Regada hoy' : 'Regar ahora'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actividad Reciente en Pareja (Evitar doble riego) */}
              <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Bitácora Compartida (Anti Doble-Riego)
                </h3>
                <div className="space-y-2.5">
                  {enrichedPlants.slice(0, 3).map((p) => {
                    const latestLog = p.logs[0];
                    if (!latestLog) return null;
                    return (
                      <div key={p.id} className="flex items-start gap-2.5 text-xs">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 text-[11px] font-bold">
                          {latestLog.by.slice(0, 1)}
                        </span>
                        <div className="flex-1">
                          <p className="text-stone-700 leading-snug">
                            <strong className="text-stone-900">{latestLog.by}</strong> cuidó a{' '}
                            <span
                              onClick={() => setSelectedPlantId(p.id)}
                              className="font-semibold text-emerald-800 underline cursor-pointer"
                            >
                              {p.nickname}
                            </span>
                          </p>
                          <p className="text-[11px] text-stone-400">
                            {latestLog.note} ({latestLog.daysAgo === 0 ? 'Hoy' : `Hace ${latestLog.daysAgo} días`})
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------------
              PESTAÑA 2: MI JARDÍN (FILTROS SOL/SOMBRA Y MASCOTAS)
             ------------------------------------------------------- */}
          {activeTab === 'garden' && (
            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-stone-900">Catálogo de Nuestro Hogar</h2>
                <p className="text-xs text-stone-500">
                  Filtra tus plantas según si son de sol directo, resolana o sombra.
                </p>
              </div>

              {/* Filtro por Requerimiento de Luz */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {[
                  { id: 'ALL', label: '🌿 Todas' },
                  { id: 'SOL_DIRECTO', label: '☀️ Sol Directo' },
                  { id: 'SEMISOMBRA', label: '⛅ Semisombra' },
                  { id: 'SOMBRA', label: '☁️ Sombra' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSunFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition ${
                      sunFilter === tab.id
                        ? 'bg-[#1B3B2B] text-white shadow-sm'
                        : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Filtro por Habitación y Switch Pet Friendly */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                  {['ALL', 'Sala', 'Balcón', 'Recámara', 'Estudio'].map((room) => (
                    <button
                      key={room}
                      onClick={() => setRoomFilter(room)}
                      className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition ${
                        roomFilter === room
                          ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold'
                          : 'bg-stone-200/70 text-stone-600'
                      }`}
                    >
                      {room === 'ALL' ? '📍 Todas las áreas' : room}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setOnlyPetSafeFilter(!onlyPetSafeFilter)}
                  className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-semibold border flex items-center gap-1 transition ${
                    onlyPetSafeFilter
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                      : 'bg-white border-stone-200 text-stone-600'
                  }`}
                >
                  🐶 Pet Safe
                </button>
              </div>

              {/* Grid de Tarjetas de Plantas */}
              <div className="grid grid-cols-2 gap-3">
                {filteredGardenPlants.map((plant) => (
                  <div
                    key={plant.id}
                    onClick={() => {
                      setSelectedPlantId(plant.id);
                      setDetailTab('tips');
                    }}
                    className="bg-white rounded-3xl p-3 border border-stone-200/80 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      {/* Cabecera visual */}
                      <div
                        className={`h-24 rounded-2xl bg-gradient-to-br ${plant.species.bgGradient} flex items-center justify-center text-4xl relative mb-2.5 shadow-inner`}
                      >
                        {plant.species.emoji}
                        <span className="absolute top-2 left-2 bg-black/40 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded-full">
                          📍 {plant.room}
                        </span>
                        {/* Indicador Pet Friendly o Tóxica */}
                        <span
                          className={`absolute bottom-2 right-2 text-[10px] px-1.5 py-0.5 rounded-full font-semibold flex items-center gap-0.5 ${
                            plant.species.isToxicPets
                              ? 'bg-rose-900/90 text-rose-100'
                              : 'bg-emerald-900/90 text-emerald-100'
                          }`}
                        >
                          {plant.species.isToxicPets ? '⚠️ Tóxica' : '✅ Pet Safe'}
                        </span>
                      </div>

                      <h4 className="font-bold text-xs text-stone-900 truncate">{plant.nickname}</h4>
                      <p className="text-[10px] text-stone-400 italic truncate mb-2">
                        {plant.species.scientificName}
                      </p>

                      <div className="mb-2">{renderSunlightBadge(plant.species.sunlight, true)}</div>
                    </div>

                    {/* Barra de hidratación */}
                    <div className="pt-2 border-t border-stone-100">
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-stone-500">Humedad</span>
                        <span className="font-bold text-emerald-800">
                          Cada {plant.intervalDays}d
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            plant.status === 'OVERDUE'
                              ? 'bg-rose-500'
                              : plant.status === 'TODAY'
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                          }`}
                          style={{ width: `${plant.hydrationPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredGardenPlants.length === 0 && (
                <div className="text-center py-10 bg-white rounded-3xl border border-dashed border-stone-300 p-6">
                  <p className="text-2xl mb-1">🌵</p>
                  <p className="text-xs font-semibold text-stone-700">
                    No hay plantas con ese filtro
                  </p>
                  <button
                    onClick={() => {
                      setSunFilter('ALL');
                      setRoomFilter('ALL');
                      setOnlyPetSafeFilter(false);
                    }}
                    className="mt-2 text-xs text-emerald-700 font-bold underline"
                  >
                    Restablecer filtros
                  </button>
                </div>
              )}
            </div>
          )}

          {/* -------------------------------------------------------
              PESTAÑA 3: AGREGAR PLANTA + ENCICLOPEDIA BOTÁNICA
             ------------------------------------------------------- */}
          {activeTab === 'add' && (
            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-stone-900">Agregar Nueva Planta 🌱</h2>
                <p className="text-xs text-stone-500">
                  Elige la especie del catálogo para autocompletar si es de sol o sombra, sus consejos y su ciclo de riego.
                </p>
              </div>

              {/* Buscador de Especies */}
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar especie (ej. Monstera, Cuna de Moisés, Helecho...)"
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-stone-200 rounded-2xl text-xs focus:outline-none focus:border-emerald-600"
                />
              </div>

              {/* Carrusel Horizontal de Especies Precargadas */}
              <div className="flex gap-2.5 overflow-x-auto pb-2">
                {SPECIES_CATALOG.filter(
                  (s) =>
                    s.commonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    s.scientificName.toLowerCase().includes(searchQuery.toLowerCase())
                ).map((specie) => {
                  const isSelected = selectedSpeciesForAdd.id === specie.id;
                  return (
                    <button
                      key={specie.id}
                      type="button"
                      onClick={() => setSelectedSpeciesForAdd(specie)}
                      className={`shrink-0 w-32 p-2.5 rounded-2xl border text-left transition flex flex-col justify-between ${
                        isSelected
                          ? 'bg-emerald-900 text-white border-emerald-900 shadow-md scale-[1.02]'
                          : 'bg-white text-stone-800 border-stone-200 hover:border-emerald-400'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-2xl">{specie.emoji}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-300" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold truncate">{specie.commonName}</p>
                        <p
                          className={`text-[10px] truncate ${
                            isSelected ? 'text-emerald-200' : 'text-stone-400'
                          }`}
                        >
                          Base: cada {specie.baseWaterDays}d
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Vista Previa Automática de la Especie Elegida */}
              <div className="bg-emerald-950 text-emerald-50 p-3.5 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{selectedSpeciesForAdd.emoji}</span>
                    <div>
                      <h4 className="text-xs font-bold">{selectedSpeciesForAdd.commonName}</h4>
                      <p className="text-[10px] text-emerald-300 italic">
                        {selectedSpeciesForAdd.scientificName}
                      </p>
                    </div>
                  </div>
                  {renderSunlightBadge(selectedSpeciesForAdd.sunlight, false)}
                </div>

                <p className="text-[11px] text-emerald-100/90 bg-white/10 p-2 rounded-xl">
                  💡 <strong>Tip principal:</strong> {selectedSpeciesForAdd.careTips[0]}
                </p>

                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span>
                    {selectedSpeciesForAdd.isToxicPets
                      ? '⚠️ Tóxica si las mascotas la muerden'
                      : '✅ 100% Segura para perros y gatos'}
                  </span>
                  <span className="font-bold text-amber-300">
                    Riego calculado:{' '}
                    {calculateIntervalDays(
                      selectedSpeciesForAdd.baseWaterDays,
                      newPlantPot,
                      seasonKey
                    )}{' '}
                    días
                  </span>
                </div>
              </div>

              {/* Formulario de Personalización */}
              <form onSubmit={handleAddNewPlant} className="bg-white p-4 rounded-3xl border border-stone-200 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Apodo cariñoso de la planta
                  </label>
                  <input
                    type="text"
                    value={newPlantNickname}
                    onChange={(e) => setNewPlantNickname(e.target.value)}
                    placeholder={`Ej. La ${selectedSpeciesForAdd.commonName} de la ventana`}
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Ubicación en casa
                    </label>
                    <select
                      value={newPlantRoom}
                      onChange={(e) => setNewPlantRoom(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    >
                      <option value="Sala">🛋️ Sala</option>
                      <option value="Balcón">☀️ Balcón / Patio</option>
                      <option value="Recámara">🛏️ Recámara</option>
                      <option value="Estudio">💻 Estudio</option>
                      <option value="Cocina">🍵 Cocina</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Tipo de Maceta
                    </label>
                    <select
                      value={newPlantPot}
                      onChange={(e) => setNewPlantPot(e.target.value)}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs"
                    >
                      <option value="BARRO">🏺 Barro (×0.85)</option>
                      <option value="PLASTICO">🪴 Plástico (×1.0)</option>
                      <option value="CERAMICA">✨ Cerámica (×1.1)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Nota o recuerdo especial (Opcional)
                  </label>
                  <input
                    type="text"
                    value={newPlantStory}
                    onChange={(e) => setNewPlantStory(e.target.value)}
                    placeholder="Ej. Nos la regalaron en nuestro aniversario..."
                    className="w-full px-3.5 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-[#1B3B2B] hover:bg-emerald-900 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Guardar en Nuestro Jardín
                </button>
              </form>
            </div>
          )}

          {/* -------------------------------------------------------
              PESTAÑA 4: AJUSTES DE TEMPORADA Y PAREJA
             ------------------------------------------------------- */}
          {activeTab === 'settings' && (
            <div className="p-4 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-stone-900">Ajustes Inteligentes ⚙️</h2>
                <p className="text-xs text-stone-500">
                  Personaliza los nombres de ustedes y simula cómo cambia el riego según la estación del año.
                </p>
              </div>

              {/* Selector de Estación del Año */}
              <div className="bg-white p-4 rounded-3xl border border-stone-200 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                  <ThermometerSun className="w-4 h-4 text-amber-600" />
                  Estación del Año (Ajuste Dinámico)
                </h3>
                <p className="text-xs text-stone-600">
                  En invierno la tierra tarda más en secarse; en verano se evapora rápido. Al cambiar la estación, todas tus plantas recalculan sus días automáticamente:
                </p>
                <div className="space-y-2">
                  {Object.values(SEASONS).map((season) => (
                    <button
                      key={season.id}
                      onClick={() => {
                        setSeasonKey(season.id);
                        showToast(`Estación cambiada a ${season.name}. Ciclos recalculados.`, season.icon);
                      }}
                      className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition ${
                        seasonKey === season.id
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                          : 'bg-stone-50 border-stone-200 text-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xl">{season.icon}</span>
                        <div>
                          <div className="text-xs font-bold">{season.name}</div>
                          <div className="text-[11px] text-stone-500">{season.desc}</div>
                        </div>
                      </div>
                      {seasonKey === season.id && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold">
                          Activo
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Personalización de Nombres de la Pareja */}
              <div className="bg-white p-4 rounded-3xl border border-stone-200 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-rose-500" />
                  Jardineros de la Casa
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Nombre de Ella 👩🏻
                    </label>
                    <input
                      type="text"
                      value={partnerNames.her}
                      onChange={(e) => setPartnerNames({ ...partnerNames, her: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                      Tu Nombre 🧑🏻
                    </label>
                    <input
                      type="text"
                      value={partnerNames.him}
                      onChange={(e) => setPartnerNames({ ...partnerNames, him: e.target.value })}
                      className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Alerta Visual de Mascotas */}
              <div className="bg-white p-4 rounded-3xl border border-stone-200 flex items-center justify-between">
                <div className="pr-3">
                  <h4 className="text-xs font-bold text-stone-800">
                    Alerta visual de toxicidad (Perros y Gatos) 🐶🐱
                  </h4>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Muestra un escudo rojo en el inicio sobre las plantas que deben ir en repisas altas.
                  </p>
                </div>
                <button
                  onClick={() => setPetSafeHighlight(!petSafeHighlight)}
                  className={`w-12 h-7 rounded-full p-1 transition shrink-0 ${
                    petSafeHighlight ? 'bg-emerald-700' : 'bg-stone-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition transform ${
                      petSafeHighlight ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* =========================================================
            MODAL DESLIZABLE: DETALLE DE PLANTA, CONSEJOS Y BITÁCORA
           ========================================================= */}
        {selectedPlant && (
          <div className="absolute inset-0 bg-[#FAF7F2] z-40 flex flex-col overflow-y-auto animate-fadeIn">
            {/* Cabecera Hero de la Planta */}
            <div
              className={`bg-gradient-to-br ${selectedPlant.species.bgGradient} text-white p-5 pt-4 pb-6 relative shrink-0`}
            >
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setSelectedPlantId(null)}
                  className="bg-black/25 hover:bg-black/40 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 transition"
                >
                  <ChevronLeft className="w-4 h-4" /> Volver
                </button>
                <span className="bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium">
                  📍 {selectedPlant.room}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-md flex items-center justify-center text-5xl shadow-inner border border-white/20">
                  {selectedPlant.species.emoji}
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-extrabold leading-tight">
                    {selectedPlant.nickname}
                  </h2>
                  <p className="text-xs text-emerald-200 font-medium">
                    {selectedPlant.species.commonName} • <em>{selectedPlant.species.scientificName}</em>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {renderSunlightBadge(selectedPlant.species.sunlight, false)}
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        selectedPlant.species.isToxicPets
                          ? 'bg-rose-500/30 text-rose-100 border border-rose-300/40'
                          : 'bg-emerald-500/30 text-emerald-100 border border-emerald-300/40'
                      }`}
                    >
                      {selectedPlant.species.isToxicPets
                        ? '⚠️ Tóxica para mascotas'
                        : '✅ Pet Friendly'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cuerpo del Detalle */}
            <div className="p-4 space-y-4 flex-1 pb-24">
              {/* Historia / Recuerdo de la pareja */}
              {selectedPlant.story && (
                <div className="bg-amber-50/90 border border-amber-200/80 rounded-2xl p-3 text-xs text-amber-950 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Historia en casa: </span>
                    {selectedPlant.story}
                  </div>
                </div>
              )}

              {/* Tarjeta de Fórmula de Riego y Acción Rápida */}
              <div className="bg-white rounded-3xl p-4 border border-stone-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-stone-400 font-semibold uppercase">
                      Frecuencia Calculada
                    </span>
                    <h3 className="text-base font-extrabold text-stone-900">
                      Regar cada {selectedPlant.intervalDays} días
                    </h3>
                  </div>
                  <button
                    onClick={(e) => handleWaterPlant(selectedPlant.id, e)}
                    className="px-4 py-2.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
                  >
                    <Droplets className="w-4 h-4" />
                    Regar ahora ({currentPerformerName})
                  </button>
                </div>

                {/* Explicación de la Fórmula Inteligente */}
                <div className="bg-stone-50 rounded-2xl p-2.5 text-[11px] text-stone-600 flex items-center justify-between border border-stone-200/60">
                  <span>
                    Base especie: <strong>{selectedPlant.species.baseWaterDays}d</strong>
                  </span>
                  <span>×</span>
                  <span>
                    Maceta {POT_TYPES[selectedPlant.potType].name.split(' ')[0]}:{' '}
                    <strong>{POT_TYPES[selectedPlant.potType].factor}</strong>
                  </span>
                  <span>×</span>
                  <span>
                    {SEASONS[seasonKey].name.split(' ')[0]}:{' '}
                    <strong>{SEASONS[seasonKey].factor}</strong>
                  </span>
                </div>
              </div>

              {/* Pestañas Internas: Consejos vs Bitácora */}
              <div className="flex bg-stone-200/80 p-1 rounded-2xl text-xs font-bold">
                <button
                  onClick={() => setDetailTab('tips')}
                  className={`flex-1 py-2 rounded-xl transition ${
                    detailTab === 'tips' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
                  }`}
                >
                  📖 Consejos y Doctor de Hojas
                </button>
                <button
                  onClick={() => setDetailTab('logs')}
                  className={`flex-1 py-2 rounded-xl transition ${
                    detailTab === 'logs' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
                  }`}
                >
                  🗓️ Bitácora ({selectedPlant.logs.length})
                </button>
              </div>

              {detailTab === 'tips' ? (
                <div className="space-y-3">
                  {/* Especificaciones de Sustrato y Luz */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-white p-3 rounded-2xl border border-stone-200">
                      <div className="text-[10px] font-bold text-stone-400 uppercase mb-1">
                        Exposición Solar
                      </div>
                      <div className="text-xs font-bold text-stone-800">
                        {selectedPlant.species.sunlightLabel}
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded-2xl border border-stone-200">
                      <div className="text-[10px] font-bold text-stone-400 uppercase mb-1">
                        Humedad Ideal
                      </div>
                      <div className="text-xs font-bold text-stone-800">
                        {selectedPlant.species.humidity}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-3.5 rounded-2xl border border-stone-200">
                    <div className="text-[10px] font-bold text-stone-400 uppercase mb-1">
                      🌱 Sustrato Recomendado
                    </div>
                    <p className="text-xs text-stone-700">{selectedPlant.species.soil}</p>
                  </div>

                  {/* Consejos Clave */}
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-2">
                    <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      Consejos de Supervivencia
                    </h4>
                    <ul className="space-y-2">
                      {selectedPlant.species.careTips.map((tip, idx) => (
                        <li key={idx} className="text-xs text-stone-700 flex items-start gap-2">
                          <span className="text-emerald-600 font-bold">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Diagnóstico Rápido ("Doctor de Hojas") */}
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-2.5">
                    <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      ¿Qué me quiere decir mi planta? (Síntomas)
                    </h4>
                    {selectedPlant.species.symptoms.map((sym, idx) => (
                      <div key={idx} className="bg-stone-50 p-2.5 rounded-xl border border-stone-200/60">
                        <p className="text-xs font-bold text-stone-800">🔍 {sym.issue}</p>
                        <p className="text-[11px] text-stone-600 mt-0.5">{sym.cause}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Botones para registrar otras acciones rápidas */}
                  <div className="bg-white p-3 rounded-2xl border border-stone-200">
                    <p className="text-[11px] font-bold text-stone-500 mb-2">
                      Registrar otro cuidado hoy ({currentPerformerName}):
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() =>
                          handleLogCareAction(
                            selectedPlant.id,
                            'ABONO',
                            'Aplicación de fertilizante/humus',
                            '🧪'
                          )
                        }
                        className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-semibold flex flex-col items-center gap-1"
                      >
                        <FlaskConical className="w-4 h-4 text-amber-700" />
                        Abonar
                      </button>
                      <button
                        onClick={() =>
                          handleLogCareAction(
                            selectedPlant.id,
                            'PODA',
                            'Poda de hojas secas',
                            '✂️'
                          )
                        }
                        className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-[11px] font-semibold flex flex-col items-center gap-1"
                      >
                        <Scissors className="w-4 h-4 text-emerald-700" />
                        Podar
                      </button>
                      <button
                        onClick={() =>
                          handleLogCareAction(
                            selectedPlant.id,
                            'LIMPIEZA',
                            'Limpieza y rociado de hojas',
                            '✨'
                          )
                        }
                        className="p-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 text-[11px] font-semibold flex flex-col items-center gap-1"
                      >
                        <Sparkles className="w-4 h-4 text-sky-700" />
                        Limpiar Hojas
                      </button>
                    </div>
                  </div>

                  {/* Línea de tiempo del historial */}
                  <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-3">
                    <h4 className="text-xs font-bold text-stone-800">Historial de Cuidados</h4>
                    {selectedPlant.logs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start gap-3 pb-3 border-b border-stone-100 last:border-none last:pb-0"
                      >
                        <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center text-xs font-bold shrink-0">
                          {log.type === 'RIEGO'
                            ? '💧'
                            : log.type === 'ABONO'
                            ? '🧪'
                            : log.type === 'PODA'
                            ? '✂️'
                            : '✨'}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-stone-800">
                              {log.type} • Por {log.by}
                            </span>
                            <span className="text-[10px] text-stone-400">
                              {log.daysAgo === 0 ? 'Hoy' : `Hace ${log.daysAgo} días`}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-600 mt-0.5">{log.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================
            BARRA DE NAVEGACIÓN INFERIOR (MÓVIL TAB BAR)
           ========================================================= */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-stone-200 px-4 py-2 flex items-center justify-around z-30">
          <button
            onClick={() => {
              setSelectedPlantId(null);
              setActiveTab('home');
            }}
            className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl transition ${
              activeTab === 'home' && !selectedPlantId
                ? 'text-emerald-800 font-bold'
                : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px]">Hoy</span>
          </button>

          <button
            onClick={() => {
              setSelectedPlantId(null);
              setActiveTab('garden');
            }}
            className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl transition ${
              activeTab === 'garden' && !selectedPlantId
                ? 'text-emerald-800 font-bold'
                : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <Sprout className="w-5 h-5" />
            <span className="text-[10px]">Mi Jardín</span>
          </button>

          {/* Botón Central Flotante para Agregar Planta */}
          <button
            onClick={() => {
              setSelectedPlantId(null);
              setActiveTab('add');
            }}
            className={`flex items-center justify-center w-11 h-11 rounded-2xl shadow-md transition transform -mt-4 ${
              activeTab === 'add' && !selectedPlantId
                ? 'bg-amber-500 text-stone-950 scale-105'
                : 'bg-[#1B3B2B] text-white hover:bg-emerald-900'
            }`}
            title="Agregar nueva planta"
          >
            <Plus className="w-6 h-6" />
          </button>

          <button
            onClick={() => {
              setSelectedPlantId(null);
              setActiveTab('settings');
            }}
            className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-2xl transition ${
              activeTab === 'settings' && !selectedPlantId
                ? 'text-emerald-800 font-bold'
                : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <Sliders className="w-5 h-5" />
            <span className="text-[10px]">Temporada</span>
          </button>
        </div>
      </div>
    </div>
  );
}