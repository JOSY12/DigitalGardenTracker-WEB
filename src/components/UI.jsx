import { useEffect, useId, useRef } from 'react'
import Icon from './Icon'
export function Modal({ title, eyebrow, children, onClose, className = '' }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      className={'modal ' + className}
      aria-labelledby={id}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-heading">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2 id={id}>{title}</h2>
        </div>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Cerrar / Close"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  )
}
export function Progress({ value, label, className = '' }) {
  return (
    <div
      className={'progress ' + className}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <span style={{ width: Math.max(0, Math.min(100, value)) + '%' }} />
    </div>
  )
}
export function Empty({ icon = 'seed', title, description, children }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon name={icon} size={34} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  )
}
export function Tag({ children, tone = '' }) {
  return <span className={'tag ' + tone}>{children}</span>
}
