import { useState } from 'react'
import { useGarden } from '../lib/context'
import Icon from './Icon'
import PlantArt from './PlantArt'
import { Modal } from './UI'
export default function Help({ onClose }) {
  const { t } = useGarden()
  const [step, setStep] = useState(0)
  const steps = [
    {
      icon: 'seed',
      title: t('Tu constancia está viva.', 'Your consistency is alive.'),
      text: t(
        'Cada hábito se convierte en una planta. Empieza pequeño, cuídalo a tu ritmo y descubre lo que puedes cultivar.',
        'Every habit becomes a plant. Start small, care for it at your pace, and discover what you can grow.'
      )
    },
    {
      icon: 'water',
      title: t('Riega con un pequeño paso.', 'Water with a small step.'),
      text: t(
        'Registra el hábito una vez por día programado. Ganas crecimiento y XP. En días de descanso no se pierde salud. Una frecuencia semanal requiere un riego por semana.',
        'Check in once per scheduled day to earn growth and XP. Rest days do not reduce health. Weekly habits need one watering per week.'
      )
    },
    {
      icon: 'habits',
      title: t('Lo grande empieza pequeño.', 'Big things start small.'),
      text: t(
        'Divide tu hábito en subtareas. Cada una recibe +5% de crecimiento y +5 XP una sola vez, aunque la marques y desmarques.',
        'Break habits into subtasks. Each earns +5% growth and +5 XP once, even if you check and uncheck it.'
      )
    },
    {
      icon: 'timer',
      title: t('El enfoque es tu fertilizante.', 'Focus is your fertilizer.'),
      text: t(
        'Completa una sesión y aplica su recompensa. Además del crecimiento y la experiencia, el riego de ese día se duplica. El reloj sigue funcionando al cambiar de pantalla.',
        'Finish a session and apply its reward. Besides growth and XP, that day’s watering doubles. The timer keeps running when you switch screens.'
      )
    },
    {
      icon: 'archive',
      title: t('Cada etapa tiene su lugar.', 'Every stage has its place.'),
      text: t(
        'Al llegar al 100%, cosecha tu logro. Si necesitas descansar, usa el semillero. Si decides cerrar una etapa, archívala: su historia seguirá en el invernadero.',
        'At 100%, harvest your achievement. When you need a rest, use the seedbed. To close a chapter, archive it: its story stays in the greenhouse.'
      )
    },
    {
      icon: 'download',
      title: t('Tu jardín, siempre contigo.', 'Keep your garden with you.'),
      text: t(
        'Los datos se guardan en este navegador. En Ajustes puedes exportar e importar respaldos. Son tuyos: no necesitas una cuenta.',
        'Data is saved in this browser. Export and import backups in Settings. It is yours: no account is needed.'
      )
    }
  ]
  return (
    <Modal
      title={t('Así florece tu jardín.', 'How your garden blooms.')}
      eyebrow={t('GUÍA DE CULTIVO', 'GROWING GUIDE')}
      onClose={onClose}
      className="help-modal"
    >
      <div className="help-content">
        <PlantArt
          category={step % 2 ? 'mindfulness' : 'learning'}
          health={30 + step * 14}
        />
        <span className="help-step-count">
          {String(step + 1).padStart(2, '0')} /{' '}
          {String(steps.length).padStart(2, '0')}
        </span>
        <h3>
          <Icon name={steps[step].icon} size={23} />
          {steps[step].title}
        </h3>
        <p>{steps[step].text}</p>
        <div className="help-dots">
          {steps.map((entry, i) => (
            <button
              key={entry.icon}
              onClick={() => setStep(i)}
              aria-label={t('Paso ', 'Step ') + (i + 1)}
              aria-current={i === step ? 'step' : undefined}
              className={i === step ? 'selected' : ''}
            />
          ))}
        </div>
        <div className="modal-actions">
          <button
            className="button button-plain"
            disabled={step === 0}
            onClick={() => setStep(step - 1)}
          >
            {t('Anterior', 'Back')}
          </button>
          <button
            className="button button-green"
            onClick={() =>
              step === steps.length - 1 ? onClose() : setStep(step + 1)
            }
          >
            {step === steps.length - 1
              ? t('A cultivar', 'Let’s grow')
              : t('Siguiente', 'Next')}
            <Icon name="arrow" size={16} />
          </button>
        </div>
      </div>
    </Modal>
  )
}
