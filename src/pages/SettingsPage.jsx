import { useState } from 'react'

import { DEFAULT_CONNECTION } from '../api/client'
import { listCustomers } from '../api/customers'
import { getHealth } from '../api/health'
import { Alert } from '../components/Alert'
import { Badge } from '../components/Badge'
import { Input } from '../components/Field'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/PageHeader'
import { useConnection } from '../connection/ConnectionContext'

export function SettingsPage() {
  const { connection, isConfigured, save, reset } = useConnection()
  const [draft, setDraft] = useState({ ...connection })
  const [feedback, setFeedback] = useState({
    loading: false,
    error: '',
    success: '',
  })

  function normalizedDraft() {
    return {
      baseUrl: draft.baseUrl.trim() || DEFAULT_CONNECTION.baseUrl,
      username: draft.username.trim(),
      password: draft.password,
    }
  }

  function persistDraft() {
    const next = normalizedDraft()
    save(next)
    setDraft(next)
    return next
  }

  function handleSave(event) {
    event.preventDefault()
    persistDraft()
    setFeedback({
      loading: false,
      error: '',
      success: 'Configuración guardada en este navegador.',
    })
  }

  async function handleTest(event) {
    event.preventDefault()
    const saved = persistDraft()
    setFeedback({ loading: true, error: '', success: '' })

    try {
      await getHealth()
      let message = 'API en línea. No hay credenciales configuradas.'

      if (saved.username && saved.password) {
        await listCustomers()
        message = 'API en línea y credenciales válidas con acceso a clientes.'
      }

      setFeedback({ loading: false, error: '', success: message })
    } catch (error) {
      setFeedback({ loading: false, error: error.message, success: '' })
    }
  }

  function handleReset() {
    const confirmed = window.confirm(
      '¿Borrar la URL y las credenciales guardadas en este navegador?',
    )
    if (!confirmed) return

    reset()
    setDraft({ ...DEFAULT_CONNECTION })
    setFeedback({
      loading: false,
      error: '',
      success: 'Configuración de acceso eliminada.',
    })
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configuración"
        title="Acceso a NexusAPI"
        description="Define la URL base y las credenciales HTTP Basic que usará la consola."
      />

      <Alert variant="info" title="Sin inicio de sesión por ahora">
        <p>
          NexusAPI protege sus endpoints con HTTP Basic. Mientras se implementa
          el inicio de sesión, esta pantalla guarda usuario y contraseña en el{' '}
          <code>localStorage</code> del navegador y los envía en cada petición.
        </p>
      </Alert>

      <div className="settings-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Conexión</h2>
              <p className="panel-subtitle">
                {isConfigured ? (
                  <Badge tone="success">Credenciales configuradas</Badge>
                ) : (
                  <Badge tone="warning">Sin credenciales</Badge>
                )}
              </p>
            </div>
          </div>

          <form className="stack" onSubmit={handleSave}>
            <Input
              label="URL base del API"
              value={draft.baseUrl}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  baseUrl: event.target.value,
                }))
              }
              placeholder="/api"
              required
              hint="Usa /api para aprovechar el proxy de Vite hacia http://127.0.0.1:8000."
            />
            <Input
              label="Usuario HTTP Basic"
              value={draft.username}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  username: event.target.value,
                }))
              }
              placeholder="usuario"
              autoComplete="username"
            />
            <Input
              label="Contraseña HTTP Basic"
              type="password"
              value={draft.password}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              placeholder="••••••••"
              autoComplete="current-password"
            />

            {feedback.error && (
              <Alert variant="error" title="No se pudo validar la conexión">
                <p>{feedback.error}</p>
              </Alert>
            )}
            {feedback.success && (
              <Alert variant="success" title="Conexión">
                <p>{feedback.success}</p>
              </Alert>
            )}

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={handleReset}
              >
                Limpiar
              </button>
              <button
                type="submit"
                className="btn btn-secondary"
                disabled={feedback.loading}
              >
                Guardar cambios
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleTest}
                disabled={feedback.loading}
              >
                <Icon name="refresh" size={17} />
                {feedback.loading ? 'Probando…' : 'Probar conexión'}
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Notas de integración</h2>
              <p className="panel-subtitle">
                Detalles útiles para ejecutar la consola.
              </p>
            </div>
          </div>

          <div className="notes-list">
            <div className="note-item">
              <Icon name="key" size={18} />
              <div>
                <strong>Credenciales</strong>
                <p>
                  Las guarda el navegador en <code>localStorage</code>. No se
                  envían a ningún servicio distinto de NexusAPI. Al cerrar
                  sesión en el futuro, esta pantalla será reemplazada.
                </p>
              </div>
            </div>

            <div className="note-item">
              <Icon name="external" size={18} />
              <div>
                <strong>Proxy de desarrollo</strong>
                <p>
                  Vite redirige <code>/api</code> a{' '}
                  <code>http://127.0.0.1:8000</code>. Si usas una URL absoluta o
                  un build estático, NexusAPI debe permitir CORS o servirse tras
                  el mismo origen.
                </p>
              </div>
            </div>

            <div className="note-item">
              <Icon name="roles" size={18} />
              <div>
                <strong>Permisos</strong>
                <p>
                  Las operaciones dependen del rol del usuario autenticado. Un
                  usuario VIEWER, por ejemplo, solo puede leer clientes y
                  órdenes.
                </p>
              </div>
            </div>

            <div className="note-item">
              <Icon name="users" size={18} />
              <div>
                <strong>Primer usuario</strong>
                <p>
                  Si la base de datos no tiene usuarios, crea el primero desde
                  Usuarios sin credenciales: recibirá el rol ADMIN. Después vuelve
                  aquí para configurar su acceso.
                </p>
              </div>
            </div>
          </div>

          <div className="docs-note">
            <a
              className="btn btn-secondary"
              href="http://127.0.0.1:8000/docs"
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="external" size={17} />
              Abrir Swagger de NexusAPI
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
