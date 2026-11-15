const XP_WATER = 10,
  XP_SUB = 5,
  XP_HARVEST = 80,
  XP_S5 = 20,
  XP_S10 = 50
const XP_LEVELS = [
  {
    level: 1,
    min: 0,
    max: 150,
    title: { es: 'Aprendiz 🌱', en: 'Apprentice 🌱' }
  },
  {
    level: 2,
    min: 150,
    max: 350,
    title: { es: 'Jardinero 🌿', en: 'Gardener 🌿' }
  },
  {
    level: 3,
    min: 350,
    max: 650,
    title: { es: 'Cultivador 🌾', en: 'Cultivator 🌾' }
  },
  {
    level: 4,
    min: 650,
    max: 1100,
    title: { es: 'Botanista 🌳', en: 'Botanist 🌳' }
  },
  {
    level: 5,
    min: 1100,
    max: 1800,
    title: { es: 'Naturalista 🌲', en: 'Naturalist 🌲' }
  },
  {
    level: 6,
    min: 1800,
    max: 2800,
    title: { es: 'Maestro Jardín 🏡', en: 'Garden Master 🏡' }
  },
  {
    level: 7,
    min: 2800,
    max: 4200,
    title: { es: 'Guardián Verde 🌍', en: 'Green Guardian 🌍' }
  },
  {
    level: 8,
    min: 4200,
    max: 6500,
    title: { es: 'Arcano Vegetal 🧙', en: 'Plant Arcane 🧙' }
  },
  {
    level: 9,
    min: 6500,
    max: 9500,
    title: { es: 'Gran Maestro 👑', en: 'Grand Master 👑' }
  },
  {
    level: 10,
    min: 9500,
    max: Infinity,
    title: { es: 'Leyenda Viva 🌟', en: 'Living Legend 🌟' }
  }
]

const TR = {
  es: {
    // Header
    appSubtitle: (n, eco) => `${n} plantas · ${eco}% ecosistema`,
    // Tabs
    tabTareas: 'Tareas',
    tabJardin: 'Jardín',
    // Task screen stats
    statsActive: 'Activas',
    statsSeed: 'Semillero',
    statsStreak: 'Racha Máx',
    statsToday: 'Hoy',
    // Task screen empty
    emptyTitle: 'Jardín vacío',
    emptyDesc: 'Planta tu primer hábito con el botón de abajo.',
    addBtn: 'Plantar Nuevo Hábito',
    seedSection: '🪴 Semillero',
    seedBadge: '🪴 Semillero',
    tapManage: 'Toca para gestionar',
    healthLabel: 'Salud',
    // Add Modal
    modalTitle: 'Nueva Planta 🌱',
    labelName: 'Nombre del Hábito',
    namePlaceholder: 'Ej: Correr 30 min, Meditar, Leer…',
    nameError: 'El nombre del hábito es requerido.',
    labelCat: 'Categoría',
    labelFreq: 'Frecuencia',
    labelDays: 'Días específicos',
    labelOptional: '(opcional)',
    labelSubtasks: 'Subtareas iniciales',
    subtaskPlaceholder: 'Nueva subtarea…',
    subtaskHint: 'Hasta 5 subtareas. Cada completada da +5% salud y +5 XP.',
    subtaskMax: 'Máximo de 5 subtareas alcanzado.',
    labelPomo: 'Duración del Fertilizante (Pomodoro)',
    pomoHint: (min, bonus) => `${min} min → +${bonus}% salud al completar`,
    previewLabel: 'Vista previa',
    submitBtn: 'Plantar Semilla 🌿',
    cats: [
      { id: 'fitness', l: 'Fitness', e: '🏃' },
      { id: 'learning', l: 'Aprendizaje', e: '📚' },
      { id: 'mindfulness', l: 'Mindfulness', e: '🧘' },
      { id: 'nutrition', l: 'Nutrición', e: '🥗' },
      { id: 'creativity', l: 'Creatividad', e: '🎨' },
      { id: 'social', l: 'Social', e: '🤝' },
      { id: 'custom', l: 'Otro', e: '✨' }
    ],
    freqs: [
      { id: 'daily', l: 'Diaria', e: '📆' },
      { id: 'weekly', l: 'Semanal', e: '🗓️' },
      { id: 'weekdays', l: 'Lun–Vie', e: '💼' },
      { id: 'weekends', l: 'Fin de semana', e: '🏖️' }
    ],
    days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    // Action panel tabs (7 items — rendered as 4+3 grid)
    actionTabs: [
      { id: 'water', e: '💧', l: 'Regar' },
      { id: 'prune', e: '✂️', l: 'Podar' },
      { id: 'pomo', e: '⏱️', l: 'Fertilizar' },
      { id: 'schedule', e: '📅', l: 'Horario' },
      { id: 'harvest', e: '🌾', l: 'Cosechar' },
      { id: 'pause', e: '🪴', l: 'Semillero' },
      { id: 'kill', e: '☠️', l: 'Secar' }
    ],
    healthLabels: [
      'Muriendo',
      'Marchitando',
      'Floreciendo',
      '¡Lista para Cosechar!'
    ],
    // Water panel
    waterDone: '¡Ya regaste hoy!',
    waterDoneDesc: (s) => `Racha: ${s} días. Vuelve mañana.`,
    waterBtn: (d) => `💧 Regar (+${d}% salud)`,
    waterTitle: 'Registrar progreso del día',
    waterDesc: (boost) =>
      `Regar sana tu planta y mantiene tu racha.${boost ? ' ⚡ ¡Fertilizante activo — crecerá el doble!' : ''}`,
    waterXPLabel: (xp) => `+${xp} XP`,
    // Pomodoro panel
    pomoRunning: '⏸ Pausar',
    pomoStart: '▶ Iniciar Pomodoro',
    pomoReset: '↺ Reiniciar',
    pomoDoneTitle: '¡Pomodoro completado!',
    pomoDoneDesc: 'Tu planta crece el doble hoy.',
    pomoApply: 'Aplicar Fertilizante 🌿',
    // Schedule panel
    schedHint:
      'Los días no seleccionados la planta entra en Modo Invernadero 🏡 — sin morir.',
    schedSave: 'Guardar Horario 📅',
    // Harvest panel
    harvestReady: '¡Lista para Cosechar!',
    harvestReadyDesc: (xp) =>
      `Gana ${xp} XP y guarda este logro en tu Invernadero.`,
    harvestBtn: (xp) => `🌾 Cosechar (+${xp} XP)`,
    harvestNotReady: 'Aún no está lista',
    harvestNotReadyDesc: (n) => `Necesitas llegar al 100%. Faltan ${n}%.`,
    // Pause panel
    pauseTitle: (p) => (p ? 'Retomar del Semillero' : 'Mudar al Semillero'),
    pauseDesc: (p) =>
      p
        ? 'Trae tu planta de vuelta al jardín activo.'
        : 'Convierte la planta en semilla. Quedará esperando sin morir.',
    pauseBtn: (p) => (p ? '🌱 Retomar Planta' : '🪴 Mudar al Semillero'),
    // Kill panel
    killTitle: 'Secar la Planta',
    killDesc: 'Eliminará permanentemente la planta. No hay vuelta atrás.',
    killConfirm: '☠️ Sí, secar la planta',
    killCancel: 'Cancelar',
    // Subtask panel
    subHint: 'Hasta 5 subtareas. Cada completada da +5% salud y +5 XP.',
    subMax: 'Máximo de 5 subtareas alcanzado.',
    // Garden screen
    ecoTitle: 'Salud del Ecosistema',
    ecoVibrant: '🌳 Ecosistema Vibrante',
    ecoStable: '🌿 Ecosistema Estable',
    ecoCrisis: '🥀 Ecosistema en Crisis',
    ecoWarning: (n) =>
      `${n} planta${n > 1 ? 's' : ''} abandonada${n > 1 ? 's' : ''} afecta${n > 1 ? 'n' : ''} tu ecosistema.`,
    metricsHarvested: 'Cosechadas',
    metricsAbandoned: 'Abandonadas',
    // XP/Level
    xpTitle: 'Nivel de Jardinero',
    xpLevelLabel: 'Nivel',
    xpNextLevel: (n) => `${n} XP para siguiente nivel`,
    xpMaxLevel: '¡Nivel máximo alcanzado! 🌟',
    xpRewardsTitle: '¿Cómo ganar XP?',
    xpRows: [
      { e: '💧', a: 'Regar (check diario)', v: `+${XP_WATER} XP` },
      { e: '✂️', a: 'Completar subtarea', v: `+${XP_SUB} XP` },
      { e: '⏱️', a: 'Completar Pomodoro', v: '+15–45 XP' },
      { e: '🌾', a: 'Cosechar planta', v: `+${XP_HARVEST} XP` },
      { e: '🔥', a: 'Racha de 5 días', v: `+${XP_S5} XP` },
      { e: '🔥', a: 'Racha de 10 días', v: `+${XP_S10} XP` }
    ],
    xpPerksTitle: 'Beneficios de tu nivel actual',
    xpPerksDesc: 'Cada nivel desbloquea ventajas reales en el jardín.',
    xpAllPerks: 'Todos los beneficios desbloqueados',
    activePlantsTitle: (n) => `🌿 Plantas Activas (${n})`,
    historyTitle: '📜 Historial del Jardín',
    historyEmpty: 'El historial está vacío.',
    badgeHarvested: '🌾 Cosechada',
    badgeCompleted: '✅ Completada',
    badgeAbandoned: '☠️ Abandonada',
    analyticsTitle: '📊 Estadísticas por Categoría',
    analyticsEmpty: 'Sin datos aún.',
    summaryTitle: '📈 Resumen de Rendimiento',
    summaryRows: (total, rate, streak, lvlTitle) => [
      { l: 'Total de hábitos creados', v: total },
      { l: 'Tasa de éxito', v: rate },
      { l: 'Racha máxima activa', v: `${streak}d 🔥` },
      { l: 'Nivel de jardinero', v: lvlTitle }
    ],
    // Header buttons
    langLabel: 'Idioma',
    langBtn: 'EN',
    // Tutorial
    tutSkip: 'Saltar tutorial',
    tutNext: 'Siguiente →',
    tutStart: '¡Empezar! 🌱',
    tutPrev: '← Anterior',
    steps: [
      {
        i: '🌱',
        t: 'Bienvenido al Digital Garden',
        d: 'Cada hábito que creas se convierte en una planta viva. Cuídala con constancia y tu jardín florecerá. ¡Abandónala y morirá!'
      },
      {
        i: '💧',
        t: 'Regar · Check Diario',
        d: 'Registra tu progreso diario. Sana la planta si estaba marchita. Hazlo cada día para mantener tu racha y ganar XP.'
      },
      {
        i: '✂️',
        t: 'Podar · Subtareas',
        d: 'Divide hábitos grandes en hasta 5 subtareas. Completar cada una da +5% de crecimiento extra y +5 XP.'
      },
      {
        i: '⏱️',
        t: 'Fertilizante · Pomodoro',
        d: 'Activa un temporizador de enfoque. Más tiempo configurado = más recompensa. ¡Al terminar, crecimiento doble ese día!'
      },
      {
        i: '📅',
        t: 'Horarios · Días Activos',
        d: 'Configura qué días aplica tu hábito. Los demás días la planta entra en Modo Invernadero y no muere.'
      },
      {
        i: '🌾',
        t: 'Cosechar · Meta Cumplida',
        d: 'Al llegar al 100% puedes cosecharla. Ganas XP, subes de nivel como jardinero y pasa a tu Invernadero de Logros.'
      },
      {
        i: '🪴',
        t: 'Semillero · Pausar',
        d: '¿Saturado? Convierte la planta en semilla. Queda en espera sin morir hasta que estés listo para retomar.'
      },
      {
        i: '☠️',
        t: 'Secar · Eliminar',
        d: 'Para eliminar definitivamente una planta puedes secarla. Pasa al historial como abandonada y afecta tu ecosistema.'
      },
      {
        i: '⚡',
        t: 'Sistema de XP y Niveles',
        d: 'Cada acción te da XP. Sube de nivel desde Aprendiz hasta Leyenda Viva. Tu nivel refleja tu constancia real y se muestra en el Jardín.'
      }
    ]
  },
  en: {
    appSubtitle: (n, eco) => `${n} plants · ${eco}% ecosystem`,
    tabTareas: 'Tasks',
    tabJardin: 'Garden',
    statsActive: 'Active',
    statsSeed: 'Seedbed',
    statsStreak: 'Max Streak',
    statsToday: 'Today',
    emptyTitle: 'Empty garden',
    emptyDesc: 'Plant your first habit using the button below.',
    addBtn: 'Plant New Habit',
    seedSection: '🪴 Seedbed',
    seedBadge: '🪴 Seedbed',
    tapManage: 'Tap to manage',
    healthLabel: 'Health',
    modalTitle: 'New Plant 🌱',
    labelName: 'Habit Name',
    namePlaceholder: 'E.g.: Run 30 min, Meditate, Read…',
    nameError: 'Habit name is required.',
    labelCat: 'Category',
    labelFreq: 'Frequency',
    labelDays: 'Specific days',
    labelOptional: '(optional)',
    labelSubtasks: 'Initial subtasks',
    subtaskPlaceholder: 'New subtask…',
    subtaskHint: 'Up to 5 subtasks. Each gives +5% health and +5 XP.',
    subtaskMax: 'Maximum of 5 subtasks reached.',
    labelPomo: 'Fertilizer duration (Pomodoro)',
    pomoHint: (min, bonus) => `${min} min → +${bonus}% health on complete`,
    previewLabel: 'Preview',
    submitBtn: 'Plant Seed 🌿',
    cats: [
      { id: 'fitness', l: 'Fitness', e: '🏃' },
      { id: 'learning', l: 'Learning', e: '📚' },
      { id: 'mindfulness', l: 'Mindfulness', e: '🧘' },
      { id: 'nutrition', l: 'Nutrition', e: '🥗' },
      { id: 'creativity', l: 'Creativity', e: '🎨' },
      { id: 'social', l: 'Social', e: '🤝' },
      { id: 'custom', l: 'Other', e: '✨' }
    ],
    freqs: [
      { id: 'daily', l: 'Daily', e: '📆' },
      { id: 'weekly', l: 'Weekly', e: '🗓️' },
      { id: 'weekdays', l: 'Mon–Fri', e: '💼' },
      { id: 'weekends', l: 'Weekends', e: '🏖️' }
    ],
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    actionTabs: [
      { id: 'water', e: '💧', l: 'Water' },
      { id: 'prune', e: '✂️', l: 'Prune' },
      { id: 'pomo', e: '⏱️', l: 'Fertilize' },
      { id: 'schedule', e: '📅', l: 'Schedule' },
      { id: 'harvest', e: '🌾', l: 'Harvest' },
      { id: 'pause', e: '🪴', l: 'Seedbed' },
      { id: 'kill', e: '☠️', l: 'Wither' }
    ],
    healthLabels: ['Dying', 'Wilting', 'Thriving', 'Ready to Harvest!'],
    waterDone: 'Already watered today!',
    waterDoneDesc: (s) => `Streak: ${s} days. Come back tomorrow.`,
    waterBtn: (d) => `💧 Water (+${d}% health)`,
    waterTitle: "Log today's progress",
    waterDesc: (boost) =>
      `Watering heals your plant and keeps your streak.${boost ? ' ⚡ Fertilizer active — double growth!' : ''}`,
    waterXPLabel: (xp) => `+${xp} XP`,
    pomoRunning: '⏸ Pause',
    pomoStart: '▶ Start Pomodoro',
    pomoReset: '↺ Reset',
    pomoDoneTitle: 'Pomodoro complete!',
    pomoDoneDesc: 'Your plant grows twice as fast today.',
    pomoApply: 'Apply Fertilizer 🌿',
    schedHint:
      "On unselected days your plant enters Greenhouse Mode 🏡 — won't die.",
    schedSave: 'Save Schedule 📅',
    harvestReady: 'Ready to Harvest!',
    harvestReadyDesc: (xp) => `Earn ${xp} XP and save this to your Greenhouse.`,
    harvestBtn: (xp) => `🌾 Harvest (+${xp} XP)`,
    harvestNotReady: 'Not ready yet',
    harvestNotReadyDesc: (n) => `You need to reach 100%. ${n}% remaining.`,
    pauseTitle: (p) => (p ? 'Resume from Seedbed' : 'Move to Seedbed'),
    pauseDesc: (p) =>
      p
        ? 'Bring your plant back to the active garden.'
        : "Turn the plant into a seed. It'll wait safely until you're ready.",
    pauseBtn: (p) => (p ? '🌱 Resume Plant' : '🪴 Move to Seedbed'),
    killTitle: 'Wither the Plant',
    killDesc: "This permanently removes the plant. There's no going back.",
    killConfirm: '☠️ Yes, wither it',
    killCancel: 'Cancel',
    subHint: 'Up to 5 subtasks. Each completed one gives +5% health and +5 XP.',
    subMax: 'Maximum of 5 subtasks reached.',
    ecoTitle: 'Ecosystem Health',
    ecoVibrant: '🌳 Vibrant Ecosystem',
    ecoStable: '🌿 Stable Ecosystem',
    ecoCrisis: '🥀 Ecosystem in Crisis',
    ecoWarning: (n) =>
      `${n} abandoned plant${n > 1 ? 's' : ''} weigh${n > 1 ? '' : 's'} on your ecosystem.`,
    metricsHarvested: 'Harvested',
    metricsAbandoned: 'Abandoned',
    xpTitle: 'Gardener Level',
    xpLevelLabel: 'Level',
    xpNextLevel: (n) => `${n} XP to next level`,
    xpMaxLevel: 'Max level reached! 🌟',
    xpRewardsTitle: 'How to earn XP?',
    xpRows: [
      { e: '💧', a: 'Water (daily check)', v: `+${XP_WATER} XP` },
      { e: '✂️', a: 'Complete a subtask', v: `+${XP_SUB} XP` },
      { e: '⏱️', a: 'Complete a Pomodoro', v: '+15–45 XP' },
      { e: '🌾', a: 'Harvest at 100%', v: `+${XP_HARVEST} XP` },
      { e: '🔥', a: '5-day streak bonus', v: `+${XP_S5} XP` },
      { e: '🔥', a: '10-day streak bonus', v: `+${XP_S10} XP` }
    ],
    xpPerksTitle: 'Your current level benefits',
    xpPerksDesc: 'Each level unlocks real advantages in the garden.',
    xpAllPerks: 'All benefits unlocked',
    activePlantsTitle: (n) => `🌿 Active Plants (${n})`,
    historyTitle: '📜 Garden History',
    historyEmpty: 'History is empty.',
    badgeHarvested: '🌾 Harvested',
    badgeCompleted: '✅ Completed',
    badgeAbandoned: '☠️ Abandoned',
    analyticsTitle: '📊 Stats by Category',
    analyticsEmpty: 'No data yet.',
    summaryTitle: '📈 Performance Summary',
    summaryRows: (total, rate, streak, lvlTitle) => [
      { l: 'Total habits created', v: total },
      { l: 'Success rate', v: rate },
      { l: 'Max active streak', v: `${streak}d 🔥` },
      { l: 'Gardener level', v: lvlTitle }
    ],
    langLabel: 'Language',
    langBtn: 'ES',
    tutSkip: 'Skip tutorial',
    tutNext: 'Next →',
    tutStart: "Let's Start! 🌱",
    tutPrev: '← Back',
    steps: [
      {
        i: '🌱',
        t: 'Welcome to Digital Garden',
        d: 'Every habit you create becomes a living plant. Care for it consistently and your garden will flourish. Neglect it and it will die!'
      },
      {
        i: '💧',
        t: 'Water · Daily Check',
        d: 'Log your daily progress. Watering heals a wilting plant. Do it every day to keep your streak alive and earn XP.'
      },
      {
        i: '✂️',
        t: 'Prune · Subtasks',
        d: 'Break big habits into up to 5 subtasks. Completing each one gives +5% extra growth and +5 XP.'
      },
      {
        i: '⏱️',
        t: 'Fertilizer · Pomodoro',
        d: 'Start a focus timer. More time = more reward. On completion, your plant gets double growth that day!'
      },
      {
        i: '📅',
        t: 'Schedule · Active Days',
        d: "Set which days your habit applies. Other days, the plant enters Greenhouse Mode and won't die."
      },
      {
        i: '🌾',
        t: 'Harvest · Goal Met',
        d: 'At 100% you can harvest it. Earn XP, level up your gardener rank, and save it to your Hall of Fame.'
      },
      {
        i: '🪴',
        t: 'Seedbed · Pause',
        d: "Feeling overwhelmed? Turn the plant into a seed. It waits safely until you're ready to continue."
      },
      {
        i: '☠️',
        t: 'Wither · Delete',
        d: 'To permanently remove a plant, wither it. It moves to history as abandoned and hurts your ecosystem.'
      },
      {
        i: '⚡',
        t: 'XP & Level System',
        d: 'Every action earns XP. Level up from Apprentice to Living Legend. Your level reflects real consistency and is shown in the Garden.'
      }
    ]
  }
}

// ══════════════════════════════════════════════════════════════════
// THEME
// ══════════════════════════════════════════════════════════════════

const POMO_OPTS = [
  { min: 5, bonus: 6 },
  { min: 10, bonus: 10 },
  { min: 15, bonus: 14 },
  { min: 20, bonus: 18 },
  { min: 25, bonus: 24 },
  { min: 30, bonus: 30 },
  { min: 45, bonus: 40 },
  { min: 60, bonus: 50 }
]

// ══════════════════════════════════════════════════════════════════
// STORAGE / SEED DATA
// ══════════════════════════════════════════════════════════════════

const N = Date.now()
const SEED_HABITS = [
  {
    id: '1',
    title: 'Correr 5km',
    category: 'fitness',
    frequency: 'daily',
    health: 82,
    streak: 7,
    completedToday: false,
    totalDays: 14,
    completedDays: 12,
    createdAt: N - 1209600000,
    paused: false,
    subtasks: [],
    pomodoroBoost: false,
    scheduleDays: [],
    pomoDuration: 25
  },
  {
    id: '2',
    title: 'Aprender TS',
    category: 'learning',
    frequency: 'daily',
    health: 47,
    streak: 2,
    completedToday: true,
    totalDays: 10,
    completedDays: 5,
    createdAt: N - 864000000,
    paused: false,
    subtasks: [
      { id: 's1', text: 'Tipos básicos', done: true },
      { id: 's2', text: 'Interfaces', done: false }
    ],
    pomodoroBoost: false,
    scheduleDays: [],
    pomoDuration: 25
  },
  {
    id: '3',
    title: 'Meditación',
    category: 'mindfulness',
    frequency: 'daily',
    health: 23,
    streak: 0,
    completedToday: false,
    totalDays: 8,
    completedDays: 2,
    createdAt: N - 691200000,
    paused: false,
    subtasks: [],
    pomodoroBoost: false,
    scheduleDays: [],
    pomoDuration: 15
  },
  {
    id: '4',
    title: 'Dibujo Creativo',
    category: 'creativity',
    frequency: 'weekly',
    health: 100,
    streak: 4,
    completedToday: false,
    totalDays: 12,
    completedDays: 10,
    createdAt: N - 1036800000,
    paused: false,
    subtasks: [],
    pomodoroBoost: false,
    scheduleDays: [],
    pomoDuration: 30
  }
]
const SEED_HISTORY = [
  {
    id: 'h1',
    title: 'Leer 30 Minutos',
    category: 'learning',
    health: 90,
    finalStatus: 'completed',
    archivedAt: N - 2592000000,
    xp: 95
  },
  {
    id: 'h2',
    title: 'Beber 2L de Agua',
    category: 'nutrition',
    health: 15,
    finalStatus: 'abandoned',
    archivedAt: N - 1728000000,
    xp: 0
  },
  {
    id: 'h3',
    title: 'Journaling Nocturno',
    category: 'mindfulness',
    health: 78,
    finalStatus: 'completed',
    archivedAt: N - 864000000,
    xp: 80
  },
  {
    id: 'h4',
    title: 'Estiramientos',
    category: 'fitness',
    health: 100,
    finalStatus: 'harvested',
    archivedAt: N - 432000000,
    xp: XP_HARVEST
  }
]

// ══════════════════════════════════════════════════════════════════
// ICONS
// ══════════════════════════════════════════════════════════════════

export { XP_LEVELS, TR, POMO_OPTS, SEED_HABITS, SEED_HISTORY }
