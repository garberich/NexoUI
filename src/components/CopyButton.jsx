import { useState } from 'react'

import { Icon } from './Icons'

export function CopyButton({ value, label = 'Copiar ID' }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // El portapapeles puede estar bloqueado por el navegador.
    }
  }

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={copy}
      title={copied ? 'Copiado' : label}
      aria-label={copied ? 'Copiado' : label}
    >
      <Icon name={copied ? 'check' : 'copy'} size={15} />
    </button>
  )
}
