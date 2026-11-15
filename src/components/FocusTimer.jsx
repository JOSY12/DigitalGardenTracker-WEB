import { useEffect, useState } from 'react'
import { useGarden } from '../lib/context'
import { gardenStore } from '../lib/store'
import { POMO_OPTS } from '../data/original'
import { getLevel } from '../lib/garden'
import Icon from './Icon'
import { Empty } from './UI'
export default function FocusTimer({ habitId }) {
  const { state, t, dispatch } = useGarden()
  const [selectedId, setSelectedId] = useState(habitId || '')
  const [durationOverride, setDuration] = useState(null)
  const [now, setNow] = useState(Date.now)
  const [confirmReset, setConfirmReset] = useState(false)
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
      gardenStore.dispatch({ type: 'RECONCILE' })
    }, 1000)
    return () => clearInterval(timer)
  }, [])
  const active = state.habits.filter((habit) => !habit.paused)
  const session = state.timer
  const selected =
    active.find((h) => h.id === (session?.habitId || habitId || selectedId)) ||
    active[0]
  const duration = durationOverride || selected?.pomoDuration || 25
  if (!selected)
    return (
      <Empty
        icon="timer"
        title={t('El enfoque necesita una semilla.', 'Focus needs a seed.')}
        description={t(
          'Planta o retoma un hábito para comenzar una sesión.',
          'Plant or resume a habit to start a session.'
        )}
      />
    )
  const total = (session?.duration || duration) * 60000
  const remaining = session
    ? session.status === 'running'
      ? Math.max(0, session.endAt - now)
      : session.remaining
    : total
  const seconds = Math.ceil(remaining / 1000)
  const percent = Math.max(
    0,
    Math.min(100, ((total - remaining) / total) * 100)
  )
  const bonus = POMO_OPTS.find(
    (option) =>
      option.min ===
      (duration === 5 && getLevel(state.totalXP).level >= 5 ? 15 : duration)
  )?.bonus
  return (
    <div className="focus-timer">
      <div className="focus-selectors">
        <label className="field">
          <span>{t('Estoy cultivando', 'I am growing')}</span>
          <select
            value={selected.id}
            disabled={Boolean(session) || Boolean(habitId)}
            onChange={(e) => {
              setSelectedId(e.target.value)
              setDuration(null)
            }}
          >
            {active.map((h) => (
              <option key={h.id} value={h.id}>
                {h.title}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>{t('Tiempo para mí', 'Time for myself')}</span>
          <select
            value={session?.duration || duration}
            disabled={Boolean(session)}
            onChange={(e) => setDuration(Number(e.target.value))}
          >
            {POMO_OPTS.map((option) => (
              <option key={option.min} value={option.min}>
                {option.min} min
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="timer-face" style={{ '--timer-progress': percent + '%' }}>
        <div className="timer-face-inner">
          <span className="eyebrow">
            {session?.status === 'complete'
              ? t('SESIÓN COMPLETADA', 'SESSION COMPLETE')
              : session?.status === 'paused'
                ? t('UNA PEQUEÑA PAUSA', 'A LITTLE PAUSE')
                : t('RESPIRA. ENFOCA. CRECE.', 'BREATHE. FOCUS. GROW.')}{' '}
          </span>
          <strong
            role="timer"
            aria-label={t('Tiempo restante', 'Time remaining')}
          >
            {String(Math.floor(seconds / 60)).padStart(2, '0')}
            <span>:</span>
            {String(seconds % 60).padStart(2, '0')}
          </strong>
          <span className="timer-habit">{selected.title}</span>
          <Icon
            name={session?.status === 'complete' ? 'check' : 'leaf'}
            size={28}
          />
        </div>
      </div>
      <div className="timer-actions">
        {session?.status === 'complete' ? (
          <button
            className="button button-green"
            onClick={() => dispatch({ type: 'TIMER_CLAIM' })}
          >
            <Icon name="seed" />
            {t('Aplicar fertilizante', 'Apply fertilizer')}
          </button>
        ) : (
          <button
            className="button button-green"
            onClick={() =>
              dispatch({
                type: !session
                  ? 'TIMER_START'
                  : session.status === 'running'
                    ? 'TIMER_PAUSE'
                    : 'TIMER_RESUME',
                id: selected.id,
                duration
              })
            }
          >
            <Icon name={session?.status === 'running' ? 'pause' : 'play'} />
            {!session
              ? t('Comenzar sesión', 'Start session')
              : session.status === 'running'
                ? t('Pausar', 'Pause')
                : t('Continuar', 'Continue')}
          </button>
        )}
        {session && (
          <button
            className="icon-button"
            aria-label={t('Reiniciar temporizador', 'Reset timer')}
            onClick={() => setConfirmReset(true)}
          >
            <Icon name="reset" />
          </button>
        )}
      </div>
      {confirmReset && (
        <div className="inline-confirm">
          <p>
            {t(
              '¿Descartar esta sesión? No se otorgarán recompensas.',
              'Discard this session? No rewards will be granted.'
            )}
          </p>
          <div>
            <button
              className="button compact button-plain"
              onClick={() => setConfirmReset(false)}
            >
              {t('Continuar sesión', 'Keep session')}
            </button>
            <button
              className="button compact button-danger"
              onClick={() => {
                dispatch({ type: 'TIMER_RESET' })
                setConfirmReset(false)
              }}
            >
              {t('Descartar', 'Discard')}
            </button>
          </div>
        </div>
      )}
      <p className="timer-note">
        <Icon name="leaf" size={15} />
        {t(
          'Al terminar: crecimiento y XP. El riego se duplica durante este día.',
          'Finish to earn growth and XP. Watering is doubled for the day.'
        )}
        {!session && <span> +{bonus}%</span>}
      </p>
      <p className="microcopy">
        {t(
          'Puedes cambiar de pantalla o cerrar la pestaña. Tu sesión seguirá contando.',
          'You can switch screens or close the tab. Your session keeps counting.'
        )}
      </p>
    </div>
  )
}
