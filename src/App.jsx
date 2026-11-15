import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { gardenStore } from './lib/store'
import { GardenContext } from './lib/context'
import { dateFromKey, dateKey, isDue } from './lib/garden'
import { TR } from './data/original'
import Icon from './components/Icon'
import PlantArt from './components/PlantArt'
import { Modal } from './components/UI'
import HabitForm from './components/HabitForm'
import HabitDetail from './components/HabitDetail'
import Help from './components/Help'
import Settings from './components/Settings'
import {
  Overview,
  HabitsView,
  FocusView,
  GreenhouseView,
  AnalyticsView
} from './components/Views'
import './App.css'

const PAGES = [
  'overview',
  'habits',
  'focus',
  'greenhouse',
  'analytics',
  'settings'
]
const initialPage = () =>
  typeof window !== 'undefined' && PAGES.includes(window.location.hash.slice(1))
    ? window.location.hash.slice(1)
    : 'overview'
const download = (content, name) => {
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export default function App() {
  const state = useSyncExternalStore(
    gardenStore.subscribe,
    gardenStore.getSnapshot,
    gardenStore.getSnapshot
  )
  const [page, setPage] = useState(initialPage)
  const [modal, setModal] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [toast, setToast] = useState(null)
  const [offline, setOffline] = useState(
    () => typeof navigator !== 'undefined' && !navigator.onLine
  )
  const t = (es, en) => (state.lang === 'es' ? es : en)
  const L = TR[state.lang]
  const pending = state.habits.filter((h) =>
    isDue(h, state.lastReconciled)
  ).length
  const selected = state.habits.find((h) => h.id === selectedId)
  const navigate = (next) => {
    setPage(next)
    window.history.pushState(null, '', '#' + next)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const dispatch = useCallback((action) => {
    const before = gardenStore.getSnapshot()
    gardenStore.dispatch(action)
    const after = gardenStore.getSnapshot()
    const xp = after.totalXP - before.totalXP
    if (xp > 0) setToast({ kind: 'xp', xp, id: Date.now() })
    else if (
      after !== before &&
      ['ADD', 'EDIT', 'PAUSE', 'ARCHIVE', 'IMPORT', 'START_EMPTY'].includes(
        action.type
      )
    )
      setToast({ kind: action.type, id: Date.now() })
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme
    document.documentElement.lang = state.lang
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', state.theme === 'dark' ? '#15291f' : '#f5f3e9')
  }, [state.theme, state.lang])
  useEffect(() => {
    const refresh = () => gardenStore.dispatch({ type: 'RECONCILE' })
    const sync = (event) => {
      if (event.key === 'digital-garden:v2') gardenStore.sync()
    }
    const hash = () => setPage(initialPage())
    const online = () => setOffline(!navigator.onLine)
    const timer = setInterval(refresh, 1000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('storage', sync)
    window.addEventListener('hashchange', hash)
    window.addEventListener('popstate', hash)
    window.addEventListener('online', online)
    window.addEventListener('offline', online)
    refresh()
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('storage', sync)
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('popstate', hash)
      window.removeEventListener('online', online)
      window.removeEventListener('offline', online)
    }
  }, [])
  useEffect(() => {
    if (!toast) return
    const timeout = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timeout)
  }, [toast])
  const exportBackup = () =>
    download(gardenStore.export(), 'digital-garden-' + dateKey() + '.json')
  const items = [
    {
      id: 'overview',
      label: t('Mi jardín', 'My garden'),
      icon: 'garden',
      mobile: t('Jardín', 'Garden')
    },
    {
      id: 'habits',
      label: t('Mis hábitos', 'My habits'),
      icon: 'habits',
      mobile: t('Hábitos', 'Habits')
    },
    {
      id: 'focus',
      label: t('Tiempo de enfoque', 'Focus time'),
      icon: 'timer',
      mobile: t('Enfoque', 'Focus')
    },
    {
      id: 'greenhouse',
      label: t('Invernadero', 'Greenhouse'),
      icon: 'archive',
      mobile: t('Archivo', 'Archive')
    },
    {
      id: 'analytics',
      label: t('Mi crecimiento', 'My growth'),
      icon: 'chart',
      mobile: t('Progreso', 'Progress')
    }
  ]
  const openAdd = () => {
    setSelectedId(null)
    setModal('add')
  }
  const openHelp = () => {
    setSelectedId(null)
    setModal('help')
  }
  const context = {
    state,
    t,
    L,
    dispatch,
    navigate,
    openAdd,
    openHelp,
    exportBackup,
    openHabit: (id) => {
      setModal(null)
      setSelectedId(id)
    },
    editHabit: (id) => {
      setSelectedId(id)
      setModal('edit')
    },
    confirmArchive: (id) => setConfirmation({ type: 'archive', id }),
    confirmReset: () => setConfirmation({ type: 'reset' }),
    confirmImport: (value) => setConfirmation({ type: 'import', value })
  }
  const messages = {
    ADD: t('Una nueva semilla en tu jardín.', 'A new seed in your garden.'),
    EDIT: t(
      'Los detalles de tu hábito están guardados.',
      'Your habit details are saved.'
    ),
    PAUSE: t('Tu jardín sigue tu ritmo.', 'Your garden follows your pace.'),
    ARCHIVE: t(
      'Esta historia está en tu invernadero.',
      'This story is in your greenhouse.'
    ),
    IMPORT: t('Tu jardín está de vuelta.', 'Your garden is back.'),
    START_EMPTY: t(
      'Un nuevo comienzo. A tu manera.',
      'A new beginning. Your way.'
    )
  }
  return (
    <GardenContext.Provider value={context}>
      <a href="#main-content" className="skip-link">
        {t('Saltar al contenido', 'Skip to content')}
      </a>
      <div className="app-shell">
        <aside className="sidebar">
          <a className="wordmark" href="#overview" aria-label="Digital Garden">
            <span className="wordmark-kicker">HABITAT FOR YOUR HABITS</span>
            <span>
              digital
              <br />
              <em>garden.</em>
              <span className="wordmark-leaf">
                <Icon name="leaf" size={29} />
              </span>
            </span>
          </a>
          <span className="sidebar-nav-label">
            {t('TU ESPACIO PARA CRECER', 'YOUR SPACE TO GROW')}
          </span>
          <nav
            className="sidebar-nav"
            aria-label={t('Navegación principal', 'Main navigation')}
          >
            {items.map((item) => (
              <button
                key={item.id}
                className={page === item.id ? 'active' : ''}
                aria-current={page === item.id ? 'page' : undefined}
                onClick={() => navigate(item.id)}
              >
                <Icon name={item.icon} size={21} />
                <span>{item.label}</span>
                {item.id === 'habits' && pending > 0 ? (
                  <small>{pending}</small>
                ) : item.id === 'focus' && state.timer ? (
                  <span className="running-dot" />
                ) : null}
              </button>
            ))}
          </nav>
          <button className="button sidebar-add" onClick={openAdd}>
            <Icon name="plus" size={18} />
            {t('Plantar un hábito', 'Plant a habit')}
          </button>
          <div className="sidebar-wisdom">
            <PlantArt category="nutrition" health={80} />
            <p>
              {t(
                'No te compares con otros jardines.',
                'Do not compare yourself to other gardens.'
              )}
              <em>
                {t(
                  'El tuyo tiene su propio ritmo.',
                  'Yours has its own rhythm.'
                )}
              </em>
            </p>
            <span>GROW A LITTLE, EVERY DAY.</span>
          </div>
          <div className="sidebar-bottom">
            <button
              className={page === 'settings' ? 'active' : ''}
              onClick={() => navigate('settings')}
            >
              <Icon name="settings" size={18} />
              {t('Ajustes', 'Settings')}
            </button>
            <button onClick={openHelp}>
              <Icon name="help" size={18} />
              {t('Guía del jardín', 'Garden guide')}
            </button>
            <div className="local-profile">
              <span>DG</span>
              <div>
                <strong>
                  {t('Tu espacio personal', 'Your personal space')}
                </strong>
                <small>
                  <span className="saved-dot" />
                  {state.storageError
                    ? t('Guardado no disponible', 'Saving unavailable')
                    : t('Guardado en este dispositivo', 'Saved on this device')}
                </small>
              </div>
            </div>
          </div>
        </aside>
        <div className="app-main">
          <header className="topbar">
            <div className="topbar-breadcrumb">
              <span className="mobile-wordmark">digital garden.</span>
              <span className="desktop-breadcrumb">
                Digital Garden <span>/</span>{' '}
                {items.find((item) => item.id === page)?.label ||
                  t('Ajustes', 'Settings')}
              </span>
            </div>
            <div className="topbar-actions">
              <span className="today-date">
                <Icon name="calendar" size={15} />
                {new Intl.DateTimeFormat(state.lang, {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short'
                }).format(dateFromKey(state.lastReconciled))}
              </span>
              <button
                className="icon-button language-button"
                aria-label={t(
                  'Cambiar idioma a inglés',
                  'Switch language to Spanish'
                )}
                onClick={() =>
                  dispatch({
                    type: 'PREFERENCES',
                    value: { lang: state.lang === 'es' ? 'en' : 'es' }
                  })
                }
              >
                {state.lang === 'es' ? 'EN' : 'ES'}
              </button>
              <button
                className="icon-button"
                aria-label={
                  state.theme === 'dark'
                    ? t('Activar tema día', 'Activate day theme')
                    : t('Activar tema noche', 'Activate night theme')
                }
                onClick={() =>
                  dispatch({
                    type: 'PREFERENCES',
                    value: { theme: state.theme === 'dark' ? 'light' : 'dark' }
                  })
                }
              >
                <Icon
                  name={state.theme === 'dark' ? 'sun' : 'moon'}
                  size={18}
                />
              </button>
              <button
                className={
                  'profile-button ' + (page === 'settings' ? 'active' : '')
                }
                onClick={() => navigate('settings')}
                aria-label={t('Abrir ajustes', 'Open settings')}
              >
                DG
              </button>
            </div>
          </header>
          <main id="main-content" className={'page-content page-' + page}>
            {state.storageError && (
              <div className="storage-alert" role="alert">
                <Icon name="file" size={20} />
                <p>
                  {t(
                    'No podemos guardar en este navegador. Tus cambios actuales podrían perderse al cerrar. Exporta un respaldo desde Ajustes.',
                    'We cannot save in this browser. Current changes may be lost when closing. Export a backup in Settings.'
                  )}
                </p>
                <button onClick={() => navigate('settings')}>
                  {t('Ver opciones', 'See options')}
                </button>
              </div>
            )}
            {offline && (
              <div className="offline-notice" role="status">
                <Icon name="wifi" size={15} />
                {t(
                  'Sin conexión. Puedes seguir cuidando tu jardín en este dispositivo.',
                  'Offline. You can keep caring for your garden on this device.'
                )}
              </div>
            )}
            {page !== 'overview' && (
              <h1 className="visually-hidden">
                {items.find((item) => item.id === page)?.label ||
                  t('Ajustes', 'Settings')}
              </h1>
            )}
            {page === 'overview' && <Overview />}
            {page === 'habits' && <HabitsView />}
            {page === 'focus' && <FocusView />}
            {page === 'greenhouse' && <GreenhouseView />}
            {page === 'analytics' && <AnalyticsView />}
            {page === 'settings' && <Settings />}
            <footer className="app-footer">
              <span>
                Digital Garden <span>·</span>{' '}
                {t('Hecho para crecer contigo.', 'Made to grow with you.')}
              </span>
              <span className="author-credit">
                {t('Hecho por', 'Made by')}{' '}
                <a
                  href="https://github.com/JOSY12"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Josmer Bertel Calle
                </a>
              </span>
            </footer>
          </main>
        </div>
        <nav
          className="mobile-nav"
          aria-label={t('Navegación móvil', 'Mobile navigation')}
        >
          {items.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? 'active' : ''}
              aria-current={page === item.id ? 'page' : undefined}
              onClick={() => navigate(item.id)}
            >
              <Icon name={item.icon} size={21} />
              <span>{item.mobile}</span>
              {item.id === 'focus' && state.timer && (
                <span className="running-dot" />
              )}
            </button>
          ))}
        </nav>
      </div>
      {state.timer && page !== 'focus' && !selected && (
        <button className="floating-session" onClick={() => navigate('focus')}>
          <Icon name="timer" size={17} />
          <span>
            {state.timer.status === 'complete'
              ? t(
                  'Tu sesión terminó. Recoge tu recompensa.',
                  'Session complete. Claim your reward.'
                )
              : state.timer.status === 'paused'
                ? t('Sesión en pausa', 'Session paused')
                : t(
                    'Tu sesión sigue creciendo…',
                    'Your focus session is growing…'
                  )}
          </span>
          <Icon name="arrow" size={16} />
        </button>
      )}
      {(modal === 'add' || modal === 'edit') && (
        <HabitForm
          key={modal + selectedId}
          habit={modal === 'edit' ? selected : null}
          onClose={() => {
            setModal(null)
            setSelectedId(null)
          }}
        />
      )}
      {selected && !modal && (
        <HabitDetail
          key={selected.id}
          habit={selected}
          onClose={() => setSelectedId(null)}
        />
      )}
      {modal === 'help' && (
        <Help
          onClose={() => {
            setModal(null)
            dispatch({ type: 'PREFERENCES', value: { tutorialSeen: true } })
          }}
        />
      )}
      {confirmation && (
        <Modal
          title={
            confirmation.type === 'archive'
              ? t('¿Cerrar esta etapa?', 'Close this chapter?')
              : confirmation.type === 'import'
                ? t('¿Restaurar este jardín?', 'Restore this garden?')
                : t('¿Un nuevo comienzo?', 'A fresh start?')
          }
          eyebrow={t('TÚ DECIDES CÓMO CRECER', 'YOU CHOOSE HOW TO GROW')}
          onClose={() => setConfirmation(null)}
          className="confirmation-modal"
        >
          <p>
            {confirmation.type === 'archive'
              ? t(
                  'El hábito dejará tu jardín activo y pasará al historial como archivado. Su cierre influye en la salud del ecosistema.',
                  'This habit will leave your active garden and move to the archive. Closing it affects ecosystem health.'
                )
              : confirmation.type === 'import'
                ? t(
                    'El respaldo reemplazará los hábitos, el historial y las preferencias actuales. Exporta tu jardín antes de continuar si quieres conservarlo.',
                    'The backup replaces your current habits, history, and preferences. Export your garden first if you want to keep it.'
                  )
                : t(
                    'Se borrarán los hábitos, el historial, la experiencia y las sesiones actuales de este navegador. Puedes descargar un respaldo antes de empezar.',
                    'Current habits, history, experience, and sessions will be cleared in this browser. You can download a backup before starting.'
                  )}
          </p>
          {confirmation.type !== 'archive' && (
            <button className="text-button" onClick={exportBackup}>
              <Icon name="download" size={16} />
              {t('Descargar respaldo primero', 'Download a backup first')}
            </button>
          )}
          <div className="modal-actions">
            <button
              className="button button-plain"
              onClick={() => setConfirmation(null)}
            >
              {t('Cancelar', 'Cancel')}
            </button>
            <button
              className={
                'button ' +
                (confirmation.type === 'import'
                  ? 'button-green'
                  : 'button-danger')
              }
              onClick={() => {
                dispatch(
                  confirmation.type === 'archive'
                    ? { type: 'ARCHIVE', id: confirmation.id }
                    : confirmation.type === 'import'
                      ? { type: 'IMPORT', value: confirmation.value }
                      : { type: 'START_EMPTY' }
                )
                setConfirmation(null)
                setSelectedId(null)
                setModal(null)
              }}
            >
              {confirmation.type === 'archive'
                ? t('Archivar hábito', 'Archive habit')
                : confirmation.type === 'import'
                  ? t('Restaurar jardín', 'Restore garden')
                  : t('Empezar desde cero', 'Start from scratch')}
            </button>
          </div>
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <span className="toast-icon">
            <Icon name={toast.kind === 'xp' ? 'leaf' : 'check'} size={20} />
          </span>
          <div>
            <strong>
              {toast.kind === 'xp'
                ? '+' + toast.xp + ' XP'
                : t('Guardado en tu jardín', 'Saved in your garden')}
            </strong>
            <span>
              {toast.kind === 'xp'
                ? t(
                    'Cada pequeño paso te hace crecer.',
                    'Every small step helps you grow.'
                  )
                : messages[toast.kind]}
            </span>
          </div>
          <button
            className="icon-button small"
            aria-label={t('Cerrar aviso', 'Dismiss notification')}
            onClick={() => setToast(null)}
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}
    </GardenContext.Provider>
  )
}
