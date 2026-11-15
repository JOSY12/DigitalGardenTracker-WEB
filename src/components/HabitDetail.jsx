import { useState } from 'react'
import { useGarden } from '../lib/context'
import { isDue, isWatered, maxSubtasks, waterReward } from '../lib/garden'
import Icon from './Icon'
import PlantArt from './PlantArt'
import FocusTimer from './FocusTimer'
import { Modal, Progress, Tag } from './UI'
export default function HabitDetail({ habit, onClose }) {
  const { state, t, dispatch, editHabit, confirmArchive } = useGarden()
  const [tab, setTab] = useState('care')
  const [subtask, setSubtask] = useState('')
  const reward = waterReward(state, habit)
  const tabs = [
    { id: 'care', icon: 'water', label: t('Cuidado', 'Care') },
    { id: 'steps', icon: 'habits', label: t('Pequeños pasos', 'Small steps') },
    { id: 'focus', icon: 'timer', label: t('Enfoque', 'Focus') }
  ]
  return (
    <Modal
      title={habit.title}
      eyebrow={t('UNA PLANTA, UN PROPÓSITO', 'ONE PLANT, ONE PURPOSE')}
      onClose={onClose}
      className="detail-modal"
    >
      <div className="detail-overview">
        <PlantArt category={habit.category} health={habit.health} />
        <div>
          <Tag tone={habit.paused ? '' : 'green'}>
            {habit.paused
              ? t('En pausa', 'Paused')
              : habit.health >= 100
                ? t('Lista para cosechar', 'Ready to harvest')
                : t('En crecimiento', 'Growing')}
          </Tag>
          <strong>
            {Math.round(habit.health)}
            <span>%</span>
          </strong>
          <Progress value={habit.health} label={t('Crecimiento', 'Growth')} />
          <p>
            <Icon name="flame" size={14} /> {habit.streak}{' '}
            {t('de racha', 'streak')} <span>·</span> {habit.completedDays}{' '}
            {t('riegos', 'waterings')}
          </p>
        </div>
      </div>
      {habit.description && (
        <p className="habit-intention">“{habit.description}”</p>
      )}
      <div
        className="detail-tabs"
        role="tablist"
        aria-label={t('Cuidado del hábito', 'Habit care')}
      >
        {tabs.map((item, index) => (
          <button
            key={item.id}
            role="tab"
            id={'detail-tab-' + item.id}
            aria-selected={tab === item.id}
            aria-controls={'detail-panel-' + item.id}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
              event.preventDefault()
              const next =
                (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) %
                tabs.length
              setTab(tabs[next].id)
              event.currentTarget.parentElement.children[next].focus()
            }}
          >
            <Icon name={item.icon} size={16} />
            {item.label}
          </button>
        ))}
      </div>
      <div
        className="detail-panel"
        id={'detail-panel-' + tab}
        role="tabpanel"
        aria-labelledby={'detail-tab-' + tab}
      >
        {tab === 'care' && (
          <>
            <div className="care-message">
              <span className="care-message-icon">
                <Icon
                  name={
                    isWatered(habit, state.lastReconciled) ? 'check' : 'water'
                  }
                  size={31}
                />
              </span>
              <h3>
                {habit.paused
                  ? t(
                      'Las pausas también son parte de crecer.',
                      'Rest is part of growing.'
                    )
                  : isWatered(habit, state.lastReconciled)
                    ? t(
                        'Hoy ya diste un buen paso.',
                        'You took a good step today.'
                      )
                    : t(
                        'Un pequeño gesto. Nuevas raíces.',
                        'A small gesture. New roots.'
                      )}
              </h3>
              <p>
                {habit.paused
                  ? t(
                      'Tu planta está protegida en el semillero. Retómala cuando sea tu momento.',
                      'Your plant is safe in the seedbed. Resume when you are ready.'
                    )
                  : habit.boostDate === state.lastReconciled
                    ? t(
                        'Fertilizante activo: el riego de hoy vale el doble.',
                        'Fertilizer active: today’s watering counts double.'
                      )
                    : t(
                        'Registra tu hábito una vez al día. Cada paso aporta crecimiento y experiencia.',
                        'Check in once a day. Each step adds growth and experience.'
                      )}
              </p>
            </div>
            <button
              className="button button-green wide"
              disabled={!habit.paused && !isDue(habit, state.lastReconciled)}
              onClick={() =>
                dispatch({
                  type: habit.paused ? 'PAUSE' : 'WATER',
                  id: habit.id
                })
              }
            >
              <Icon name={habit.paused ? 'play' : 'water'} />
              {habit.paused
                ? t('Volver al jardín', 'Back to the garden')
                : isWatered(habit, state.lastReconciled)
                  ? t('Regada por hoy', 'Watered for today')
                  : isDue(habit, state.lastReconciled)
                    ? t('Regar', 'Water') +
                      ' · +' +
                      reward.growth +
                      '% / +' +
                      reward.xp +
                      ' XP'
                    : t('Hoy toca descansar', 'Today is a rest day')}
            </button>
            {habit.health >= 100 && !habit.paused && (
              <button
                className="button button-gold wide harvest-action"
                onClick={() => dispatch({ type: 'HARVEST', id: habit.id })}
              >
                <Icon name="seed" />
                {t('Cosechar este logro', 'Harvest this achievement')}
              </button>
            )}
            <div className="care-secondary">
              <button
                className="button button-plain"
                onClick={() => dispatch({ type: 'PAUSE', id: habit.id })}
              >
                <Icon name={habit.paused ? 'play' : 'pause'} size={16} />
                {habit.paused
                  ? t('Retomar', 'Resume')
                  : t('Pausar en semillero', 'Pause in seedbed')}
              </button>
              <button
                className="text-button"
                onClick={() => editHabit(habit.id)}
              >
                <Icon name="edit" size={15} />
                {t('Editar y programar', 'Edit and schedule')}
              </button>
            </div>
          </>
        )}
        {tab === 'steps' && (
          <>
            <p className="panel-description">
              {t(
                'Divide tu hábito en pasos alcanzables. Cada paso recibe su recompensa una sola vez.',
                'Break your habit into achievable steps. Each step is rewarded only once.'
              )}
            </p>
            <div className="subtask-list">
              {habit.subtasks.length === 0 && (
                <p className="microcopy">
                  {t(
                    'Todavía no hay subtareas. Añade tu primer pequeño paso.',
                    'No subtasks yet. Add your first small step.'
                  )}
                </p>
              )}
              {habit.subtasks.map((sub) => (
                <div
                  className={'subtask ' + (sub.done ? 'done' : '')}
                  key={sub.id}
                >
                  <label>
                    <input
                      type="checkbox"
                      checked={sub.done}
                      disabled={habit.paused}
                      onChange={() =>
                        dispatch({
                          type: 'SUB_TOGGLE',
                          id: habit.id,
                          subId: sub.id
                        })
                      }
                    />
                    <span>{sub.text}</span>
                  </label>
                  <button
                    className="icon-button small"
                    onClick={() =>
                      dispatch({
                        type: 'SUB_REMOVE',
                        id: habit.id,
                        subId: sub.id
                      })
                    }
                    aria-label={t('Quitar ', 'Remove ') + sub.text}
                  >
                    <Icon name="close" size={14} />
                  </button>
                </div>
              ))}
            </div>
            <form
              className="inline-input"
              onSubmit={(event) => {
                event.preventDefault()
                dispatch({ type: 'SUB_ADD', id: habit.id, text: subtask })
                setSubtask('')
              }}
            >
              <input
                aria-label={t('Nueva subtarea', 'New subtask')}
                maxLength={160}
                value={subtask}
                onChange={(e) => setSubtask(e.target.value)}
                placeholder={t(
                  'Tu siguiente pequeño paso…',
                  'Your next small step…'
                )}
                disabled={
                  habit.paused || habit.subtasks.length >= maxSubtasks(state)
                }
              />
              <button
                className="icon-button"
                disabled={
                  habit.paused ||
                  !subtask.trim() ||
                  habit.subtasks.length >= maxSubtasks(state)
                }
                aria-label={t('Añadir subtarea', 'Add subtask')}
              >
                <Icon name="plus" />
              </button>
            </form>
            <p className="microcopy">
              {habit.subtasks.length}/{maxSubtasks(state)} · +5%{' '}
              {t('crecimiento', 'growth')} / +5 XP
            </p>
          </>
        )}
        {tab === 'focus' && <FocusTimer habitId={habit.id} />}
      </div>
      <div className="detail-footer">
        <span className="microcopy">
          {t(
            'Cuidar también es saber soltar.',
            'Care also means knowing when to let go.'
          )}
        </span>
        <button
          className="text-button danger-text"
          onClick={() => confirmArchive(habit.id)}
        >
          <Icon name="archive" size={15} />
          {t('Archivar hábito', 'Archive habit')}
        </button>
      </div>
    </Modal>
  )
}
