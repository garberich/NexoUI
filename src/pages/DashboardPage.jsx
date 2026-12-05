import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { listCustomers } from '../api/customers'
import { getHealth } from '../api/health'
import { listRoles } from '../api/roles'
import { Alert } from '../components/Alert'
import { CredentialsNotice } from '../components/CredentialsNotice'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/PageHeader'
import { useConnection } from '../connection/ConnectionContext'

const quickLinks = [
  {
    to: '/clientes',
    icon: 'customers',
    title: 'Clientes',
    text: 'Listar, crear, editar y desactivar clientes.',
  },
  {
    to: '/usuarios',
    icon: 'users',
    title: 'Usuarios',
    text: 'Crear usuarios y gestionar su estado, rol y contraseña.',
  },
  {
    to: '/roles',
    icon: 'roles',
    title: 'Roles y permisos',
    text: 'Administrar roles y el catálogo de permisos.',
  },
  {
    to: '/items',
    icon: 'items',
    title: 'Items (demo)',
    text: 'Probar los endpoints de ejemplo de la API.',
  },
]

const endpointGroups = [
  {
    title: 'Salud',
    endpoints: [{ method: 'GET', path: '/health/', text: 'Estado del servicio' }],
  },
  {
    title: 'Clientes',
    endpoints: [
      { method: 'GET', path: '/customer/', text: 'Listar clientes' },
      { method: 'POST', path: '/customer/', text: 'Crear cliente' },
      { method: 'GET', path: '/customer/{id}', text: 'Consultar cliente' },
      { method: 'PUT', path: '/customer/{id}', text: 'Actualizar cliente' },
      { method: 'DELETE', path: '/customer/{id}', text: 'Desactivar cliente' },
    ],
  },
  {
    title: 'Usuarios',
    endpoints: [
      { method: 'POST', path: '/user/', text: 'Crear usuario' },
      { method: 'GET', path: '/user/{id}', text: 'Consultar usuario' },
      { method: 'PUT', path: '/user/{id}', text: 'Actualizar datos' },
      { method: 'PATCH', path: '/user/{id}/status', text: 'Cambiar estado' },
      { method: 'PATCH', path: '/user/{id}/role', text: 'Cambiar rol' },
      { method: 'PATCH', path: '/user/{id}/password', text: 'Cambiar contraseña' },
    ],
  },
  {
    title: 'Roles',
    endpoints: [
      { method: 'GET', path: '/role/', text: 'Listar roles' },
      { method: 'POST', path: '/role/', text: 'Crear rol' },
      { method: 'GET', path: '/role/{id}', text: 'Consultar rol' },
      { method: 'PUT', path: '/role/{id}', text: 'Actualizar rol' },
      { method: 'DELETE', path: '/role/{id}', text: 'Eliminar rol' },
    ],
  },
  {
    title: 'Items (demo)',
    endpoints: [
      { method: 'POST', path: '/item/', text: 'Crear item de ejemplo' },
      { method: 'GET', path: '/item/id/{id}', text: 'Consultar item de ejemplo' },
    ],
  },
]

function StatCard({ icon, label, value, meta, tone = '' }) {
  return (
    <article className={`stat-card ${tone}`}>
      <span className="stat-icon">
        <Icon name={icon} size={22} />
      </span>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
        {meta && <p className="stat-meta">{meta}</p>}
      </div>
    </article>
  )
}

export function DashboardPage() {
  const { connection, isConfigured } = useConnection()
  const [health, setHealth] = useState({ state: 'loading', detail: '' })
  const [customers, setCustomers] = useState({ state: 'idle', count: null })
  const [roles, setRoles] = useState({ state: 'idle', count: null })
  const [statsError, setStatsError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true

    async function load() {
      setStatsError('')
      setHealth({ state: 'loading', detail: '' })

      try {
        const data = await getHealth()
        if (active) {
          setHealth({ state: 'ok', detail: data?.detail || 'ok' })
        }
      } catch (error) {
        if (active) setHealth({ state: 'error', detail: error.message })
      }

      if (!isConfigured) {
        if (active) {
          setCustomers({ state: 'skipped', count: null })
          setRoles({ state: 'skipped', count: null })
        }
        return
      }

      setCustomers({ state: 'loading', count: null })
      setRoles({ state: 'loading', count: null })

      const [customerResult, roleResult] = await Promise.allSettled([
        listCustomers(),
        listRoles(),
      ])

      if (!active) return

      let nextStatsError = ''

      if (customerResult.status === 'fulfilled') {
        setCustomers({ state: 'ok', count: customerResult.value.length })
      } else {
        setCustomers({ state: 'error', count: null })
        nextStatsError = customerResult.reason.message
      }

      if (roleResult.status === 'fulfilled') {
        setRoles({ state: 'ok', count: roleResult.value.length })
      } else {
        setRoles({ state: 'error', count: null })
        if (!nextStatsError) nextStatsError = roleResult.reason.message
      }

      setStatsError(nextStatsError)
    }

    load()
    return () => {
      active = false
    }
  }, [connection, isConfigured, reloadKey])

  const customerValue =
    customers.state === 'loading'
      ? '…'
      : customers.state === 'ok'
        ? customers.count
        : '—'
  const roleValue =
    roles.state === 'loading' ? '…' : roles.state === 'ok' ? roles.count : '—'

  return (
    <div className="page">
      <PageHeader
        eyebrow="Resumen"
        title="Panel general"
        description="Estado de NexusAPI y acceso rápido a las operaciones disponibles."
        actions={
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            <Icon name="refresh" size={17} />
            Recargar
          </button>
        }
      />

      <CredentialsNotice />

      <section className="stats-grid" aria-label="Indicadores">
        <StatCard
          icon="dashboard"
          label="Estado de la API"
          value={
            health.state === 'ok'
              ? 'En línea'
              : health.state === 'loading'
                ? 'Verificando…'
                : 'Sin conexión'
          }
          meta={health.state === 'error' ? health.detail : 'GET /health/'}
          tone={health.state === 'ok' ? 'stat-ok' : health.state === 'error' ? 'stat-error' : ''}
        />
        <StatCard
          icon="customers"
          label="Clientes"
          value={customerValue}
          meta={
            customers.state === 'skipped'
              ? 'Configura credenciales'
              : 'Registros en la API'
          }
        />
        <StatCard
          icon="roles"
          label="Roles"
          value={roleValue}
          meta={
            roles.state === 'skipped'
              ? 'Configura credenciales'
              : 'Roles configurados'
          }
        />
        <StatCard
          icon="key"
          label="Acceso API"
          value={isConfigured ? connection.username : 'Sin configurar'}
          meta={isConfigured ? 'HTTP Basic' : 'Solo endpoints públicos'}
        />
      </section>

      {statsError && (
        <Alert variant="error" title="No se pudieron cargar algunos indicadores">
          <p>{statsError}</p>
        </Alert>
      )}

      <section>
        <div className="section-heading">
          <div>
            <h2>Accesos rápidos</h2>
            <p>Las operaciones del API agrupadas por recurso.</p>
          </div>
        </div>
        <div className="quick-grid">
          {quickLinks.map((link) => (
            <Link key={link.to} to={link.to} className="quick-card">
              <span className="quick-icon">
                <Icon name={link.icon} size={22} />
              </span>
              <div>
                <h3>{link.title}</h3>
                <p>{link.text}</p>
              </div>
              <Icon name="arrowRight" size={18} className="quick-arrow" />
            </Link>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Endpoints disponibles</h2>
            <p className="panel-subtitle">
              Operaciones expuestas actualmente por NexusAPI.
            </p>
          </div>
          <a
            className="btn btn-ghost btn-sm"
            href="http://127.0.0.1:8000/docs"
            target="_blank"
            rel="noreferrer"
          >
            <Icon name="external" size={16} />
            Ver Swagger
          </a>
        </div>

        <div className="endpoint-groups">
          {endpointGroups.map((group) => (
            <div key={group.title} className="endpoint-group">
              <h3>{group.title}</h3>
              <div className="endpoint-list">
                {group.endpoints.map((endpoint) => (
                  <div
                    key={`${endpoint.method}-${endpoint.path}`}
                    className="endpoint-row"
                  >
                    <span className={`method method-${endpoint.method.toLowerCase()}`}>
                      {endpoint.method}
                    </span>
                    <code className="endpoint-path">{endpoint.path}</code>
                    <span className="endpoint-text">{endpoint.text}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
