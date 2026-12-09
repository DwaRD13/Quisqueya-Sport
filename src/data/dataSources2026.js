// Registro de trazabilidad de fuentes deportivas 2026 y noticias verificadas
// Fecha de consulta: 2026-12-09

export const NEWS_2026 = [
  {
    id: 'news-lidom-2026',
    league: 'lidom',
    date: 'Diciembre 2026',
    tag: 'LIDOM 2026-27 • En Curso',
    verificationLevel: 'verified_media',
    sourceName: 'LIDOM / El Caribe / EnSegundos',
    title: 'Estrellas Orientales lideran la Serie Regular 2026-27 rumbo al cierre del 22 de diciembre',
    summary:
      'Con marca de 22-16 (.579), las Estrellas encabezan la tabla seguidas de cerca por Licey (21-17) y Escogido (21-17) en la recta final hacia el Round Robin.',
    image: '/assets/venues/baseball/estadio-tetelo-vargas.png',
    imageCredit: 'Estadio Tetelo Vargas • CC BY-SA 4.0',
  },
  {
    id: 'news-lnb-2026',
    league: 'lnb',
    date: 'Temporada 2026',
    tag: 'Súper Liga LNB 2026',
    verificationLevel: 'verified_media',
    sourceName: 'Acento / Diario Libre / El Caribe',
    title: 'Gigantes de San Francisco conquistan su 3er título LNB al vencer 4-2 a Metros de Santiago',
    summary:
      'La temporada 2026 se expandió a 9 equipos con el debut de Héroes de Moca y el traslado oficial de Titanes del Sur a San Cristóbal. Charles Brown Jr. fue MVP de la Final.',
    image: '/assets/venues/basketball/gran-arena-del-cibao.jpg',
    imageCredit: 'Gran Arena del Cibao • CC BY-SA 4.0 (Jos1950)',
  },
  {
    id: 'news-lidove-2026',
    league: 'lidove',
    date: 'Temporada 2026',
    tag: 'LIBEVE / Verano 2026',
    verificationLevel: 'verified_media',
    sourceName: 'El Nacional / COLIMDO / Momento Deportivo',
    title: 'Mineros de Bonao logran el bicampeonato 2026 barriendo 4-0 a Atléticos de Puerto Plata',
    summary:
      'El circuito de verano creció a 8 franquicias en 2026 con las expansiones Capitanes de Salcedo (Circuito Norte) y Mangueros de Baní (Circuito Cibao Sur).',
    image: '/assets/venues/baseball/estadio-jose-briceno.jpg',
    imageCredit: 'Estadio José Briceño • CC BY 4.0 (Anthony liriano)',
  },
  {
    id: 'news-reinas-2026',
    league: 'lvs',
    date: 'Santo Domingo 2026',
    tag: 'JCC Santo Domingo 2026 • Oro',
    verificationLevel: 'official',
    sourceName: 'NORCECA / JCC 2026 / Acento',
    title: 'Reinas del Caribe conquistan invictas (5-0) su 7mo oro consecutivo en JCC Santo Domingo 2026',
    summary:
      'Vencieron 3-0 a Colombia (25-19, 25-19, 25-21) en el Palacio del Voleibol Ricardo Arias; Yonkaira Peña fue electa MVP. La LVS nacional no celebró edición en 2026.',
    image: '/assets/events/reinas-del-caribe-podio.jpg',
    imageCredit: 'Reinas del Caribe • CC BY-SA 4.0 (Laslovarga)',
  },
];

export const DATA_SOURCES_REGISTRY = [
  {
    id: 'src-lidom-cal',
    data: 'Calendario LIDOM 2026-27 (Inicio 16 oct 2026, fin regular 22 dic 2026, Round Robin/Final ene 2027)',
    source: 'LIDOM Oficial / Revista Mercado',
    url: 'https://lidom.com',
    season: '2026-2027',
    consultedAt: '2026-12-09',
    status: 'official',
  },
  {
    id: 'src-lidom-standings',
    data: 'Posiciones LIDOM 2026-27 (corte 1ra semana dic 2026)',
    source: 'El Caribe / EnSegundos / World Baseball News',
    url: 'https://www.elcaribe.com.do',
    season: '2026-2027',
    consultedAt: '2026-12-09',
    status: 'verified_media',
  },
  {
    id: 'src-lnb-2026',
    data: 'Súper Liga LNB 2026 (9 franquicias, expansión Héroes de Moca, Gigantes SFM campeón 4-2 vs Metros, MVP Charles Brown Jr.)',
    source: 'Acento / Diario Libre / El Caribe / CDN Deportes',
    url: 'https://acento.com.do',
    season: '2026',
    consultedAt: '2026-12-09',
    status: 'verified_media',
  },
  {
    id: 'src-lidove-2026',
    data: 'Liga de Verano LIBEVE 2026 (8 equipos, Circuitos Norte y Cibao Sur, Mineros de Bonao campeón 4-0 vs Atléticos PP)',
    source: 'COLIMDO / El Nacional / Listín Diario / El Seis',
    url: 'https://colimdo.org',
    season: '2026',
    consultedAt: '2026-12-09',
    status: 'verified_media',
  },
  {
    id: 'src-voleibol-2026',
    data: 'Reinas del Caribe Oro JCC Santo Domingo 2026 (5-0, 3-0 vs Colombia, MVP Yonkaira Peña) y estado LVS (última edición nacional 2021)',
    source: 'NORCECA / JCC 2026 / El Nuevo Diario',
    url: 'https://norceca.net',
    season: '2026',
    consultedAt: '2026-12-09',
    status: 'official',
  },
];
