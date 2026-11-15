import { useState } from 'react'
import { useGarden } from '../lib/context'
import {
  dateFromKey,
  shiftDate,
  weekStart,
  isDue,
  isWatered,
  getEcosystem,
  getLevel,
  filterHabits
} from '../lib/garden'
import HabitCard from './HabitCard'
import Icon from './Icon'
import PlantArt from './PlantArt'
import FocusTimer from './FocusTimer'
import { Empty, Progress, Tag } from './UI'

function SectionTitle({ eyebrow, title, children }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  )
}
function TodayRitual() {
  const { state, t, navigate, openHabit } = useGarden()
  const today = state.lastReconciled
  const due = state.habits.filter(
    (h) => !h.paused && (isDue(h, today) || isWatered(h, today))
  )
  const done = due.filter((h) => isWatered(h, today)).length
  const percent = due.length ? Math.round((done / due.length) * 100) : 0
  return (
    <section className="ritual-card panel">
      <div className="panel-header">
        <span className="eyebrow">
          {t('UN PASO A LA VEZ', 'ONE STEP AT A TIME')}
        </span>
        <Icon name="sun" size={18} />
      </div>
      <h3>{t('Tu ritual de hoy', 'Your daily ritual')}</h3>
      <div className="daily-ring" style={{ '--progress': percent + '%' }}>
        <div>
          <strong>
            {done}
            <small>/{due.length}</small>
          </strong>
          <span>{t('hábitos regados', 'habits watered')}</span>
        </div>
      </div>
      <p className="ritual-message">
        {due.length === 0
          ? t(
              'Un día para descansar y echar raíces.',
              'A day to rest and take root.'
            )
          : done === due.length
            ? t(
                'Por hoy, tu jardín está cuidado. Disfruta el resto del día.',
                'Your garden is cared for today. Enjoy the rest of your day.'
              )
            : t(
                'No tiene que ser perfecto. Solo tiene que ser tuyo.',
                'It does not have to be perfect. It just has to be yours.'
              )}
      </p>
      <div className="ritual-tasks">
        {due.slice(0, 3).map((h) => (
          <button key={h.id} onClick={() => openHabit(h.id)}>
            <span
              className={
                'ritual-check ' + (isWatered(h, today) ? 'checked' : '')
              }
            >
              {isWatered(h, today) && <Icon name="check" size={12} />}
            </span>
            <span>{h.title}</span>
            <Icon name="chevron" size={13} />
          </button>
        ))}
      </div>
      <button className="text-button" onClick={() => navigate('habits')}>
        {t('Ver mi rutina', 'See my routine')}
        <Icon name="arrow" size={15} />
      </button>
    </section>
  )
}
export function Overview() {
  const { state, t, navigate, openAdd, confirmReset, L } = useGarden()
  const active = state.habits.filter((h) => !h.paused)
  const pending = active.filter((h) => isDue(h, state.lastReconciled)).length
  const harvested = state.history.filter((h) =>
    ['harvested', 'completed'].includes(h.finalStatus)
  ).length
  const level = getLevel(state.totalXP)
  const week = weekStart(state.lastReconciled)
  const ecosystem = getEcosystem(state)
  return (
    <>
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="eyebrow">
            <span className="tiny-sprout" />
            {t('LO BUENO CRECE POCO A POCO', 'GOOD THINGS GROW SLOWLY')}
          </span>
          <h1>
            {t('Cultiva hábitos.', 'Grow habits.')}
            <br />
            <em>{t('Florece a tu ritmo.', 'Bloom at your pace.')}</em>
          </h1>
          <p>
            {t(
              'Tu constancia tiene vida. Dale un pequeño cuidado cada día y mira lo lejos que puedes llegar.',
              'Your consistency is alive. Give it a little care each day and see how far you can grow.'
            )}
          </p>
          <button className="button button-green" onClick={openAdd}>
            <Icon name="plus" size={17} />
            {t('Plantar un hábito', 'Plant a habit')}
          </button>
        </div>
        <div className="welcome-art">
          <span className="art-caption">
            {t('UN JARDÍN TAN ÚNICO COMO TÚ', 'A GARDEN AS UNIQUE AS YOU')}
          </span>
          <PlantArt hero />
          <span className="botanical-label">
            GROW WITH INTENTION · EST.{' '}
            {new Date(dateFromKey(state.lastReconciled)).getFullYear()}
          </span>
        </div>
      </section>
      {state.demo && (
        <div className="demo-notice">
          <Icon name="seed" size={16} />
          <p>
            {t(
              'Estás explorando un jardín de ejemplo. Hazlo tuyo cuando quieras.',
              'You are exploring a sample garden. Make it your own whenever you are ready.'
            )}
          </p>
          <button onClick={confirmReset}>
            {t('Empezar mi jardín', 'Start my garden')}{' '}
            <Icon name="arrow" size={14} />
          </button>
        </div>
      )}
      <div className="stats-grid">
        {[
          {
            icon: 'leaf',
            value: active.length,
            label: t('Plantas activas', 'Active plants'),
            note: t('Un propósito en cada una', 'A purpose in each one'),
            color: 'sage'
          },
          {
            icon: 'water',
            value: pending,
            label: t('Por cuidar hoy', 'To care for today'),
            note: t('Pequeños pasos pendientes', 'Small steps waiting'),
            color: 'blue'
          },
          {
            icon: 'flame',
            value: Math.max(0, ...active.map((h) => h.streak)),
            label: t('Mejor racha activa', 'Best active streak'),
            note: t('La constancia echa raíces', 'Consistency takes root'),
            color: 'terra'
          },
          {
            icon: 'seed',
            value: harvested,
            label: t('Logros cosechados', 'Harvested achievements'),
            note: t('Mira cuánto has crecido', 'Look how far you have grown'),
            color: 'gold'
          }
        ].map((stat) => (
          <div className={'stat-card ' + stat.color} key={stat.label}>
            <div>
              <span>{stat.label}</span>
              <strong>{String(stat.value).padStart(2, '0')}</strong>
              <small>{stat.note}</small>
            </div>
            <span className="stat-icon">
              <Icon name={stat.icon} size={23} />
            </span>
          </div>
        ))}
      </div>
      <div className="dashboard-columns">
        <div className="dashboard-main">
          <SectionTitle
            eyebrow={t('TU PEQUEÑO ECOSISTEMA', 'YOUR LITTLE ECOSYSTEM')}
            title={t('Lo que crece hoy', 'Growing today')}
          >
            <button className="text-button" onClick={() => navigate('habits')}>
              {t('Ver todos', 'View all')}
              <Icon name="arrow" size={16} />
            </button>
          </SectionTitle>
          {active.length ? (
            <div className="habit-grid">
              {[...active]
                .sort(
                  (a, b) =>
                    Number(isDue(b, state.lastReconciled)) -
                    Number(isDue(a, state.lastReconciled))
                )
                .slice(0, 4)
                .map((h) => (
                  <HabitCard key={h.id} habit={h} />
                ))}
            </div>
          ) : (
            <Empty
              title={t(
                'Aquí crecerán cosas buenas.',
                'Good things will grow here.'
              )}
              description={t(
                'Empieza con algo pequeño. Tu primer hábito será la semilla.',
                'Start small. Your first habit will be the seed.'
              )}
            >
              <button className="button button-green" onClick={openAdd}>
                <Icon name="plus" />
                {t('Plantar mi primer hábito', 'Plant my first habit')}
              </button>
            </Empty>
          )}
          <section className="week-card panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">
                  {t('LA CONSTANCIA SE CONSTRUYE', 'CONSISTENCY IS BUILT')}
                </span>
                <h3>{t('Una semana para crecer', 'A week to grow')}</h3>
              </div>
              <Icon name="calendar" size={21} />
            </div>
            <div className="week-days">
              {Array.from({ length: 7 }, (_, i) => {
                const key = shiftDate(week, i)
                const count =
                  state.habits.filter((h) => isWatered(h, key)).length +
                  state.history.filter((h) => h.completedDates?.includes(key))
                    .length
                return (
                  <div
                    key={key}
                    className={
                      (key === state.lastReconciled ? 'today ' : '') +
                      (key > state.lastReconciled ? 'future ' : '') +
                      (count ? 'watered' : '')
                    }
                    title={key + ' · ' + count + ' ' + t('riegos', 'waterings')}
                  >
                    <span>{L.days[i]}</span>
                    <strong>{dateFromKey(key).getDate()}</strong>
                    <span className="week-mark">
                      {count ? <Icon name="check" size={12} /> : <span />}
                    </span>
                  </div>
                )
              })}
            </div>
            <p className="microcopy">
              {t(
                'Cada marca representa un día en el que cuidaste al menos un hábito.',
                'Each mark represents a day you cared for at least one habit.'
              )}
            </p>
          </section>
        </div>
        <aside className="dashboard-aside">
          <TodayRitual />
          <section className="level-card panel">
            <div className="panel-header">
              <span className="eyebrow">
                {t('TÚ TAMBIÉN ESTÁS CRECIENDO', 'YOU ARE GROWING TOO')}
              </span>
              <Icon name="leaf" size={18} />
            </div>
            <div className="level-identity">
              <span className="level-number">
                {String(level.level).padStart(2, '0')}
              </span>
              <div>
                <small>{t('Nivel de jardinero', 'Gardener level')}</small>
                <h3>{level.title[state.lang]}</h3>
              </div>
            </div>
            <Progress
              value={level.pct}
              label={t('Progreso de nivel', 'Level progress')}
            />
            <div className="level-xp">
              <strong>{state.totalXP} XP</strong>
              <span>
                {level.next
                  ? level.next + ' XP ' + t('para subir', 'to level up')
                  : t('Nivel máximo', 'Max level')}
              </span>
            </div>
            <button
              className="text-button"
              onClick={() => navigate('analytics')}
            >
              {t('Mi crecimiento', 'My growth')}
              <Icon name="arrow" size={15} />
            </button>
          </section>
          <div className="ecosystem-note">
            <Icon name="garden" size={24} />
            <div>
              <span className="eyebrow">
                {t('SALUD DEL ECOSISTEMA', 'ECOSYSTEM HEALTH')}
              </span>
              <strong>
                {ecosystem}%{' '}
                <small>
                  {ecosystem >= 65
                    ? t('En armonía', 'In harmony')
                    : ecosystem >= 35
                      ? t('Echando raíces', 'Taking root')
                      : t('Necesita cuidado', 'Needs care')}
                </small>
              </strong>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
export function HabitsView() {
  const { state, t, L, openAdd } = useGarden()
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    status: 'all',
    sort: 'recent'
  })
  const change = (key, value) => setFilters((old) => ({ ...old, [key]: value }))
  const habits = filterHabits(state.habits, filters, state.lastReconciled)
  const statuses = [
    { id: 'all', label: t('Todos', 'All') },
    { id: 'pending', label: t('Por regar', 'To water') },
    { id: 'done', label: t('Regados', 'Watered') },
    { id: 'paused', label: t('Semillero', 'Seedbed') },
    { id: 'ready', label: t('Para cosechar', 'To harvest') }
  ]
  return (
    <>
      <SectionTitle
        eyebrow={t(
          'CADA HÁBITO CUENTA UNA HISTORIA',
          'EVERY HABIT TELLS A STORY'
        )}
        title={t('Tus hábitos, tus raíces.', 'Your habits, your roots.')}
      >
        <button className="button button-green" onClick={openAdd}>
          <Icon name="plus" size={17} />
          {t('Nuevo hábito', 'New habit')}
        </button>
      </SectionTitle>
      <div className="filter-bar">
        <label className="search-input">
          <Icon name="search" size={18} />
          <input
            aria-label={t('Buscar hábitos', 'Search habits')}
            placeholder={t(
              'Busca lo que quieres cultivar…',
              'Find what you want to grow…'
            )}
            value={filters.search}
            onChange={(e) => change('search', e.target.value)}
          />
        </label>
        <select
          aria-label={t('Filtrar categoría', 'Filter category')}
          value={filters.category}
          onChange={(e) => change('category', e.target.value)}
        >
          <option value="all">
            {t('Todas las categorías', 'All categories')}
          </option>
          {L.cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.l}
            </option>
          ))}
        </select>
        <select
          aria-label={t('Ordenar hábitos', 'Sort habits')}
          value={filters.sort}
          onChange={(e) => change('sort', e.target.value)}
        >
          <option value="recent">{t('Más recientes', 'Most recent')}</option>
          <option value="health">{t('Necesitan cuidado', 'Need care')}</option>
          <option value="name">{t('Nombre A–Z', 'Name A–Z')}</option>
        </select>
      </div>
      <div
        className="filter-chips"
        role="group"
        aria-label={t('Estado del hábito', 'Habit status')}
      >
        {statuses.map((status) => (
          <button
            key={status.id}
            className={filters.status === status.id ? 'selected' : ''}
            aria-pressed={filters.status === status.id}
            onClick={() => change('status', status.id)}
          >
            {status.label}
            {status.id === 'all' && <span>{state.habits.length}</span>}
          </button>
        ))}
        <span className="result-count">
          {habits.length} {t('resultados', 'results')}
        </span>
      </div>
      {habits.length ? (
        <div className="habit-grid full-grid">
          {habits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>
      ) : (
        <Empty
          icon="search"
          title={t('Todavía no hay brotes por aquí.', 'No sprouts here yet.')}
          description={t(
            'Prueba otros filtros o planta un nuevo hábito.',
            'Try different filters or plant a new habit.'
          )}
        >
          <button
            className="button button-plain"
            onClick={() =>
              setFilters({
                search: '',
                category: 'all',
                status: 'all',
                sort: 'recent'
              })
            }
          >
            {t('Limpiar filtros', 'Clear filters')}
          </button>
        </Empty>
      )}
    </>
  )
}
export function FocusView() {
  const { state, t } = useGarden()
  const sessions = state.activity.filter((a) => a.type === 'focus')
  const totalMinutes = sessions.reduce((sum, a) => sum + (a.minutes || 0), 0)
  return (
    <>
      <SectionTitle
        eyebrow={t(
          'DALE ESPACIO A LO IMPORTANTE',
          'MAKE ROOM FOR WHAT MATTERS'
        )}
        title={t('Un momento para echar raíces.', 'A moment to take root.')}
      />
      <div className="focus-layout">
        <section className="panel focus-main">
          <FocusTimer />
        </section>
        <aside>
          <section className="focus-guide panel">
            <span className="eyebrow">
              {t('ENFOQUE QUE NUTRE', 'NOURISHING FOCUS')}
            </span>
            <h3>
              {t('Menos ruido.', 'Less noise.')}
              <br />
              <em>{t('Más presencia.', 'More presence.')}</em>
            </h3>
            <PlantArt category="mindfulness" health={80} />
            <ol>
              <li>
                {t(
                  'Elige un hábito y una duración.',
                  'Choose a habit and a duration.'
                )}
              </li>
              <li>
                {t(
                  'Haz espacio. Solo una cosa a la vez.',
                  'Make space. Just one thing at a time.'
                )}
              </li>
              <li>
                {t(
                  'Al terminar, aplica el fertilizante.',
                  'When done, apply the fertilizer.'
                )}
              </li>
            </ol>
          </section>
          <div className="focus-summary">
            <span>
              <strong>{sessions.length}</strong>
              {t('sesiones completadas', 'completed sessions')}
            </span>
            <span>
              <strong>
                {totalMinutes}
                <small>min</small>
              </strong>
              {t('de atención plena', 'of mindful focus')}
            </span>
          </div>
        </aside>
      </div>
      {sessions.length > 0 && (
        <section className="panel recent-sessions">
          <h3>{t('Tus últimas sesiones', 'Your latest sessions')}</h3>
          {sessions
            .slice(-5)
            .reverse()
            .map((session) => (
              <div className="session-row" key={session.id}>
                <Icon name="timer" size={17} />
                <span>
                  {session.title}
                  <small>{session.date}</small>
                </span>
                <strong>{session.minutes} min</strong>
                <Tag tone="green">+{session.xp} XP</Tag>
              </div>
            ))}
        </section>
      )}
    </>
  )
}
export function GreenhouseView() {
  const { state, t, dispatch } = useGarden()
  const [filter, setFilter] = useState('all')
  const paused = state.habits.filter((h) => h.paused)
  const history = [...state.history]
    .filter((h) => filter === 'all' || h.finalStatus === filter)
    .sort((a, b) => b.archivedAt - a.archivedAt)
  return (
    <>
      <SectionTitle
        eyebrow={t(
          'TODO PROCESO DEJA ALGO BUENO',
          'EVERY PROCESS LEAVES SOMETHING GOOD'
        )}
        title={t('Tu invernadero de historias.', 'Your greenhouse of stories.')}
      />
      <section className="greenhouse-banner">
        <PlantArt category="learning" health={100} />
        <div>
          <span className="eyebrow">
            {t('CRECER TAMBIÉN ES RECORDAR', 'GROWING IS ALSO REMEMBERING')}
          </span>
          <h2>
            {t(
              'Hay logros que merecen quedarse.',
              'Some achievements deserve to stay.'
            )}
          </h2>
          <p>
            {t(
              'Aquí viven tus cosechas y los caminos que decidiste cerrar. Cada uno forma parte de tu crecimiento.',
              'Your harvests and the paths you chose to close live here. Each is part of your growth.'
            )}
          </p>
        </div>
      </section>
      {paused.length > 0 && (
        <section className="seedbed-section">
          <SectionTitle
            title={t('Descansando en el semillero', 'Resting in the seedbed')}
          />
          <div className="seedbed-grid">
            {paused.map((h) => (
              <div className="seedbed-card" key={h.id}>
                <PlantArt category={h.category} health={h.health} />
                <div>
                  <h3>{h.title}</h3>
                  <p>
                    {Math.round(h.health)}% ·{' '}
                    {t('Progreso protegido', 'Progress protected')}
                  </p>
                  <button
                    className="button compact button-green"
                    onClick={() => dispatch({ type: 'PAUSE', id: h.id })}
                  >
                    <Icon name="play" size={14} />
                    {t('Retomar hábito', 'Resume habit')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <SectionTitle title={t('El archivo de tu jardín', 'Your garden archive')}>
        <span className="microcopy">
          {state.history.length} {t('historias', 'stories')}
        </span>
      </SectionTitle>
      <div className="filter-chips">
        {[
          { id: 'all', label: t('Todas', 'All') },
          { id: 'harvested', label: t('Cosechadas', 'Harvested') },
          { id: 'completed', label: t('Completadas', 'Completed') },
          { id: 'abandoned', label: t('Archivadas', 'Archived') }
        ].map((entry) => (
          <button
            key={entry.id}
            className={filter === entry.id ? 'selected' : ''}
            aria-pressed={filter === entry.id}
            onClick={() => setFilter(entry.id)}
          >
            {entry.label}
          </button>
        ))}
      </div>
      {history.length ? (
        <div className="history-grid">
          {history.map((h) => (
            <article className="history-card" key={h.id}>
              <div className="history-illustration">
                <PlantArt
                  category={h.category}
                  health={h.finalStatus === 'abandoned' ? 20 : 100}
                />
                <Tag tone={h.finalStatus === 'abandoned' ? 'terra' : 'green'}>
                  {h.finalStatus === 'abandoned'
                    ? t('Archivada', 'Archived')
                    : h.finalStatus === 'completed'
                      ? t('Completada', 'Completed')
                      : t('Cosechada', 'Harvested')}
                </Tag>
              </div>
              <div className="history-copy">
                <h3>{h.title}</h3>
                <span>
                  {new Intl.DateTimeFormat(state.lang, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }).format(new Date(h.archivedAt))}
                </span>
                <strong>
                  {h.xp
                    ? '+' + h.xp + ' XP'
                    : t('Un aprendizaje más', 'Another lesson learned')}
                </strong>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          icon="archive"
          title={t(
            'Las mejores historias están por crecer.',
            'The best stories are yet to grow.'
          )}
          description={t(
            'Tus hábitos cosechados y archivados aparecerán aquí.',
            'Your harvested and archived habits will appear here.'
          )}
        />
      )}
    </>
  )
}
export function AnalyticsView() {
  const { state, t, L } = useGarden()
  const level = getLevel(state.totalXP)
  const success = state.history.filter(
    (h) => h.finalStatus !== 'abandoned'
  ).length
  const waterings = state.activity.filter((a) => a.type === 'water').length
  const minutes = state.activity
    .filter((a) => a.type === 'focus')
    .reduce((sum, a) => sum + (a.minutes || 0), 0)
  const counts = Object.groupBy(
    state.activity.filter((a) =>
      ['water', 'subtask', 'focus'].includes(a.type)
    ),
    (entry) => entry.date
  )
  const perks = [
    t(
      'Tu jardín personal y las herramientas para cuidarlo.',
      'Your personal garden and the tools to care for it.'
    ),
    t(
      'Una quinta subtarea para tus hábitos.',
      'A fifth subtask for your habits.'
    ),
    t(
      'Dos días activos de gracia antes de perder salud.',
      'Two active grace days before losing health.'
    ),
    t(
      'Dos puntos extra de crecimiento por riego.',
      'Two extra growth points per watering.'
    ),
    t(
      'Las sesiones de 5 minutos reciben el bonus de 15.',
      'Five-minute sessions receive the 15-minute growth bonus.'
    ),
    t('Cosechar otorga 20 XP extra.', 'Harvesting awards 20 extra XP.'),
    t(
      'Cada tercer día de racha suma 3% de crecimiento.',
      'Every third streak day adds 3% growth.'
    ),
    t(
      'El semillero ya no penaliza tu ecosistema.',
      'The seedbed no longer reduces ecosystem health.'
    ),
    t(
      'Recuperación pasiva de 5% de salud al día.',
      'Passive recovery of 5% health each day.'
    ),
    t(
      'Recompensas de crecimiento y XP multiplicadas por 1.5.',
      'Growth and XP rewards multiplied by 1.5.'
    )
  ]
  return (
    <>
      <SectionTitle
        eyebrow={t('TU PROGRESO TIENE RAÍCES', 'YOUR PROGRESS HAS ROOTS')}
        title={t('Mira cuánto has crecido.', 'Look how far you have grown.')}
      />
      <div className="analytics-stats">
        {[
          {
            value: state.totalXP,
            label: t('Experiencia total', 'Total experience'),
            suffix: 'XP'
          },
          {
            value: waterings,
            label: t('Riegos registrados', 'Recorded waterings'),
            suffix: ''
          },
          {
            value: minutes,
            label: t('Tiempo de enfoque', 'Focus time'),
            suffix: 'min'
          },
          {
            value: state.history.length
              ? Math.round((success / state.history.length) * 100)
              : 0,
            label: t(
              'Cosechas y logros del archivo',
              'Harvests and achievements in archive'
            ),
            suffix: '%'
          }
        ].map((item) => (
          <div className="panel analytics-stat" key={item.label}>
            <span>{item.label}</span>
            <strong>
              {item.value}
              <small>{item.suffix}</small>
            </strong>
          </div>
        ))}
      </div>
      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              {t(
                'PEQUEÑAS ACCIONES, GRANDES RAÍCES',
                'SMALL ACTIONS, DEEP ROOTS'
              )}
            </span>
            <h3>
              {t('Tu constancia, día a día', 'Your consistency, day by day')}
            </h3>
          </div>
          <Tag>{t('Últimos 84 días', 'Last 84 days')}</Tag>
        </div>
        <div className="heatmap-scroll">
          <div
            className="heatmap"
            role="img"
            aria-label={t(
              'Mapa de actividad de los últimos 84 días',
              'Activity map for the last 84 days'
            )}
          >
            {Array.from({ length: 84 }, (_, i) => {
              const key = shiftDate(state.lastReconciled, i - 83)
              const count = counts[key]?.length || 0
              return (
                <span
                  key={key}
                  className={'heat-cell heat-' + Math.min(4, count)}
                  title={key + ': ' + count + ' ' + t('acciones', 'actions')}
                />
              )
            })}
          </div>
        </div>
        <div className="heatmap-legend">
          <span>
            {t(
              'Cada cuidado deja una marca.',
              'Every act of care leaves a mark.'
            )}
          </span>
          <div>
            {t('Menos', 'Less')}
            {[0, 1, 2, 3, 4].map((n) => (
              <span key={n} className={'heat-cell heat-' + n} />
            ))}
            {t('Más', 'More')}
          </div>
        </div>
      </section>
      <div className="analytics-columns">
        <section className="panel category-stats">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                {t('UN JARDÍN CON EQUILIBRIO', 'A BALANCED GARDEN')}
              </span>
              <h3>{t('Tus áreas de crecimiento', 'Your growth areas')}</h3>
            </div>
            <Icon name="chart" />
          </div>
          {L.cats.map((category) => {
            const total = [...state.habits, ...state.history].filter(
              (h) => h.category === category.id
            ).length
            return (
              <div className="category-stat" key={category.id}>
                <div>
                  <span>
                    {category.e} {category.l}
                  </span>
                  <strong>{total}</strong>
                </div>
                <Progress
                  value={
                    (total /
                      Math.max(1, state.habits.length + state.history.length)) *
                    100
                  }
                  label={category.l}
                />
              </div>
            )
          })}
        </section>
        <section className="panel gardener-card">
          <div className="gardener-heading">
            <span className="level-number">
              {String(level.level).padStart(2, '0')}
            </span>
            <div>
              <span className="eyebrow">
                {t('NIVEL DE JARDINERO', 'GARDENER LEVEL')}
              </span>
              <h3>{level.title[state.lang]}</h3>
            </div>
          </div>
          <Progress
            value={level.pct}
            label={t(
              'Progreso hacia el siguiente nivel',
              'Progress to next level'
            )}
          />
          <p className="microcopy">
            {level.next
              ? level.next +
                ' XP ' +
                t('para el siguiente nivel', 'to the next level')
              : t(
                  'Has alcanzado el nivel máximo.',
                  'You reached the maximum level.'
                )}
          </p>
          <ol className="perks-list">
            {perks.map((perk, index) => (
              <li
                key={perk}
                className={index + 1 <= level.level ? 'unlocked' : ''}
              >
                <span>
                  {index + 1 <= level.level ? (
                    <Icon name="check" size={13} />
                  ) : (
                    String(index + 1).padStart(2, '0')
                  )}
                </span>
                <p>{perk}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  )
}
