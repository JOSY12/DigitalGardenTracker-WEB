import { useGarden } from '../lib/context'
import { isDue, isWatered } from '../lib/garden'
import Icon from './Icon'
import PlantArt from './PlantArt'
import { Progress, Tag } from './UI'
export default function HabitCard({ habit }) {
  const { state, t, L, dispatch, openHabit } = useGarden()
  const today = state.lastReconciled
  const done = isWatered(habit, today)
  const due = isDue(habit, today)
  const ready = habit.health >= 100 && !habit.paused
  const category = L.cats.find((c) => c.id === habit.category)?.l
  return (
    <article
      className={'habit-card ' + (habit.paused ? 'is-paused' : '')}
      data-category={habit.category}
    >
      <div className="habit-card-top">
        <Tag>{category}</Tag>
        <button
          className="icon-button small"
          onClick={() => openHabit(habit.id)}
          aria-label={t('Gestionar ', 'Manage ') + habit.title}
        >
          <Icon name="diagonal" size={17} />
        </button>
      </div>
      <div className="habit-card-main">
        <div className="habit-card-copy">
          <button className="habit-title" onClick={() => openHabit(habit.id)}>
            <h3>{habit.title}</h3>
          </button>
          <span className="habit-frequency">
            <Icon name="calendar" size={13} />
            {habit.scheduleDays.length
              ? t('Horario personalizado', 'Custom schedule')
              : L.freqs.find((f) => f.id === habit.frequency)?.l}
          </span>
          <p
            className={
              'habit-condition ' + (habit.health < 35 ? 'needs-care' : '')
            }
          >
            {habit.paused
              ? t('En el semillero', 'In the seedbed')
              : ready
                ? t('Lista para cosechar', 'Ready to harvest')
                : done
                  ? t('Tu planta ya recibió cariño', 'Your plant is cared for')
                  : habit.health < 35
                    ? t(
                        'Necesita un poco de atención',
                        'Needs a little attention'
                      )
                    : t('Creciendo a tu ritmo', 'Growing at your pace')}
          </p>
        </div>
        <PlantArt category={habit.category} health={habit.health} />
      </div>
      <div className="habit-health">
        <span>{t('Crecimiento', 'Growth')}</span>
        <strong>{Math.round(habit.health)}%</strong>
      </div>
      <Progress
        value={habit.health}
        label={t('Crecimiento de ', 'Growth of ') + habit.title}
      />
      <div className="habit-card-bottom">
        <span className="streak-label">
          <Icon name="flame" size={15} /> {habit.streak}{' '}
          {t('de racha', 'streak')}
        </span>
        <button
          className={
            'button compact ' +
            (done ? 'button-done' : ready ? 'button-gold' : 'button-green')
          }
          disabled={!habit.paused && !ready && !due}
          onClick={() =>
            dispatch({
              type: habit.paused ? 'PAUSE' : ready ? 'HARVEST' : 'WATER',
              id: habit.id
            })
          }
        >
          <Icon
            name={
              habit.paused ? 'play' : ready ? 'seed' : done ? 'check' : 'water'
            }
            size={15}
          />
          {habit.paused
            ? t('Retomar', 'Resume')
            : ready
              ? t('Cosechar', 'Harvest')
              : done
                ? t('Regada', 'Watered')
                : due
                  ? t('Regar', 'Water')
                  : habit.frequency === 'weekly'
                    ? t('Semana al día', 'Week complete')
                    : t('Descanso', 'Rest day')}
        </button>
      </div>
    </article>
  )
}
