import { Icon } from './Icons'

const iconByVariant = {
  success: 'check',
  error: 'alert',
  warning: 'alert',
  info: 'alert',
}

export function Alert({ variant = 'info', title, children, onDismiss }) {
  return (
    <div className={`alert alert-${variant}`} role="status">
      <span className="alert-icon">
        <Icon name={iconByVariant[variant] || 'alert'} size={18} />
      </span>
      <div className="alert-content">
        {title && <strong className="alert-title">{title}</strong>}
        {children}
      </div>
      {onDismiss && (
        <button
          type="button"
          className="alert-close"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
        >
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  )
}
