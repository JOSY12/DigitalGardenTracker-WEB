import { useState } from 'react'
import { useGarden } from '../lib/context'
import { maxSubtasks, uid } from '../lib/garden'
import { POMO_OPTS } from '../data/original'
import Icon from './Icon'
import PlantArt from './PlantArt'
import { Modal } from './UI'
export default function HabitForm({ habit, onClose }) {
  const { state, dispatch, t, L } = useGarden()
  const [values, setValues] = useState(() => ({
    title: habit?.title || '',
    description: habit?.description || '',
    category: habit?.category || 'learning',
    frequency: habit?.frequency || 'daily',
    scheduleDays: habit?.scheduleDays || [],
    pomoDuration: habit?.pomoDuration || 25,
    subtasks: []
  }))
  const [subtask, setSubtask] = useState('')
  const change = (name, value) =>
    setValues((old) => ({ ...old, [name]: value }))
  const addSub = () => {
    if (!subtask.trim() || values.subtasks.length >= maxSubtasks(state)) return
    change('subtasks', [
      ...values.subtasks,
      { id: uid(), text: subtask.trim(), done: false }
    ])
    setSubtask('')
  }
  const submit = (event) => {
    event.preventDefault()
    if (!values.title.trim()) return
    dispatch({ type: habit ? 'EDIT' : 'ADD', id: habit?.id, value: values })
    onClose()
  }
  return (
    <Modal
      title={
        habit
          ? t('Cuida los detalles.', 'Care for the details.')
          : t('Todo empieza con una semilla.', 'It starts with a seed.')
      }
      eyebrow={
        habit
          ? t('EDITAR HÁBITO', 'EDIT HABIT')
          : t('UN NUEVO COMIENZO', 'A NEW BEGINNING')
      }
      onClose={onClose}
      className="habit-form-modal"
    >
      <form onSubmit={submit} className="habit-form">
        <div className="form-intro">
          <PlantArt category={values.category} health={habit?.health || 20} />
          <p>
            {t(
              'Elige algo pequeño que quieras cultivar. La constancia hará el resto.',
              'Choose something small you want to grow. Consistency will do the rest.'
            )}
          </p>
        </div>
        <label className="field">
          <span>
            {t(
              '¿Qué hábito quieres cultivar?',
              'What habit do you want to grow?'
            )}{' '}
            <span className="required">*</span>
          </span>
          <input
            required
            autoComplete="off"
            maxLength={100}
            value={values.title}
            placeholder={L.namePlaceholder}
            onChange={(e) => change('title', e.target.value)}
          />
        </label>
        <label className="field">
          <span>
            {t(
              'Una intención, en tus palabras',
              'Your intention, in your words'
            )}{' '}
            <small>{t('(opcional)', '(optional)')}</small>
          </span>
          <textarea
            rows={2}
            maxLength={500}
            placeholder={t(
              '¿Por qué es importante para ti?',
              'Why does this matter to you?'
            )}
            value={values.description}
            onChange={(e) => change('description', e.target.value)}
          />
        </label>
        <fieldset className="field">
          <legend>{L.labelCat}</legend>
          <div className="category-picker">
            {L.cats.map((category) => (
              <label
                key={category.id}
                className={values.category === category.id ? 'selected' : ''}
              >
                <input
                  type="radio"
                  name="category"
                  value={category.id}
                  checked={values.category === category.id}
                  onChange={() => change('category', category.id)}
                />
                <span>{category.e}</span>
                {category.l}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field-row">
          <label className="field">
            <span>{L.labelFreq}</span>
            <select
              value={values.frequency}
              onChange={(e) => change('frequency', e.target.value)}
            >
              {L.freqs.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.l}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{t('Sesión de enfoque', 'Focus session')}</span>
            <select
              value={values.pomoDuration}
              onChange={(e) => change('pomoDuration', Number(e.target.value))}
            >
              {POMO_OPTS.map((option) => (
                <option value={option.min} key={option.min}>
                  {option.min} min · +{option.bonus}%
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset className="field">
          <legend>
            {L.labelDays} <small>{L.labelOptional}</small>
          </legend>
          <div className="day-picker">
            {L.days.map((day, index) => (
              <label
                key={day}
                className={
                  values.scheduleDays.includes(index) ? 'selected' : ''
                }
              >
                <input
                  type="checkbox"
                  checked={values.scheduleDays.includes(index)}
                  onChange={() =>
                    change(
                      'scheduleDays',
                      values.scheduleDays.includes(index)
                        ? values.scheduleDays.filter((i) => i !== index)
                        : [...values.scheduleDays, index]
                    )
                  }
                />
                {day}
              </label>
            ))}
          </div>
          <small>
            {t(
              'Si eliges días, tendrán prioridad sobre la frecuencia. En los demás días tu planta descansa.',
              'Selected days override the frequency. On other days your plant rests.'
            )}
          </small>
        </fieldset>
        {!habit && (
          <div className="field">
            <span>
              {t('Pequeños pasos', 'Small steps')}{' '}
              <small>
                ({values.subtasks.length}/{maxSubtasks(state)})
              </small>
            </span>
            {values.subtasks.map((sub) => (
              <div className="new-subtask" key={sub.id}>
                <Icon name="check" size={14} />
                <span>{sub.text}</span>
                <button
                  type="button"
                  className="icon-button small"
                  aria-label={t('Quitar ', 'Remove ') + sub.text}
                  onClick={() =>
                    change(
                      'subtasks',
                      values.subtasks.filter((s) => s.id !== sub.id)
                    )
                  }
                >
                  <Icon name="close" size={15} />
                </button>
              </div>
            ))}
            <div className="inline-input">
              <input
                value={subtask}
                maxLength={160}
                placeholder={L.subtaskPlaceholder}
                onChange={(e) => setSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addSub()
                  }
                }}
              />
              <button
                className="icon-button"
                type="button"
                disabled={
                  !subtask.trim() ||
                  values.subtasks.length >= maxSubtasks(state)
                }
                aria-label={t('Añadir subtarea', 'Add subtask')}
                onClick={addSub}
              >
                <Icon name="plus" />
              </button>
            </div>
          </div>
        )}
        <div className="modal-actions">
          <button
            type="button"
            className="button button-plain"
            onClick={onClose}
          >
            {t('Cancelar', 'Cancel')}
          </button>
          <button type="submit" className="button button-green">
            <Icon name={habit ? 'check' : 'seed'} size={18} />
            {habit
              ? t('Guardar cambios', 'Save changes')
              : t('Plantar mi hábito', 'Plant my habit')}
          </button>
        </div>
      </form>
    </Modal>
  )
}
