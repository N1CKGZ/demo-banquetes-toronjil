export type MenuCategoryId =
  | 'todos'
  | 'banquetes'
  | 'horno'
  | 'desayunos'
  | 'entradas';

export interface MenuDish {
  id: string;
  code: string;
  name: string;
  category: Exclude<MenuCategoryId, 'todos'>;
  categoryLabel: string;
  pricePerGuest: number;
  minGuests: number;
  courses: string;
  leadTime: string;
  description: string;
  includes: string[];
  image: string;
  imageAlt: string;
  tag?: string;
}

export interface EventFormatOption {
  id: string;
  label: string;
  detail: string;
  basePrice: number;
  courses: number;
  minLeadDays: number;
}

export interface EventOccasionOption {
  id: string;
  label: string;
  suggestedGuests: number;
  suggestedFormat: string;
  note: string;
}

export interface ServiceTierOption {
  id: string;
  label: string;
  detail: string;
  pricePerGuest: number;
  includesWaiters: boolean;
}

export interface DeliveryZoneOption {
  id: string;
  label: string;
  coloniaHint: string;
  fee: number;
}

export const BUSINESS_INFO = {
  name: 'Banquetes El Toronjil',
  tagline: 'Cocina de Eventos & Catering',
  owner: 'Dagoberto Morales Ávila',
  addressShort: 'Col. Temixco II, Chilpancingo, Gro.',
  addressFull:
    'Calle Moisés Reyes Parra, Mza. 4, Lote 11, Col. Temixco II, C.P. 39089, Chilpancingo de los Bravo, Guerrero',
  phoneMobileDisplay: '747 108 4664',
  phoneMobileRaw: '527471084664',
  phoneOfficeDisplay: '747 491 3481',
  email: 'dago_beto00@hotmail.com',
  hoursSummary: 'Lun–Vie 08:00–18:30 · Sáb 08:00–20:00 · Dom 08:00–17:45',
  scheduleByDay: {
    0: { label: 'Domingo', open: 8 * 60, close: 17 * 60 + 45 },
    1: { label: 'Lunes', open: 8 * 60, close: 18 * 60 + 30 },
    2: { label: 'Martes', open: 8 * 60, close: 18 * 60 + 30 },
    3: { label: 'Miércoles', open: 8 * 60, close: 18 * 60 + 30 },
    4: { label: 'Jueves', open: 8 * 60, close: 18 * 60 + 30 },
    5: { label: 'Viernes', open: 8 * 60, close: 18 * 60 + 30 },
    6: { label: 'Sábado', open: 8 * 60, close: 20 * 60 },
  } as Record<number, { label: string; open: number; close: number }>,
};

export const MENU_CATEGORIES: { id: MenuCategoryId; label: string }[] = [
  { id: 'todos', label: 'Toda la carta' },
  { id: 'horno', label: 'Especialidades de horno' },
  { id: 'banquetes', label: 'Banquetes 3 tiempos' },
  { id: 'desayunos', label: 'Desayunos e institucional' },
  { id: 'entradas', label: 'Entradas y cremas' },
];

export const MENU_DISHES: MenuDish[] = [
  {
    id: 'pavo-horneado-toronjil',
    code: 'ET-01',
    name: 'Pavo horneado a las finas hierbas y cítricos',
    category: 'horno',
    categoryLabel: 'Especialidad de horno',
    pricePerGuest: 365,
    minGuests: 25,
    courses: 'Plato fuerte + 2 guarniciones',
    leadTime: 'Anticipación 72 h',
    description:
      'Nuestro clásico más pedido en Chilpancingo: pechuga y muslo horneados a fuego lento con mantequilla de toronjil, naranja agria, ajo rostizado y jugo espeso de su cocción.',
    includes: ['Salsa gravy de la casa', 'Papas cambray al romero', 'Zanahorias glaseadas y pan artesanal'],
    image: './images/menu-pavo.webp',
    imageAlt: 'Pechuga de pavo horneado en rebanadas con salsa gravy, ajo asado, zanahorias y hojas frescas de toronjil',
    tag: 'Especialidad de la casa',
  },
  {
    id: 'lomo-ciruela-pasilla',
    code: 'ET-02',
    name: 'Lomo de cerdo en reducción de ciruela y chile pasilla',
    category: 'horno',
    categoryLabel: 'Especialidad de horno',
    pricePerGuest: 325,
    minGuests: 30,
    courses: 'Banquete 3 tiempos',
    leadTime: 'Anticipación 72 h',
    description:
      'Medallones de lomo sellados en sartén y terminados al horno con glaseado agridulce de ciruela pasa y chile pasilla suave. Ideal para bodas, XV años y cenas formales.',
    includes: ['Crema o ensalada a elegir', 'Puré rústico de papa con perejil', 'Ejotes salteados al aceite de oliva'],
    image: './images/menu-lomo.webp',
    imageAlt: 'Medallones de lomo en salsa de ciruela y chile pasilla servidos con puré de papa y ejotes salteados',
    tag: 'Favorito en bodas',
  },
  {
    id: 'medallones-pipian-verde',
    code: 'ET-03',
    name: 'Medallones en pipián verde de pepita tostada',
    category: 'banquetes',
    categoryLabel: 'Banquete 3 tiempos',
    pricePerGuest: 295,
    minGuests: 30,
    courses: 'Banquete 3 tiempos',
    leadTime: 'Anticipación 48 h',
    description:
      'Homenaje a la mesa guerrerense: lomo o pechuga bañados en pipián verde molido al día con pepita criolla, tomatillo asado, hoja santa y tortillas recién hechas.',
    includes: ['Sopa seca o arroz tradicional', 'Tortillas de maíz azul y blanco', 'Aguas frescas de jamaica o limón'],
    image: './images/menu-guerrero.webp',
    imageAlt: 'Medallones de cerdo en pipián verde con semillas de calabaza tostadas y tortillas de maíz azul',
    tag: 'Sazón de Guerrero',
  },
  {
    id: 'banquete-gala-tres-tiempos',
    code: 'ET-04',
    name: 'Menú de Gala 3 Tiempos con mesa montada',
    category: 'banquetes',
    categoryLabel: 'Banquete 3 tiempos',
    pricePerGuest: 445,
    minGuests: 50,
    courses: 'Entrada + Fuerte + Postre',
    leadTime: 'Anticipación 7 días',
    description:
      'Servicio completo para recepciones y graduaciones: crema poblana o ensalada de higos, plato fuerte de pavo o lomo glaseado, postre individual y coordinación en salón.',
    includes: ['Degustación previa para 2 personas', 'Pan de mesa y mantequilla', 'Refresco, hielo y café americano'],
    image: './images/hero-mesa.webp',
    imageAlt: 'Mesa montada con platón de pavo horneado, vajilla de cerámica, copas de agua y mantelería de lino',
  },
  {
    id: 'desayuno-ejecutivo-institucional',
    code: 'ET-05',
    name: 'Desayuno Ejecutivo & Coffee Break Institucional',
    category: 'desayunos',
    categoryLabel: 'Desayunos e institucional',
    pricePerGuest: 215,
    minGuests: 20,
    courses: 'Fruta + Plato caliente + Café',
    leadTime: 'Anticipación 48 h',
    description:
      'Pensado para dependencias, cursos, congresos y juntas en Chilpancingo. Puntualidad estricta desde las 08:00 h, estación térmica y facturación fiscal completa.',
    includes: ['Chilaquiles verdes o rojos con pollo', 'Fruta fresca de temporada y pan dulce', 'Café de olla en garrafa y jugo natural'],
    image: './images/menu-desayuno.webp',
    imageAlt: 'Mesa de desayuno mexicano con café de olla en jarra de barro, chilaquiles verdes, pan dulce y fruta fresca',
    tag: 'Facturación CFDI',
  },
  {
    id: 'estacion-entradas-cremas',
    code: 'ET-06',
    name: 'Primer tiempo: Crema de poblano o Ensalada de higos',
    category: 'entradas',
    categoryLabel: 'Entradas y cremas',
    pricePerGuest: 145,
    minGuests: 25,
    courses: 'Primer tiempo o complemento',
    leadTime: 'Anticipación 48 h',
    description:
      'Cremas aterciopeladas de chile poblano tatemado o calabaza rostizada con pepitas, y ensaladas frescas con mix de hojas, queso de cabra, nuez tostada e higos de estación.',
    includes: ['Crutones de pan campesino', 'Vinagreta cítrica de miel y toronjil', 'Servicio emplatado o en sopera térmica'],
    image: './images/menu-entradas.webp',
    imageAlt: 'Tazón de crema verde con pepitas tostadas junto a plato de ensalada fresca con higos, queso de cabra y nueces',
  },
];

export const EVENT_OCCASIONS: EventOccasionOption[] = [
  {
    id: 'boda-xv',
    label: 'Boda o XV Años',
    suggestedGuests: 120,
    suggestedFormat: 'gala-3',
    note: 'Incluye coordinación con salón y prueba de menú programada.',
  },
  {
    id: 'graduacion-social',
    label: 'Graduación o Posada',
    suggestedGuests: 80,
    suggestedFormat: 'clasico-3',
    note: 'Porciones generosas con servicio ágil para mesas de 10 personas.',
  },
  {
    id: 'institucional',
    label: 'Institucional / Congreso',
    suggestedGuests: 50,
    suggestedFormat: 'desayuno',
    note: 'Entrega desde 08:00 h con factura CFDI y constancia de proveedor.',
  },
  {
    id: 'familiar-pavo',
    label: 'Cena Familiar / Pavo',
    suggestedGuests: 35,
    suggestedFormat: 'dos-tiempos',
    note: 'Ideal para reuniones en casa, bautizos o pedidos navideños.',
  },
];

export const EVENT_FORMATS: EventFormatOption[] = [
  {
    id: 'desayuno',
    label: 'Desayuno / Coffee Break',
    detail: 'Fruta, chilaquiles o enchiladas, pan dulce y café de olla',
    basePrice: 215,
    courses: 2,
    minLeadDays: 2,
  },
  {
    id: 'dos-tiempos',
    label: 'Banquete 2 Tiempos',
    detail: 'Entrada o pasta + plato fuerte tradicional con guarnición',
    basePrice: 265,
    courses: 2,
    minLeadDays: 4,
  },
  {
    id: 'clasico-3',
    label: 'Banquete 3 Tiempos Clásico',
    detail: 'Crema o ensalada + lomo o pipián + postre individual',
    basePrice: 335,
    courses: 3,
    minLeadDays: 5,
  },
  {
    id: 'gala-3',
    label: 'Gran Gala 3 Tiempos (Pavo / Lomo)',
    detail: 'Entrada de estación + pavo horneado o lomo pasilla + postre y café',
    basePrice: 435,
    courses: 3,
    minLeadDays: 7,
  },
];

export const ENTRADA_CHOICES = [
  'Crema de chile poblano con pepita tostada',
  'Ensalada de hojas frescas, higo, nuez y queso de cabra',
  'Pasta cremosa al cilantro y parmesano',
  'Fruta de estación con miel y granola (Desayunos)',
];

export const FUERTE_CHOICES = [
  'Pavo horneado a las finas hierbas y cítricos',
  'Lomo de cerdo en reducción de ciruela y chile pasilla',
  'Medallones en pipián verde tradicional de Guerrero',
  'Pechuga rellena de espinaca y queso en salsa poblana',
  'Chilaquiles verdes o rojos con pollo deshebrado (Desayunos)',
];

export const SERVICE_TIERS: ServiceTierOption[] = [
  {
    id: 'charolas',
    label: 'Entrega en charolas térmicas',
    detail: 'Alimentos listos para servir en contenedores térmicos y salsas aparte.',
    pricePerGuest: 0,
    includesWaiters: false,
  },
  {
    id: 'meseros',
    label: 'Servicio con meseros y loza',
    detail: 'Personal uniformado (1 mesero cada 15 invitados), vajilla y cubertería.',
    pricePerGuest: 55,
    includesWaiters: true,
  },
  {
    id: 'integral',
    label: 'Montaje integral de mesa',
    detail: 'Loza, cristalería, mantelería de lino, servilleta de tela y equipo de meseros.',
    pricePerGuest: 95,
    includesWaiters: true,
  },
];

export const DELIVERY_ZONES: DeliveryZoneOption[] = [
  {
    id: 'temixco-centro',
    label: 'Temixco / Centro / Universal / Burócratas',
    coloniaHint: 'Zona urbana principal de Chilpancingo',
    fee: 0,
  },
  {
    id: 'norte-sur',
    label: 'Loma Bonita / Haciendita / Ciudad de los Servicios',
    coloniaHint: 'Traslado y montaje en salón o dependencia',
    fee: 350,
  },
  {
    id: 'periferia',
    label: 'Petaquillas / Zumpango / Tixtla / Jardines exteriores',
    coloniaHint: 'Cobertura regional zona centro de Guerrero',
    fee: 750,
  },
];
