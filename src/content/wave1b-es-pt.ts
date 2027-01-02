// Wave-1B i18n content & hreflang cluster registry for CouchLobby (es LATAM + pt-BR).
// Pricing truth (portfolio_registry.json): 100% free core (100 games, 8 daily puzzles,
// up to 16 active players free); optional $4.99 one-time 72h Weekend Party Pass (up to 32 active players).

export type Wave1bLocale = 'es' | 'pt-BR';
export type Wave1bClusterId = 'vs-jackbox' | 'remote-teams' | 'one-phone';

export interface Wave1bCluster {
  id: Wave1bClusterId;
  enPath: string;
  esPath: string;
  ptPath: string;
}

// IMPORTANT: enPath MUST match the exact English canonical byte-for-byte,
// including trailing slash presence/absence (/collections/one-phone-pass-and-play has NO trailing slash).
export const WAVE1B_CLUSTERS: readonly Wave1bCluster[] = [
  {
    id: 'vs-jackbox',
    enPath: '/vs-jackbox/',
    esPath: '/es/alternativa-jackbox/',
    ptPath: '/pt/alternativa-jackbox/',
  },
  {
    id: 'remote-teams',
    enPath: '/for-remote-teams/',
    esPath: '/es/juegos-para-zoom-equipos/',
    ptPath: '/pt/jogos-para-zoom-equipes/',
  },
  {
    id: 'one-phone',
    enPath: '/collections/one-phone-pass-and-play',
    esPath: '/es/juegos-con-un-solo-celular/',
    ptPath: '/pt/jogos-com-um-celular/',
  },
] as const;

export const WAVE1B_SUBPAGE_PATHS: readonly string[] = WAVE1B_CLUSTERS.flatMap(c => [c.esPath, c.ptPath]);

export function clusterForPath(pathname: string): Wave1bCluster | undefined {
  return WAVE1B_CLUSTERS.find(c => c.enPath === pathname || c.esPath === pathname || c.ptPath === pathname);
}

export function clusterAlternateEntries(cluster: Wave1bCluster): ReadonlyArray<{ hreflang: string; path: string }> {
  return [
    { hreflang: 'en', path: cluster.enPath },
    { hreflang: 'es', path: cluster.esPath },
    { hreflang: 'pt-BR', path: cluster.ptPath },
    { hreflang: 'pt', path: cluster.ptPath },
    { hreflang: 'x-default', path: cluster.enPath },
  ];
}

export interface Wave1bAiPreset {
  id: string;
  label: string;
  occasion: string;
  groupVibe: string;
  insideJokes: [string, string, string];
  playerCount: number;
  tone: 'cozy-pg' | 'playful' | 'roast-pg';
}

export interface Wave1bAiWidgetCopy {
  locale: Wave1bLocale;
  kicker: string;
  heading: string;
  lead: string;
  presetsLabel: string;
  occasionLabel: string;
  occasionPlaceholder: string;
  vibeLabel: string;
  vibePlaceholder: string;
  jokesLabel: string;
  jokesPlaceholder: string;
  playersLabel: string;
  toneLabel: string;
  tones: ReadonlyArray<{ value: 'cozy-pg' | 'playful' | 'roast-pg'; label: string }>;
  privacyNote: string;
  submitLabel: string;
  busyLabel: string;
  copyLabel: string;
  copiedLabel: string;
  roundTabs: { trivia: string; splitDilemma: string; hotTakeCourt: string };
  revealLabel: string;
  optionALabel: string;
  optionBLabel: string;
  defenseLabel: string;
  curveballLabel: string;
  errorFallback: string;
  presets: readonly Wave1bAiPreset[];
}

export const AI_PACK_WIDGET_COPY: Record<Wave1bLocale, Wave1bAiWidgetCopy> = {
  es: {
    locale: 'es',
    kicker: 'PAQUETE PERSONALIZADO CON IA EN ESPAÑOL',
    heading: 'Genera 15 cartas con los chistes internos de tu grupo',
    lead: 'Escribe la ocasión y hasta 5 anécdotas sin datos privados. En segundos recibes 3 rondas completas en español listas para leer en voz alta o proyectar en la tele.',
    presetsLabel: 'Plantillas rápidas:',
    occasionLabel: 'Ocasión de la reunión',
    occasionPlaceholder: 'Ej.: Cumpleaños 30 de Camila en la terraza',
    vibeLabel: 'Estilo del grupo',
    vibePlaceholder: 'Ej.: Amigos de la universidad',
    jokesLabel: 'Chistes internos (separados por coma, máx. 5)',
    jokesPlaceholder: 'Ej.: la lasaña quemada, llegar tarde al aeropuerto, karaoke a las 2 a. m.',
    playersLabel: 'Jugadores (2–32)',
    toneLabel: 'Tono de humor',
    tones: [
      { value: 'cozy-pg', label: 'Relajado familiar (PG)' },
      { value: 'playful', label: 'Juguetón y pícaro (PG)' },
      { value: 'roast-pg', label: 'Broma amistosa (PG)' },
    ],
    privacyNote: 'Sin correos, teléfonos ni enlaces: usa apodos y momentos divertidos. 100% apto para todo público.',
    submitLabel: 'Generar 15 cartas en español',
    busyLabel: 'Preparando tus 15 cartas en español…',
    copyLabel: 'Copiar guion de 15 cartas',
    copiedLabel: 'Guion de 15 cartas copiado',
    roundTabs: {
      trivia: 'Ronda 1 · Trivia',
      splitDilemma: 'Ronda 2 · Dilema Dividido',
      hotTakeCourt: 'Ronda 3 · Tribunal de Polémicas',
    },
    revealLabel: 'Ver respuesta',
    optionALabel: 'Opción A',
    optionBLabel: 'Opción B',
    defenseLabel: 'Defensa',
    curveballLabel: 'Contraataque',
    errorFallback: 'No se pudo generar el paquete ahora mismo. Revisa los campos e inténtalo de nuevo.',
    presets: [
      {
        id: 'fiesta-casa',
        label: 'Noche en la sala',
        occasion: 'Noche de juegos en la sala con amigos',
        groupVibe: 'Amigos de toda la vida',
        insideJokes: ['el asado quemado', 'llegar tarde con café helado', 'el DJ que cambia la canción'],
        playerCount: 8,
        tone: 'playful',
      },
      {
        id: 'zoom-equipo',
        label: 'Viernes en Zoom',
        occasion: 'Viernes de equipo remoto por Zoom',
        groupVibe: 'Equipo de producto y diseño',
        insideJokes: ['hablar en silencio con el micrófono apagado', 'la pregunta rápida a las 4:58 p. m.', 'compartir la pestaña equivocada'],
        playerCount: 12,
        tone: 'cozy-pg',
      },
      {
        id: 'un-celular',
        label: 'Viaje con 1 celular',
        occasion: 'Sobremesa familiar con un solo celular',
        groupVibe: 'Primos y amigos en viaje',
        insideJokes: ['pelear por el último pan calientito', 'tomar la salida equivocada', 'cantar mal el coro en el auto'],
        playerCount: 6,
        tone: 'roast-pg',
      },
    ],
  },
  'pt-BR': {
    locale: 'pt-BR',
    kicker: 'PACOTE PERSONALIZADO COM IA EM PORTUGUÊS',
    heading: 'Gere 15 cartas com as piadas internas da sua turma',
    lead: 'Informe a ocasião e até 5 histórias internas sem dados pessoais. Receba na hora 3 rodadas completas em português prontas para a TV, Zoom ou roda de amigos.',
    presetsLabel: 'Modelos prontos:',
    occasionLabel: 'Ocasião do encontro',
    occasionPlaceholder: 'Ex.: Aniversário de 30 anos da Camila',
    vibeLabel: 'Clima da turma',
    vibePlaceholder: 'Ex.: Amigos da faculdade',
    jokesLabel: 'Piadas internas (separadas por vírgula, máx. 5)',
    jokesPlaceholder: 'Ex.: o churrasco atrasado, chegar com café gelado, karaokê às 2h da manhã',
    playersLabel: 'Jogadores (2–32)',
    toneLabel: 'Tom das rodadas',
    tones: [
      { value: 'cozy-pg', label: 'Leve e família (PG)' },
      { value: 'playful', label: 'Resenha animada (PG)' },
      { value: 'roast-pg', label: 'Zoeira amigável (PG)' },
    ],
    privacyNote: 'Sem e-mails, telefones ou links: use apelidos e histórias engraçadas. 100% seguro para todos.',
    submitLabel: 'Gerar 15 cartas em português',
    busyLabel: 'Montando suas 15 cartas em português…',
    copyLabel: 'Copiar roteiro das 15 cartas',
    copiedLabel: 'Roteiro de 15 cartas copiado',
    roundTabs: {
      trivia: 'Rodada 1 · Trivia',
      splitDilemma: 'Rodada 2 · Dilema Dividido',
      hotTakeCourt: 'Rodada 3 · Tribunal das Polêmicas',
    },
    revealLabel: 'Ver resposta',
    optionALabel: 'Opção A',
    optionBLabel: 'Opção B',
    defenseLabel: 'Defesa',
    curveballLabel: 'Virada da acusação',
    errorFallback: 'Não foi possível gerar o pacote agora. Confira os campos e tente novamente.',
    presets: [
      {
        id: 'festa-sala',
        label: 'Noite na sala',
        occasion: 'Noite de jogos na sala com a turma',
        groupVibe: 'Amigos de longa data',
        insideJokes: ['o churrasco que atrasou duas horas', 'chegar atrasado com café gelado', 'trocar a música no meio do refrão'],
        playerCount: 8,
        tone: 'playful',
      },
      {
        id: 'zoom-equipe',
        label: 'Happy hour no Zoom',
        occasion: 'Sexta-feira da equipe remota no Zoom',
        groupVibe: 'Time de produto e design',
        insideJokes: ['falar com o microfone no mudo', 'a perguntinha rápida às 17h58', 'compartilhar a aba errada na call'],
        playerCount: 12,
        tone: 'cozy-pg',
      },
      {
        id: 'um-celular',
        label: 'Roda com 1 celular',
        occasion: 'Churrasco e viagem com um só celular',
        groupVibe: 'Primos e amigos na roda',
        insideJokes: ['disputar o último pão de alho', 'errar a saída da estrada', 'inventar a letra no karaokê'],
        playerCount: 6,
        tone: 'roast-pg',
      },
    ],
  },
};

export interface HomeSubpageLink {
  path: string;
  tag: string;
  title: string;
  summary: string;
}

export const HOME_SUBPAGE_LINKS: Record<Wave1bLocale, { heading: string; intro: string; items: readonly HomeSubpageLink[] }> = {
  es: {
    heading: 'Guías en español para cada reunión',
    intro: 'Elige tu formato favorito: noche de juegos tipo Jackbox en la tele, dinámicas rápidas para Zoom o partidas con un solo celular.',
    items: [
      {
        path: '/es/alternativa-jackbox/',
        tag: 'Comparativa · TV y Zoom',
        title: 'Alternativa gratis a Jackbox en español',
        summary: '100 juegos gratis y salas hasta 16 personas sin comprar paquetes de US$30 ni instalar nada.',
      },
      {
        path: '/es/juegos-para-zoom-equipos/',
        tag: 'Equipos remotos · 5–15 min',
        title: 'Juegos gratis para Zoom y equipos remotos',
        summary: 'Dinámicas seguras para el trabajo sin registro ni correo corporativo, hasta 32 personas con pase opcional.',
      },
      {
        path: '/es/juegos-con-un-solo-celular/',
        tag: 'Un solo teléfono · Sin Wi-Fi',
        title: 'Juegos de fiesta con un solo celular',
        summary: 'Tarjetas secretas que se ocultan al soltar la pantalla para cenas, sobremesas y viajes.',
      },
    ],
  },
  'pt-BR': {
    heading: 'Guias em português para cada ocasião',
    intro: 'Escolha o formato ideal para o seu grupo: alternativa grátis ao Jackbox na TV, quebra-gelo no Zoom ou jogos com um só celular.',
    items: [
      {
        path: '/pt/alternativa-jackbox/',
        tag: 'Comparativo · TV e Zoom',
        title: 'Alternativa grátis ao Jackbox no navegador',
        summary: '100 jogos grátis para até 16 pessoas sem baixar app nem pagar caro em pacotes fechados.',
      },
      {
        path: '/pt/jogos-para-zoom-equipes/',
        tag: 'Equipes remotas · 5–15 min',
        title: 'Jogos grátis para Zoom, Meet e equipes',
        summary: 'Dinâmicas leves sem cadastro e sem e-mail corporativo; até 32 pessoas com passe opcional de 72 h.',
      },
      {
        path: '/pt/jogos-com-um-celular/',
        tag: 'Um só celular · Sem Wi-Fi',
        title: 'Jogos de festa com um só celular na roda',
        summary: 'Cartas secretas com toque seguro para churrasco, viagem e sala cheia sem instalar nada.',
      },
    ],
  },
};

export interface Wave1bComparisonTable {
  caption: string;
  colA: string;
  colB: string;
  rows: ReadonlyArray<{ group: string; a: string; b: string }>;
  note: string;
}

export interface Wave1bPlaybookCard {
  badge: string;
  title: string;
  summary: string;
  steps: readonly string[];
}

export interface Wave1bGamePick {
  slug: string;
  name: string;
  players: string;
  duration: string;
  pitch: string;
}

export interface Wave1bSubpage {
  clusterId: Wave1bClusterId;
  locale: Wave1bLocale;
  htmlLang: 'es' | 'pt-BR';
  ogLocale: 'es_419' | 'pt_BR';
  ogAlternates: readonly string[];
  path: string;
  homePath: '/es/' | '/pt/';
  homeLabel: string;
  title: string;
  description: string;
  kicker: string;
  h1: string;
  lead: string;
  freePill: string;
  primaryCta: string;
  secondaryCta: string;
  languageNote: string;
  aiPresetId: string;
  comparison?: Wave1bComparisonTable;
  playbooksHeading: string;
  playbooks: readonly Wave1bPlaybookCard[];
  gamesHeading: string;
  gamesLead: string;
  games: readonly Wave1bGamePick[];
  gamePlayLabel: string;
  gameRulesLabel: string;
  passKicker: string;
  passHeading: string;
  passOffer: string;
  passBullets: readonly string[];
  passCta: string;
  passPricingLink: string;
  faqHeading: string;
  faq: ReadonlyArray<readonly [string, string]>;
  siblingsHeading: string;
  disclosure?: string;
  privacyLabel: string;
  termsLabel: string;
  pricingLabel: string;
  enSwitchLabel: string;
}

export const WAVE1B_SUBPAGES: readonly Wave1bSubpage[] = [
  // 1. ES · vs Jackbox
  {
    clusterId: 'vs-jackbox',
    locale: 'es',
    htmlLang: 'es',
    ogLocale: 'es_419',
    ogAlternates: ['es_ES', 'en_US', 'pt_BR'],
    path: '/es/alternativa-jackbox/',
    homePath: '/es/',
    homeLabel: 'Inicio en español',
    title: 'Alternativa gratis a Jackbox en español y sin descargar',
    description: '¿Buscas juegos tipo Jackbox gratis en el navegador? Reúne hasta 16 personas sin comprar paquetes de US$30. Modo TV, Zoom y rondas con IA en español.',
    kicker: 'COMPARATIVA HONESTA · TV Y ZOOM',
    h1: 'Alternativa gratis a Jackbox: juega en la tele o en Zoom sin instalar nada',
    lead: 'Si tu grupo quiere jugar desde el celular en cinco minutos sin comprar paquetes de US$30 ni abrir Steam, CouchLobby corre 100% en el navegador con salas gratis para hasta 16 personas y rondas de chistes internos en español.',
    freePill: '100 juegos gratis · Salas hasta 16 personas · Sin descargas ni registro',
    primaryCta: 'Crear sala gratis ahora',
    secondaryCta: 'Probar generador de rondas en español',
    languageNote: 'Los paquetes de fiesta con IA se generan en español al instante; los nombres de los minijuegos en la sala se mantienen en inglés con guía clara en pantalla.',
    aiPresetId: 'fiesta-casa',
    comparison: {
      caption: 'CouchLobby vs Jackbox Party Packs: comparación directa para anfitriones',
      colA: 'CouchLobby (navegador)',
      colB: 'Jackbox Party Packs',
      rows: [
        {
          group: 'Instalación y dispositivo anfitrión',
          a: 'Cero descargas. Abre una pestaña en tu laptop, tablet o celular y comparte el código de sala de 4 letras.',
          b: 'Una persona compra e instala el paquete en Steam, consola o tienda digital antes de empezar.',
        },
        {
          group: 'Precio y límite gratuito',
          a: '100 juegos originales gratis + 8 retos diarios y salas en vivo gratis para hasta 16 jugadores activos.',
          b: 'Cada paquete suele costar alrededor de US$25–US$35 (con 5 juegos) y las demás entregas se venden por separado.',
        },
        {
          group: 'Idioma y chistes internos',
          a: 'Generador de paquetes con IA en español al instante con anécdotas reales de tu grupo, sin crear cuenta.',
          b: 'La mayoría de los paquetes clásicos están en inglés; solo algunas entregas recientes incluyen subtítulos o traducción parcial.',
        },
        {
          group: 'Grupos grandes (17–32 personas)',
          a: 'Opcional: Weekend Party Pass de US$4.99 por 72 horas (pago único, sin suscripción ni renovación automática) para salas nuevas de hasta 32 jugadores activos.',
          b: 'Los cupos de jugadores activos suelen rondar 4–8 personas por juego, con modo audiencia aparte según el título.',
        },
      ],
      note: 'Si alguien en tu grupo ya compró un paquete de Jackbox y todos quieren ese título exacto, úsenlo en la tele. Si están en una laptop prestada, en Zoom o quieren jugar gratis ya mismo en español, CouchLobby arranca en 10 segundos.',
    },
    playbooksHeading: 'Cómo montar tu noche estilo Jackbox en 3 pasos',
    playbooks: [
      {
        badge: 'Paso 1 · Pantalla compartida',
        title: 'Conecta tu laptop a la tele o comparte ventana en Zoom',
        summary: 'No hace falta consola ni smart TV especial: cualquier navegador moderno sirve como tablero principal.',
        steps: [
          'Presiona «Crear sala gratis ahora» para generar tu código de sala de 4 letras.',
          'Activa la vista de TV para mostrar el marcador y el código en pantalla grande.',
        ],
      },
      {
        badge: 'Paso 2 · Celulares como control',
        title: 'Cada invitado entra con el código en su celular',
        summary: 'Sin descargar apps ni pedir correo electrónico; las pistas secretas se quedan solo en cada teléfono.',
        steps: [
          'Cada persona abre couchlobby.com en el navegador de su celular y escribe las 4 letras.',
          'Confirma en el contador que todos estén dentro antes de iniciar la primera ronda.',
        ],
      },
      {
        badge: 'Paso 3 · Variedad + chistes internos',
        title: 'Alterna deducción, dilemas y rondas de IA en español',
        summary: 'Combina juegos rápidos de 5 minutos con un paquete personalizado hecho con las historias de tu grupo.',
        steps: [
          'Empieza con Word Mole o Flash Buzzer para romper el hielo.',
          'Cierra con tus 15 cartas personalizadas en español generadas abajo.',
        ],
      },
    ],
    gamesHeading: '4 juegos gratuitos favoritos para empezar',
    gamesLead: 'Todos funcionan directo en el navegador sin descargar apps; revisa el cupo de cada juego antes de elegir.',
    games: [
      { slug: 'word-mole', name: 'Word Mole', players: '3–12 jugadores', duration: '5–10 min', pitch: 'Casi todos reciben la misma palabra secreta; descubre quién improvisa pistas sin saberla.' },
      { slug: 'wit-duel', name: 'Wit Duel', players: '3–12 jugadores', duration: '5–10 min', pitch: 'Respuestas anónimas ingeniosas en pantalla grande y votación en vivo desde el celular.' },
      { slug: 'split-dilemma', name: 'Split Dilemma', players: '2–20 jugadores', duration: '5–10 min', pitch: 'Dos opciones absurdas, voto simultáneo y debate inmediato en el sofá o por videollamada.' },
      { slug: 'flash-buzzer', name: 'Flash Buzzer', players: '2–50 jugadores', duration: '5 min', pitch: 'Convierte cada celular en un timbre de concurso en vivo cuando el anfitrión activa la señal.' },
    ],
    gamePlayLabel: 'Jugar gratis',
    gameRulesLabel: 'Ver reglas',
    passKicker: 'OPCIONAL · SOLO PAGA EL ANFITRIÓN',
    passHeading: '¿Van a ser entre 17 y 32 personas este fin de semana?',
    passOffer: 'Los 100 juegos y las salas hasta 16 personas siempre son gratis. Si organizas una reunión grande o quieres enviar tu mazo personalizado a cada celular, el Weekend Party Pass cuesta US$4.99 por 72 horas (pago único, sin suscripción ni renovación automática).',
    passBullets: [
      'Salas nuevas de hasta 32 jugadores activos durante 72 horas (límite individual de cada juego vigente).',
      'Envía tus paquetes con IA y chistes internos en vivo a todos los celulares conectados.',
      'Panel de control del anfitrión con cola de 3 actos, filtro familiar PG y pantalla limpia sin anuncios.',
    ],
    passCta: 'Abrir Weekend Party Pass (US$4.99)',
    passPricingLink: 'Ver detalles completos de precios',
    faqHeading: 'Preguntas frecuentes sobre alternativas a Jackbox',
    faq: [
      ['¿Necesito consola, Steam o descargar una app?', 'No. CouchLobby funciona directamente en el navegador de tu laptop, tablet o celular. Solo creas una sala gratis y compartes el código de 4 letras con tus invitados.'],
      ['¿Se puede jugar en español con chistes de mi grupo?', 'Sí. El generador de paquetes con IA de esta misma página crea 15 cartas en español latinoamericano natural con los chistes internos de tu grupo. Los nombres de los minijuegos en la sala se mantienen en inglés con guía clara.'],
      ['¿Cuánto cuesta si somos más de 16 personas?', 'Hasta 16 jugadores activos es 100% gratis. Para grupos de 17 a 32 personas existe el Weekend Party Pass opcional por US$4.99 por 72 horas (pago único, sin suscripción ni renovación automática). Solo paga el anfitrión.'],
      ['¿Puedo jugar títulos oficiales de Jackbox en CouchLobby?', 'No. CouchLobby incluye 100 juegos originales creados para el navegador. Si buscas un título específico de Jackbox, conviene revisar qué Party Pack oficial lo incluye.'],
    ],
    siblingsHeading: 'Más guías en español de CouchLobby',
    disclosure: 'Comparativa independiente publicada por CouchLobby. Jackbox y The Jackbox Party Pack son marcas registradas de Jackbox Games, Inc., citadas únicamente con fines descriptivos de comparación. CouchLobby no está afiliado, patrocinado ni respaldado por Jackbox Games.',
    privacyLabel: 'Privacidad',
    termsLabel: 'Condiciones y reembolsos',
    pricingLabel: 'Weekend Pass (US$4.99)',
    enSwitchLabel: 'English',
  },

  // 2. PT-BR · vs Jackbox
  {
    clusterId: 'vs-jackbox',
    locale: 'pt-BR',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    ogAlternates: ['en_US', 'es_419'],
    path: '/pt/alternativa-jackbox/',
    homePath: '/pt/',
    homeLabel: 'Início em português',
    title: 'Alternativa grátis ao Jackbox no navegador e em português',
    description: 'Jogue no estilo Jackbox direto no navegador, sem comprar pacotes caros nem baixar app. Até 16 pessoas grátis na TV ou Zoom + rodadas em português.',
    kicker: 'COMPARATIVO HONESTO · TV E ZOOM',
    h1: 'Alternativa grátis ao Jackbox: jogos na TV ou Zoom direto pelo celular',
    lead: 'Quer reunir a turma na tela da TV ou numa call sem gastar mais de US$ 30 em pacotes fechados nem instalar nada? O CouchLobby roda direto no navegador para até 16 pessoas grátis — com gerador de rodadas personalizadas em português.',
    freePill: '100 jogos grátis · Salas grátis até 16 pessoas · Sem baixar nada',
    primaryCta: 'Criar sala grátis agora',
    secondaryCta: 'Testar gerador de rodadas em português',
    languageNote: 'Os pacotes de festa com IA são gerados em português na hora; os nomes dos minijogos na sala ficam em inglês com orientação simples na tela.',
    aiPresetId: 'festa-sala',
    comparison: {
      caption: 'CouchLobby vs Jackbox Party Packs: o que muda para quem organiza',
      colA: 'CouchLobby (navegador)',
      colB: 'Jackbox Party Packs',
      rows: [
        {
          group: 'Instalação e preparo',
          a: 'Zero download. Abra no navegador do notebook, tablet ou celular e passe o código de sala de 4 letras.',
          b: 'O anfitrião precisa comprar e instalar o pacote no PC (Steam), console ou loja compatível.',
        },
        {
          group: 'Preço e versão gratuita',
          a: '100 jogos originais grátis + 8 desafios diários e salas ao vivo grátis para até 16 jogadores ativos.',
          b: 'Cada pacote geralmente custa por volta de US$ 25–US$ 35 (cerca de 5 jogos), vendidos separadamente.',
        },
        {
          group: 'Português e piadas internas',
          a: 'Gerador de pacotes com IA em português do Brasil na hora usando as piadas internas da sua turma, sem cadastro.',
          b: 'Grande parte dos pacotes antigos só existe em inglês, dificultando partidas rápidas com quem não lê inglês fluente.',
        },
        {
          group: 'Turmas maiores (17–32 pessoas)',
          a: 'Opcional: Weekend Party Pass por US$ 4,99 por 72 horas (pagamento único, sem assinatura nem renovação automática) para até 32 jogadores em uma nova sala.',
          b: 'A maioria dos jogos limita jogadores ativos entre 4 e 8, usando modo plateia separado conforme o título.',
        },
      ],
      note: 'Se alguém da turma já tem um pacote específico do Jackbox instalado e todo mundo quer aquele título, aproveite na TV. Se você quer começar em 10 segundos sem baixar nada e com rodadas em português, o CouchLobby resolve na hora.',
    },
    playbooksHeading: 'Como rodar sua noite estilo Jackbox em 3 passos',
    playbooks: [
      {
        badge: 'Passo 1 · Tela compartilhada',
        title: 'Ligue o notebook na TV ou compartilhe a aba no Zoom',
        summary: 'Não precisa de console nem smart TV especial: qualquer navegador atualizado exibe o placar.',
        steps: [
          'Clique em «Criar sala grátis agora» para gerar o código de sala de 4 letras.',
          'Ative o modo TV para deixar o código e o placar bem visíveis no sofá.',
        ],
      },
      {
        badge: 'Passo 2 · Celular como controle',
        title: 'Cada convidado entra pelo navegador do próprio celular',
        summary: 'Sem baixar app nem criar conta; cartas e pistas secretas ficam privadas em cada aparelho.',
        steps: [
          'A turma acessa couchlobby.com no celular e digita as 4 letras da sala.',
          'Confira o contador de jogadores na tela do anfitrião antes de largar a rodada.',
        ],
      },
      {
        badge: 'Passo 3 · Variedade + resenha em português',
        title: 'Misture jogos rápidos com cartas feitas sob medida',
        summary: 'Alterne dedução social, votação rápida e o pacote de 15 cartas em português com as histórias do grupo.',
        steps: [
          'Comece com Word Mole ou Flash Buzzer para aquecer a sala.',
          'Use o gerador em português abaixo para incluir as piadas internas da turma.',
        ],
      },
    ],
    gamesHeading: '4 jogos grátis para estrear hoje',
    gamesLead: 'Todos abrem direto no navegador sem instalação; confira a faixa de jogadores de cada título.',
    games: [
      { slug: 'word-mole', name: 'Word Mole', players: '3–12 jogadores', duration: '5–10 min', pitch: 'Quase todo mundo recebe a mesma palavra; descubra quem está blefando nas dicas.' },
      { slug: 'wit-duel', name: 'Wit Duel', players: '3–12 jogadores', duration: '5–10 min', pitch: 'Respostas anônimas criativas na tela grande com votação ao vivo pelo celular.' },
      { slug: 'split-dilemma', name: 'Split Dilemma', players: '2–20 jogadores', duration: '5–10 min', pitch: 'Dilemas impossíveis com voto simultâneo que rendem debate imediato na sala ou no Zoom.' },
      { slug: 'flash-buzzer', name: 'Flash Buzzer', players: '2–50 jogadores', duration: '5 min', pitch: 'Transforma cada celular em botão de quiz ao vivo assim que o anfitrião libera o sinal.' },
    ],
    gamePlayLabel: 'Jogar grátis',
    gameRulesLabel: 'Ver regras',
    passKicker: 'OPCIONAL · SÓ O ANFITRIÃO PAGA',
    passHeading: 'Vai reunir de 17 a 32 pessoas no fim de semana?',
    passOffer: 'Todos os 100 jogos e salas de até 16 pessoas continuam grátis. Para festas grandes ou envio ao vivo do pacote com IA para os celulares, o Weekend Party Pass custa US$ 4,99 por 72 horas (pagamento único, sem assinatura nem renovação automática).',
    passBullets: [
      'Novas salas para até 32 jogadores ativos durante 72 horas (respeitando o limite próprio de cada jogo).',
      'Envie pacotes de piadas internas com IA ao vivo para todos os celulares da sala.',
      'Painel do anfitrião com fila de 3 jogos, trava família PG e tela de TV sem anúncios.',
    ],
    passCta: 'Abrir Weekend Party Pass (US$ 4,99)',
    passPricingLink: 'Ver detalhes completos de preço',
    faqHeading: 'Perguntas frequentes sobre alternativa ao Jackbox',
    faq: [
      ['Preciso de console, Steam ou baixar algum aplicativo?', 'Não. O CouchLobby funciona 100% no navegador do notebook, tablet ou celular. Basta criar uma sala grátis e compartilhar o código de 4 letras.'],
      ['Dá para jogar em português com piadas da minha turma?', 'Sim. O gerador com IA nesta página cria 15 cartas em português do Brasil natural com as histórias do grupo. Os nomes dos minijogos na sala ficam em inglês com orientação simples.'],
      ['Quanto custa se a turma passar de 16 pessoas?', 'Até 16 jogadores ativos é totalmente grátis. Para salas de 17 a 32 pessoas, o Weekend Party Pass opcional custa US$ 4,99 por 72 horas (pagamento único, sem assinatura nem renovação automática). Só quem organiza paga.'],
      ['Posso jogar jogos oficiais da Jackbox dentro do CouchLobby?', 'Não. O CouchLobby oferece 100 jogos originais próprios para navegador. Se quiser um título específico da Jackbox, verifique qual Party Pack oficial contém esse jogo.'],
    ],
    siblingsHeading: 'Mais guias em português no CouchLobby',
    disclosure: 'Comparativo independente publicado pelo CouchLobby. Jackbox e The Jackbox Party Pack são marcas registradas da Jackbox Games, Inc., citadas apenas para identificação comparativa. O CouchLobby não é afiliado, patrocinado nem endossado pela Jackbox Games.',
    privacyLabel: 'Privacidade',
    termsLabel: 'Termos e reembolsos',
    pricingLabel: 'Weekend Pass (US$ 4,99)',
    enSwitchLabel: 'English',
  },

  // 3. ES · Zoom & Remote Teams
  {
    clusterId: 'remote-teams',
    locale: 'es',
    htmlLang: 'es',
    ogLocale: 'es_419',
    ogAlternates: ['es_ES', 'en_US', 'pt_BR'],
    path: '/es/juegos-para-zoom-equipos/',
    homePath: '/es/',
    homeLabel: 'Inicio en español',
    title: 'Juegos gratis para Zoom y equipos remotos (5–15 minutos)',
    description: 'Rompe el hielo en Zoom, Google Meet o Teams sin instalar nada ni pedir correos. Salas gratis hasta 16 personas y pase de 72 h (US$4.99) hasta 32.',
    kicker: 'EQUIPOS REMOTOS · ZOOM, MEET Y TEAMS',
    h1: 'Juegos gratis para Zoom y dinámicas rápidas para equipos remotos',
    lead: 'Activa la conversación antes de la retro, el onboarding o el viernes social sin complementos de Zoom, sin pedir correos corporativos y 100% seguro para el entorno laboral (PG).',
    freePill: 'Sin registro ni correo corporativo · Gratis hasta 16 personas · 100% PG laboral',
    primaryCta: 'Crear sala gratis para tu equipo',
    secondaryCta: 'Generar rompehielos en español con IA',
    languageNote: 'Los paquetes de IA para equipos se generan en español al instante; los nombres de los minijuegos en la sala se mantienen en inglés con instrucciones breves.',
    aiPresetId: 'zoom-equipo',
    playbooksHeading: 'Guiones de 5, 10 y 15 minutos listos para tu videollamada',
    playbooks: [
      {
        badge: '5 minutos · Inicio de reunión',
        title: 'Calentamiento rápido antes del sprint o standup',
        summary: 'Ideal cuando hay poco tiempo y nadie quiere el clásico «cuenta un dato curioso sobre ti».',
        steps: [
          'Mantén la llamada de Zoom, Meet o Teams abierta solo para audio y pega el código de 4 letras en el chat.',
          'Jueguen 3 rondas de Split Dilemma o Mind Dial: votos simultáneos, cero presión para personas nuevas.',
        ],
      },
      {
        badge: '10 minutos · Integración y onboarding',
        title: 'Rompehielos con personas nuevas en el equipo',
        summary: 'Nivel parejo para todo el equipo: nadie necesita conocer la historia antigua de la empresa para divertirse.',
        steps: [
          'Abre Category Sprint o Word Mole (3–12 jugadores) y pide a alguien con experiencia dar la primera pista.',
          'Deja de compartir pantalla si hay roles privados para que cada quien vea su tarjeta en otra pestaña o en su celular.',
        ],
      },
      {
        badge: '15 minutos · Viernes social o all-hands',
        title: 'Torneo relámpago con chistes internos del equipo',
        summary: 'Perfecto para cerrar la semana en equipos distribuidos por distintos países y zonas horarias.',
        steps: [
          'Genera abajo un paquete en español con 3 situaciones cotidianas del equipo (sin datos confidenciales ni PII).',
          'Si asisten entre 17 y 32 colegas, activa el Weekend Party Pass de US$4.99 (pago único, 72 h) en el navegador anfitrión.',
        ],
      },
    ],
    gamesHeading: '4 juegos recomendados para videollamadas laborales',
    gamesLead: 'Sin instalaciones bloqueadas por TI, sin cuentas obligatorias y con ritmo controlado por quien modera.',
    games: [
      { slug: 'split-dilemma', name: 'Split Dilemma', players: '2–20 jugadores', duration: '5–10 min', pitch: 'Votación simultánea en dilemas laborales o cotidianos aptos para todo el equipo.' },
      { slug: 'mind-dial', name: 'Mind Dial', players: '2–16 jugadores', duration: '5–10 min', pitch: 'Pistas en una escala creativa para descubrir qué tan alineado piensa tu equipo.' },
      { slug: 'flash-buzzer', name: 'Flash Buzzer', players: '2–50 jugadores', duration: '5 min', pitch: 'Timbre rápido en el navegador para trivias de cierre de trimestre o capacitaciones.' },
      { slug: 'category-sprint', name: 'Category Sprint', players: '2–12 jugadores', duration: '5–10 min', pitch: 'Una letra, cinco categorías y 90 segundos de velocidad mental para despertar la llamada.' },
    ],
    gamePlayLabel: 'Abrir juego',
    gameRulesLabel: 'Reglas rápidas',
    passKicker: 'REUNIONES DE 17 A 32 PERSONAS',
    passHeading: '¿Tu all-hands o viernes social supera las 16 personas?',
    passOffer: 'Hasta 16 personas por sala es gratis siempre. Para equipos medianos o eventos de toda el área (17–32 jugadores activos), el Weekend Party Pass cuesta US$4.99 por 72 horas (pago único, sin suscripción ni renovación automática) y solo lo paga quien organiza.',
    passBullets: [
      'Sin pedir aprobación de suscripción mensual: un solo cargo de US$4.99 y se desactiva solo a las 72 horas.',
      'Panel del anfitrión con candado PG de oficina, reloj controlado y envío de mazos personalizados en vivo.',
      'Los colegas entran desde otra pestaña o su celular sin entregar correo corporativo ni instalar extensiones.',
    ],
    passCta: 'Activar Weekend Party Pass (US$4.99)',
    passPricingLink: 'Comparar plan gratis vs Weekend Pass',
    faqHeading: 'Preguntas frecuentes de anfitriones remotos',
    faq: [
      ['¿Necesito instalar una integración o app dentro de Zoom, Meet o Teams?', 'No. La videollamada lleva el audio y las cámaras; CouchLobby se abre aparte en una pestaña del navegador o en el celular con un código de sala de 4 letras.'],
      ['¿Los empleados tienen que registrar su correo corporativo?', 'No. Ni el anfitrión ni los invitados necesitan crear cuenta para las salas gratuitas de hasta 16 personas. Tampoco recopilamos nombres reales ni correos en el juego.'],
      ['¿Es seguro para equipos de trabajo en ambiente corporativo?', 'Sí. Todos los mazos predeterminados y el generador de paquetes con IA en español aplican filtros estrictos PG y bloqueo automático de datos personales (PII).'],
      ['¿Cómo hacemos si somos 20 o 30 personas en la llamada?', 'Puedes activar el Weekend Party Pass opcional de US$4.99 por 72 horas (pago único, sin suscripción) y abrir una sala nueva para hasta 32 jugadores activos, o dividir el grupo en dos salas gratuitas de hasta 16.'],
    ],
    siblingsHeading: 'Más guías en español de CouchLobby',
    privacyLabel: 'Privacidad',
    termsLabel: 'Condiciones y reembolsos',
    pricingLabel: 'Weekend Pass (US$4.99)',
    enSwitchLabel: 'English',
  },

  // 4. PT-BR · Zoom & Remote Teams
  {
    clusterId: 'remote-teams',
    locale: 'pt-BR',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    ogAlternates: ['en_US', 'es_419'],
    path: '/pt/jogos-para-zoom-equipes/',
    homePath: '/pt/',
    homeLabel: 'Início em português',
    title: 'Jogos grátis para Zoom, Meet e equipes remotas (sem login)',
    description: 'Dinâmicas rápidas de 5 a 15 minutos para Zoom, Google Meet ou Teams direto no navegador. Grátis até 16 pessoas ou até 32 com Weekend Pass (US$ 4,99).',
    kicker: 'EQUIPES REMOTAS · ZOOM, MEET E TEAMS',
    h1: 'Jogos grátis para Zoom e quebra-gelo rápido para equipes remotas',
    lead: 'Quebre o gelo na sexta-feira, na retro ou no onboarding de times de produto, tecnologia e marketing sem instalar extensões, sem pedir e-mail da empresa e com conteúdo 100% seguro para o trabalho (PG).',
    freePill: 'Sem login nem e-mail corporativo · Grátis até 16 pessoas · 100% PG',
    primaryCta: 'Criar sala grátis para a equipe',
    secondaryCta: 'Gerar quebra-gelo em português com IA',
    languageNote: 'Os pacotes com IA para equipes são gerados em português na hora; os nomes dos minijogos na sala ficam em inglês com guia rápido.',
    aiPresetId: 'zoom-equipe',
    playbooksHeading: 'Roteiros de 5, 10 e 15 minutos para sua call',
    playbooks: [
      {
        badge: '5 minutos · Abertura da reunião',
        title: 'Aquecimento relâmpago antes da daily ou retro',
        summary: 'Perfeito para tirar o time do piloto automático sem constranger quem prefere não falar demais.',
        steps: [
          'Mantenha o áudio no Zoom, Google Meet ou Teams e cole o código de 4 letras no chat da reunião.',
          'Rode 3 cartas de Split Dilemma ou Mind Dial com voto simultâneo em menos de cinco minutos.',
        ],
      },
      {
        badge: '10 minutos · Onboarding e integração',
        title: 'Dinâmica inclusiva para integrar novos colegas',
        summary: 'Todo mundo joga em pé de igualdade, sem precisar conhecer piadas antigas da empresa.',
        steps: [
          'Escolha Category Sprint ou Word Mole (3–12 jogadores) e peça para alguém experiente dar a primeira dica.',
          'Pare de compartilhar a tela quando houver cartas privadas para cada pessoa ver a sua no celular ou noutra aba.',
        ],
      },
      {
        badge: '15 minutos · Happy hour ou all-hands',
        title: 'Torneio de sexta-feira com piadas internas do time',
        summary: 'Ideal para encerrar a semana em times híbridos ou distribuídos pelo Brasil inteiro.',
        steps: [
          'Use o gerador em português abaixo com 3 situações leves da rotina do time (sem dados confidenciais).',
          'Se a sala passar de 16 pessoas (17–32), ative o Weekend Party Pass de US$ 4,99 (pagamento único, 72 h) no navegador do anfitrião.',
        ],
      },
    ],
    gamesHeading: '4 jogos favoritos para chamadas de trabalho',
    gamesLead: 'Sem plugins bloqueados pela TI, sem cadastro obrigatório e com encerramento limpo no horário combinado.',
    games: [
      { slug: 'split-dilemma', name: 'Split Dilemma', players: '2–20 jogadores', duration: '5–10 min', pitch: 'Votação simultânea em escolhas divertidas e seguras para todo o time opinar junto.' },
      { slug: 'mind-dial', name: 'Mind Dial', players: '2–16 jogadores', duration: '5–10 min', pitch: 'Dicas em uma régua de ideias para testar a sintonia entre áreas diferentes.' },
      { slug: 'flash-buzzer', name: 'Flash Buzzer', players: '2–50 jogadores', duration: '5 min', pitch: 'Botão de quiz ao vivo no navegador para fechamento de sprint, treinamentos e all-hands.' },
      { slug: 'category-sprint', name: 'Category Sprint', players: '2–12 jogadores', duration: '5–10 min', pitch: 'Uma letra, cinco categorias e 90 segundos de raciocínio rápido para animar a call.' },
    ],
    gamePlayLabel: 'Abrir jogo',
    gameRulesLabel: 'Ver regras',
    passKicker: 'EQUIPES DE 17 A 32 PESSOAS',
    passHeading: 'Seu happy hour ou all-hands passa de 16 pessoas?',
    passOffer: 'Salas de até 16 jogadores ativos são sempre grátis. Para times maiores (17–32 pessoas), o Weekend Party Pass custa US$ 4,99 por 72 horas (pagamento único, sem assinatura nem renovação automática) — apenas quem organiza paga.',
    passBullets: [
      'Zero mensalidade para aprovar: pagamento avulso de US$ 4,99 que encerra sozinho após 72 horas.',
      'Painel do anfitrião com trava PG de escritório, cronômetro flexível e envio de cartas com IA aos celulares.',
      'Colegas entram pelo celular ou outra aba sem cadastrar e-mail corporativo nem baixar nada.',
    ],
    passCta: 'Ativar Weekend Party Pass (US$ 4,99)',
    passPricingLink: 'Comparar grátis vs Weekend Pass',
    faqHeading: 'Perguntas frequentes de quem organiza calls remotas',
    faq: [
      ['Preciso instalar algum complemento no Zoom, Google Meet ou Teams?', 'Não. A chamada de vídeo cuida da conversa e o CouchLobby roda ao lado em uma aba do navegador ou no celular usando o código de 4 letras.'],
      ['A equipe precisa informar e-mail corporativo ou criar conta?', 'Não. Salas gratuitas para até 16 pessoas funcionam sem login, sem cadastro e sem coletar dados pessoais dos participantes.'],
      ['O conteúdo é apropriado para ambiente de trabalho?', 'Sim. Os baralhos padrão e o gerador de pacotes em português seguem regras PG de escritório e bloqueiam automaticamente dados pessoais (PII).'],
      ['Como funciona se tivermos entre 17 e 32 pessoas na call?', 'Quem organiza pode ativar o Weekend Party Pass opcional de US$ 4,99 por 72 horas (pagamento único, sem renovação) e abrir uma nova sala para até 32 jogadores ativos, ou dividir o grupo em duas salas gratuitas.'],
    ],
    siblingsHeading: 'Mais guias em português no CouchLobby',
    privacyLabel: 'Privacidade',
    termsLabel: 'Termos e reembolsos',
    pricingLabel: 'Weekend Pass (US$ 4,99)',
    enSwitchLabel: 'English',
  },

  // 5. ES · One-Phone Pass-and-Play
  {
    clusterId: 'one-phone',
    locale: 'es',
    htmlLang: 'es',
    ogLocale: 'es_419',
    ogAlternates: ['es_ES', 'en_US', 'pt_BR'],
    path: '/es/juegos-con-un-solo-celular/',
    homePath: '/es/',
    homeLabel: 'Inicio en español',
    title: 'Juegos de fiesta con un solo celular (sin Wi-Fi ni apps)',
    description: 'Juega en la sala, en un viaje o en una cena pasando un solo celular. Tarjetas secretas que se ocultan al soltar, 100% gratis en el navegador.',
    kicker: 'UN SOLO CELULAR · PASA EL TELÉFONO',
    h1: 'Juegos de fiesta con un solo celular: pasa el teléfono y empieza en 10 segundos',
    lead: 'Sin buena señal, sin tele cerca y sin pedirle a nadie que descargue una app. Abre una partida en tu propio teléfono, mira tu tarjeta secreta manteniéndola presionada y pásalo a la siguiente persona.',
    freePill: '100% gratis en tu navegador · Tarjetas antiespía · Ideal sin Wi-Fi ni tele',
    primaryCta: 'Abrir sala o empezar gratis',
    secondaryCta: 'Generar cartas en español para el grupo',
    languageNote: 'Los paquetes con IA de esta página se generan en español al instante para leer en la mesa; los nombres de los minijuegos en la sala se mantienen en inglés.',
    aiPresetId: 'un-celular',
    playbooksHeading: 'Cómo funciona el modo «pasa el celular» sin que nadie espíe',
    playbooks: [
      {
        badge: 'Protección antiespía',
        title: 'Mantén presionado para ver, suelta para ocultar',
        summary: 'Cada tarjeta secreta permanece tapada mientras el celular cambia de mano alrededor de la mesa.',
        steps: [
          'El jugador en turno sostiene la pantalla para leer su palabra o rol en secreto.',
          'Al soltar, la carta se cubre automáticamente antes de pasar el celular a la persona de al lado.',
        ],
      },
      {
        badge: 'Cero fricción',
        title: 'Funciona en cenas, viajes largos y salas sin tele',
        summary: 'Una sola persona abre el navegador; el resto solo conversa, deduce y vota en voz alta.',
        steps: [
          'No hace falta crear cuenta, conectar varios celulares ni sincronizar una televisión.',
          'Cuando quieran pasar a varios teléfonos más tarde, el mismo sitio abre salas en vivo gratis hasta 16 personas.',
        ],
      },
      {
        badge: 'Personalización instantánea',
        title: 'Usa cartas de IA en español con chistes de la mesa',
        summary: 'El anfitrión lee en voz alta las 15 cartas de Trivia, Dilema Dividido y Tribunal de Polémicas.',
        steps: [
          'Escribe la ocasión (cumpleaños, cena familiar, viaje en carretera) y hasta 5 anécdotas.',
          'Lee cada carta desde tu celular y deja que la mesa vote y debata en vivo.',
        ],
      },
    ],
    gamesHeading: '6 juegos ideales para jugar pasando un solo celular',
    gamesLead: 'Todos soportan modo en un solo dispositivo (pass-and-play) directo desde el navegador y gratis.',
    games: [
      { slug: 'word-mole', name: 'Word Mole', players: '3–12 jugadores', duration: '5–10 min', pitch: 'Todos ven la misma palabra menos una persona infiltrada; pasa el celular y caza al impostor.' },
      { slug: 'two-facts-one-fib', name: 'Two Facts One Fib', players: '3–16 jugadores', duration: '5–10 min', pitch: 'Dos verdades y una mentira con disparadores creativos que hacen hablar a toda la mesa.' },
      { slug: 'hot-take-court', name: 'Hot-Take Court', players: '3–16 jugadores', duration: '5–10 min', pitch: 'Opiniones polémicas pero sanas: defensa de 20 segundos y veredicto unánime del grupo.' },
      { slug: 'split-dilemma', name: 'Split Dilemma', players: '2–20 jugadores', duration: '5–10 min', pitch: 'Dilemas de opción A vs opción B que dividen la mesa en dos bandos al instante.' },
      { slug: 'most-likely-deck', name: 'Most Likely Deck', players: '3–16 jugadores', duration: '5–10 min', pitch: '¿Quién tiene más probabilidades de...? Cuenten hasta tres y señalen todos a la vez.' },
      { slug: 'hidden-insider', name: 'Hidden Insider', players: '4–12 jugadores', duration: '5–10 min', pitch: 'Alguien sabe la respuesta secreta y debe guiar al grupo sin levantar sospechas.' },
    ],
    gamePlayLabel: 'Jugar ahora',
    gameRulesLabel: 'Ver reglas',
    passKicker: 'UN SOLO CELULAR ES 100% GRATIS',
    passHeading: '¿Después se unen más personas desde sus propios celulares?',
    passOffer: 'Jugar pasando un solo celular siempre es gratis, y las salas multidispositivo hasta 16 jugadores también. Solo si organizas un evento en vivo de 17 a 32 personas en varios teléfonos existe el Weekend Party Pass opcional de US$4.99 por 72 horas (pago único, sin suscripción).',
    passBullets: [
      'No necesitas comprar nada para jugar con un solo celular ni en grupos gratuitos de hasta 16 personas.',
      'Si tu reunión crece a 17–32 celulares conectados, el Weekend Party Pass amplía tu nueva sala durante 72 horas.',
      'Pago único sin renovación automática; los 100 juegos siguen siendo gratuitos.',
    ],
    passCta: 'Ver Weekend Party Pass (US$4.99)',
    passPricingLink: 'Ver qué incluye el plan gratis',
    faqHeading: 'Preguntas frecuentes sobre juegos con un solo celular',
    faq: [
      ['¿De verdad solo necesitamos un teléfono para todo el grupo?', 'Sí. Los 6 juegos recomendados aquí funcionan en modo pass-and-play en una sola pantalla: cada persona ve su tarjeta en privado y pasa el celular al siguiente turno.'],
      ['¿Cómo evitamos que el siguiente jugador vea mi tarjeta secreta?', 'Las tarjetas usan protección al soltar: solo se muestran mientras mantienes el dedo presionado y se cubren en cuanto levantas la mano.'],
      ['¿Sirven si estamos en un viaje o sin buena conexión Wi-Fi?', 'Sí. Una vez cargada la página del juego en el navegador, los turnos con un solo celular no requieren múltiples conexiones ni códigos de sala.'],
      ['¿Necesito pagar el Weekend Party Pass para jugar con un solo celular?', 'No. Jugar pasando un solo celular es 100% gratis siempre. El Weekend Party Pass (US$4.99 por 72 h, pago único) solo es opcional para salas en vivo de 17–32 celulares conectados o funciones avanzadas de anfitrión.'],
    ],
    siblingsHeading: 'Más guías en español de CouchLobby',
    privacyLabel: 'Privacidad',
    termsLabel: 'Condiciones y reembolsos',
    pricingLabel: 'Weekend Pass (US$4.99)',
    enSwitchLabel: 'English',
  },

  // 6. PT-BR · One-Phone Pass-and-Play
  {
    clusterId: 'one-phone',
    locale: 'pt-BR',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    ogAlternates: ['en_US', 'es_419'],
    path: '/pt/jogos-com-um-celular/',
    homePath: '/pt/',
    homeLabel: 'Início em português',
    title: 'Jogos de festa com um só celular (sem baixar e sem Wi-Fi)',
    description: 'Reúna os amigos passando um único celular na roda. Cartas secretas com proteção de toque, grátis no navegador e sem precisar criar conta.',
    kicker: 'UM SÓ CELULAR · PASSA NA RODA',
    h1: 'Jogos de festa com um só celular: passe o aparelho na roda sem baixar nada',
    lead: 'Perfeito para churrasco, roda de amigos, viagem de carro ou sala sem TV. Abra o jogo no seu navegador, segure a tela para ver sua carta em segredo e passe o celular para o próximo.',
    freePill: '100% grátis no navegador · Cartas protegidas ao soltar · Sem cadastro',
    primaryCta: 'Abrir sala ou começar grátis',
    secondaryCta: 'Gerar cartas em português para a roda',
    languageNote: 'Os pacotes com IA desta página saem em português na hora para ler na roda; os nomes dos minijogos na sala ficam em inglês.',
    aiPresetId: 'um-celular',
    playbooksHeading: 'Como funciona o modo «passa o celular» sem ninguém espiar',
    playbooks: [
      {
        badge: 'Proteção de toque',
        title: 'Segure para espiar, solte para esconder',
        summary: 'A carta secreta fica fechada enquanto o aparelho passa de mão em mão na roda.',
        steps: [
          'Quem está na vez segura a tela para conferir sua palavra ou papel em segredo.',
          'Ao soltar o dedo, a carta se fecha automaticamente antes de passar o celular adiante.',
        ],
      },
      {
        badge: 'Zero burocracia',
        title: 'Funciona no churrasco, na praia ou na estrada',
        summary: 'Só uma pessoa precisa abrir o site; o resto da turma joga na conversa, nas dicas e na votação.',
        steps: [
          'Não precisa baixar app, criar login nem conectar todo mundo no mesmo Wi-Fi.',
          'Se depois quiserem jogar cada um no próprio aparelho, o mesmo site abre salas ao vivo grátis até 16 pessoas.',
        ],
      },
      {
        badge: 'Resenha personalizada',
        title: 'Gere 15 cartas em português com as histórias da turma',
        summary: 'Uma pessoa lê em voz alta as rodadas de Trivia, Dilema Dividido e Tribunal das Polêmicas.',
        steps: [
          'Informe a ocasião (churrasco, aniversário, viagem) e até 5 piadas internas sem dados pessoais.',
          'Leia cada carta na roda e deixe o grupo votar e defender seu lado na hora.',
        ],
      },
    ],
    gamesHeading: '6 jogos perfeitos para jogar com um único celular',
    gamesLead: 'Todos têm modo passa-o-celular (pass-and-play) direto no navegador, sem download e grátis.',
    games: [
      { slug: 'word-mole', name: 'Word Mole', players: '3–12 jogadores', duration: '5–10 min', pitch: 'Todo mundo vê a mesma palavra menos o impostor; passe o celular na roda e descubra quem está blefando.' },
      { slug: 'two-facts-one-fib', name: 'Two Facts One Fib', players: '3–16 jogadores', duration: '5–10 min', pitch: 'Duas verdades e uma mentira com temas criativos que rendem ótimas histórias na roda.' },
      { slug: 'hot-take-court', name: 'Hot-Take Court', players: '3–16 jogadores', duration: '5–10 min', pitch: 'Opiniões polêmicas e leves: 20 segundos de defesa e veredito ao vivo da turma.' },
      { slug: 'split-dilemma', name: 'Split Dilemma', players: '2–20 jogadores', duration: '5–10 min', pitch: 'Escolhas difíceis entre opção A e opção B que dividem o churrasco em segundos.' },
      { slug: 'most-likely-deck', name: 'Most Likely Deck', players: '3–16 jogadores', duration: '5–10 min', pitch: 'Quem tem mais chance de...? Contem até três e apontem juntos para o escolhido.' },
      { slug: 'hidden-insider', name: 'Hidden Insider', players: '4–12 jogadores', duration: '5–10 min', pitch: 'Alguém na roda sabe a resposta secreta e tenta guiar o grupo sem ser descoberto.' },
    ],
    gamePlayLabel: 'Jogar agora',
    gameRulesLabel: 'Ver regras',
    passKicker: 'UM SÓ CELULAR É 100% GRÁTIS',
    passHeading: 'E se a festa crescer para vários celulares ao vivo?',
    passOffer: 'Jogar com um só celular é grátis para sempre, e salas ao vivo para até 16 pessoas também. Apenas se você organizar uma festa maior de 17 a 32 celulares conectados existe o Weekend Party Pass opcional por US$ 4,99 por 72 horas (pagamento único, sem assinatura).',
    passBullets: [
      'Você não paga nada para passar um celular na roda nem para abrir salas grátis até 16 pessoas.',
      'Quando a festa reunir de 17 a 32 celulares conectados, o Weekend Party Pass libera a nova sala por 72 horas.',
      'Pagamento único sem renovação automática; os 100 jogos continuam gratuitos.',
    ],
    passCta: 'Ver Weekend Party Pass (US$ 4,99)',
    passPricingLink: 'Ver o que é grátis para sempre',
    faqHeading: 'Perguntas frequentes sobre jogos com um só celular',
    faq: [
      ['Precisamos mesmo de apenas um celular para o grupo todo?', 'Sim. Todos os 6 jogos desta lista funcionam no modo passa-o-celular em uma única tela: cada pessoa olha a própria carta e passa o aparelho adiante.'],
      ['Como evitar que a próxima pessoa veja minha carta secreta?', 'As cartas usam proteção de toque: o conteúdo aparece apenas enquanto você segura a tela e se esconde no instante em que você solta.'],
      ['Funciona em viagem ou em lugar com internet fraca?', 'Sim. Depois que a página do jogo carrega no navegador, passar um único celular não exige código de sala nem conexão em vários aparelhos.'],
      ['Preciso comprar o Weekend Party Pass para jogar com um celular só?', 'Não. Jogar passando um celular é 100% grátis sempre. O Weekend Party Pass (US$ 4,99 por 72 h, pagamento único) é opcional apenas para salas ao vivo com 17 a 32 celulares conectados ou recursos extras de anfitrião.'],
    ],
    siblingsHeading: 'Mais guias em português no CouchLobby',
    privacyLabel: 'Privacidade',
    termsLabel: 'Termos e reembolsos',
    pricingLabel: 'Weekend Pass (US$ 4,99)',
    enSwitchLabel: 'English',
  },
] as const;

export function findWave1bPage(pathname: string): Wave1bSubpage | undefined {
  return WAVE1B_SUBPAGES.find(p => p.path === pathname);
}

export function findWave1bPageNoSlash(pathname: string): Wave1bSubpage | undefined {
  if (pathname.endsWith('/')) return undefined;
  return WAVE1B_SUBPAGES.find(p => p.path === pathname + '/');
}
