import { useRef, useState } from 'react'
import { useGarden } from '../lib/context'
import { normalizeState } from '../lib/garden'
import { gardenStore } from '../lib/store'
import Icon from './Icon'
import { Tag } from './UI'
export default function Settings() {
  const {
    state,
    t,
    dispatch,
    exportBackup,
    confirmImport,
    confirmReset,
    openHelp
  } = useGarden()
  const fileInput = useRef(null)
  const [fileError, setFileError] = useState('')
  const importFile = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    setFileError('')
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('size')
      const parsed = JSON.parse(await file.text())
      normalizeState(parsed)
      confirmImport(parsed)
    } catch {
      setFileError(
        t(
          'No pudimos leer este respaldo. Usa un archivo JSON válido de Digital Garden, de hasta 2 MB.',
          'We could not read this backup. Use a valid Digital Garden JSON file up to 2 MB.'
        )
      )
    } finally {
      event.target.value = ''
    }
  }
  return (
    <>
      <div className="section-title">
        <div>
          <span className="eyebrow">
            {t('UN ESPACIO A TU MEDIDA', 'A SPACE THAT FEELS LIKE YOU')}
          </span>
          <h2>{t('Cuida también tu espacio.', 'Care for your space, too.')}</h2>
        </div>
      </div>
      <div className="settings-layout">
        <section className="panel settings-panel">
          <h3>
            <Icon name="sun" />
            {t('Así se siente tu jardín', 'How your garden feels')}
          </h3>
          <div className="setting-row">
            <div>
              <strong>{t('Apariencia', 'Appearance')}</strong>
              <p>
                {t(
                  'Papel claro o bosque nocturno. Tú eliges.',
                  'Light paper or a night forest. Your choice.'
                )}
              </p>
            </div>
            <div className="segmented">
              <button
                className={state.theme === 'light' ? 'selected' : ''}
                aria-pressed={state.theme === 'light'}
                onClick={() =>
                  dispatch({ type: 'PREFERENCES', value: { theme: 'light' } })
                }
              >
                <Icon name="sun" size={16} />
                {t('Día', 'Day')}
              </button>
              <button
                className={state.theme === 'dark' ? 'selected' : ''}
                aria-pressed={state.theme === 'dark'}
                onClick={() =>
                  dispatch({ type: 'PREFERENCES', value: { theme: 'dark' } })
                }
              >
                <Icon name="moon" size={16} />
                {t('Noche', 'Night')}
              </button>
            </div>
          </div>
          <div className="setting-row">
            <div>
              <strong>{t('Idioma', 'Language')}</strong>
              <p>
                {t(
                  'Tus hábitos hablan tu idioma.',
                  'Your habits speak your language.'
                )}
              </p>
            </div>
            <select
              aria-label={t('Idioma', 'Language')}
              value={state.lang}
              onChange={(e) =>
                dispatch({
                  type: 'PREFERENCES',
                  value: { lang: e.target.value }
                })
              }
            >
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </div>
          <div className="setting-row">
            <div>
              <strong>{t('El tiempo de tu jardín', 'Your garden time')}</strong>
              <p>
                {t(
                  'El cambio de día sigue la zona horaria de este dispositivo.',
                  'Day changes follow this device’s time zone.'
                )}
              </p>
            </div>
            <Tag>{Intl.DateTimeFormat().resolvedOptions().timeZone}</Tag>
          </div>
        </section>
        <section className="panel settings-panel">
          <h3>
            <Icon name="file" />
            {t('Tus datos, en tus manos', 'Your data, in your hands')}
          </h3>
          <p className="panel-description">
            {t(
              'Digital Garden guarda tus hábitos en este navegador. No hay cuenta ni sincronización en la nube. Exporta un respaldo antes de cambiar de dispositivo o borrar los datos del navegador.',
              'Digital Garden saves habits in this browser. There is no account or cloud sync. Export a backup before changing devices or clearing browser data.'
            )}
          </p>
          <div className="backup-summary">
            <span>
              <strong>{state.habits.length}</strong>
              {t('hábitos', 'habits')}
            </span>
            <span>
              <strong>{state.history.length}</strong>
              {t('historias', 'stories')}
            </span>
            <span>
              <strong>{state.totalXP}</strong>XP
            </span>
          </div>
          <div className="backup-buttons">
            <button className="button button-green" onClick={exportBackup}>
              <Icon name="download" size={17} />
              {t('Exportar respaldo', 'Export backup')}
            </button>
            <button
              className="button button-plain"
              onClick={() => fileInput.current.click()}
            >
              <Icon name="upload" size={17} />
              {t('Importar respaldo', 'Import backup')}
            </button>
            <input
              className="visually-hidden"
              type="file"
              accept=".json,application/json"
              ref={fileInput}
              onChange={importFile}
            />
          </div>
          {fileError && (
            <p className="error-message" role="alert">
              {fileError}
            </p>
          )}
          {state.storageError && (
            <button
              className="text-button"
              onClick={() =>
                gardenStore.dispatch({
                  type: 'PREFERENCES',
                  value: { lang: state.lang }
                })
              }
            >
              {t('Reintentar guardado', 'Retry saving')}
              <Icon name="reset" size={14} />
            </button>
          )}
        </section>
        <section className="panel settings-panel">
          <h3>
            <Icon name="help" />
            {t('Aprende a cultivar', 'Learn to grow')}
          </h3>
          <p className="panel-description">
            {t(
              'Conoce el riego, las rachas, los pequeños pasos y las sesiones de enfoque.',
              'Learn about watering, streaks, small steps, and focus sessions.'
            )}
          </p>
          <button className="button button-plain" onClick={openHelp}>
            {t('Abrir guía del jardín', 'Open garden guide')}
            <Icon name="arrow" size={17} />
          </button>
        </section>
        <section className="panel settings-panel reset-panel">
          <h3>
            {state.demo
              ? t('Una nueva semilla', 'A fresh seed')
              : t('Empezar de nuevo', 'Start again')}
          </h3>
          <p className="panel-description">
            {t(
              'Vacía los hábitos, el historial y la experiencia para comenzar un jardín desde cero. Primero puedes exportar tus datos.',
              'Clear habits, history, and experience to start a garden from scratch. You can export your data first.'
            )}
          </p>
          <button className="button button-danger" onClick={confirmReset}>
            <Icon name="reset" size={17} />
            {t('Empezar un jardín vacío', 'Start an empty garden')}
          </button>
        </section>
      </div>
    </>
  )
}
