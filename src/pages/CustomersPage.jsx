import { useEffect, useState } from 'react'

import {
  createCustomer,
  deactivateCustomer,
  getCustomer,
  listCustomers,
  updateCustomer,
} from '../api/customers'
import { Alert } from '../components/Alert'
import { Badge } from '../components/Badge'
import { CopyButton } from '../components/CopyButton'
import { CredentialsNotice } from '../components/CredentialsNotice'
import { EmptyState } from '../components/EmptyState'
import { Input } from '../components/Field'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/PageHeader'
import { useConnection } from '../connection/ConnectionContext'
import { useAction } from '../hooks/useAction'

const emptyForm = { name: '', email: '' }

export function CustomersPage() {
  const { connection, isConfigured } = useConnection()
  const [customers, setCustomers] = useState([])
  const [listState, setListState] = useState('loading')
  const [listError, setListError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [filter, setFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [fetchingId, setFetchingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [notice, setNotice] = useState(null)
  const formAction = useAction()

  useEffect(() => {
    let active = true

    if (!isConfigured) {
      setCustomers([])
      setListState('idle')
      setListError('')
      return () => {
        active = false
      }
    }

    setListState('loading')
    setListError('')

    listCustomers()
      .then((data) => {
        if (!active) return
        setCustomers(data)
        setListState('ready')
      })
      .catch((error) => {
        if (!active) return
        setListError(error.message)
        setListState('error')
      })

    return () => {
      active = false
    }
  }, [connection, isConfigured, reloadKey])

  const normalizedFilter = filter.trim().toLowerCase()
  const visibleCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.email}`.toLowerCase().includes(normalizedFilter),
  )
  const activeCount = customers.filter((customer) => customer.is_active).length

  function openCreate() {
    formAction.clear()
    setEditingId(null)
    setForm(emptyForm)
    setFormOpen(true)
  }

  async function openEdit(customer) {
    formAction.clear()
    setFetchingId(customer.id)
    try {
      const fullCustomer = await getCustomer(customer.id)
      setEditingId(customer.id)
      setForm({ name: fullCustomer.name, email: fullCustomer.email })
      setFormOpen(true)
    } catch (error) {
      setNotice({
        variant: 'error',
        title: 'No se pudo cargar el cliente',
        text: error.message,
      })
    } finally {
      setFetchingId(null)
    }
  }

  function closeForm() {
    setFormOpen(false)
    setEditingId(null)
    setForm(emptyForm)
    formAction.clear()
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
    }

    const result = await formAction.run(() =>
      editingId ? updateCustomer(editingId, payload) : createCustomer(payload),
    )

    if (!result.ok) return

    setNotice({
      variant: 'success',
      text: editingId
        ? 'Cliente actualizado correctamente.'
        : 'Cliente creado correctamente.',
    })
    closeForm()
    setReloadKey((key) => key + 1)
  }

  async function handleDeactivate(customer) {
    const confirmed = window.confirm(
      `¿Desactivar a ${customer.name}? El registro no se elimina, solo queda inactivo.`,
    )
    if (!confirmed) return

    setDeletingId(customer.id)
    try {
      await deactivateCustomer(customer.id)
      setNotice({
        variant: 'success',
        text: `${customer.name} fue desactivado correctamente.`,
      })
      setReloadKey((key) => key + 1)
    } catch (error) {
      setNotice({
        variant: 'error',
        title: 'No se pudo desactivar el cliente',
        text: error.message,
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Clientes"
        title="Gestión de clientes"
        description="Lista, crea, actualiza y desactiva clientes de NexusAPI."
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReloadKey((key) => key + 1)}
              disabled={!isConfigured}
            >
              <Icon name="refresh" size={17} />
              Recargar
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreate}
              disabled={!isConfigured}
              title={
                isConfigured
                  ? undefined
                  : 'Configura las credenciales HTTP Basic para crear clientes'
              }
            >
              <Icon name="plus" size={17} />
              Nuevo cliente
            </button>
          </>
        }
      />

      <CredentialsNotice />

      {notice && (
        <Alert
          variant={notice.variant}
          title={notice.title}
          onDismiss={() => setNotice(null)}
        >
          {notice.text && <p>{notice.text}</p>}
        </Alert>
      )}

      {formOpen && (
        <section className="panel form-panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">
                {editingId ? 'Editar cliente' : 'Nuevo cliente'}
              </h2>
              <p className="panel-subtitle">
                {editingId
                  ? 'Se actualizarán el nombre y el email del cliente.'
                  : 'El cliente se creará activo por defecto.'}
              </p>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={closeForm}
              aria-label="Cerrar formulario"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <form className="form-grid" onSubmit={handleSubmit}>
            <Input
              label="Nombre"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({ ...current, name: event.target.value }))
              }
              placeholder="Nombre del cliente"
              required
              autoFocus
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({ ...current, email: event.target.value }))
              }
              placeholder="cliente@empresa.com"
              required
            />

            {formAction.error && (
              <div className="form-span">
                <Alert variant="error" title="No se pudo guardar">
                  <p>{formAction.error}</p>
                </Alert>
              </div>
            )}

            <div className="form-actions form-span">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={closeForm}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={formAction.loading}
              >
                {formAction.loading
                  ? 'Guardando…'
                  : editingId
                    ? 'Guardar cambios'
                    : 'Crear cliente'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="panel-header panel-header-wrap">
          <div>
            <h2 className="panel-title">Clientes registrados</h2>
            <p className="panel-subtitle">
              {listState === 'ready'
                ? `${customers.length} registros · ${activeCount} activos`
                : 'Datos obtenidos desde GET /customer/'}
            </p>
          </div>
          <div className="search-box">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filtrar por nombre o email"
              aria-label="Filtrar clientes"
            />
          </div>
        </div>

        {listState === 'loading' && (
          <p className="loading-line">Cargando clientes…</p>
        )}

        {listState === 'idle' && (
          <EmptyState
            icon="customers"
            title="Configura el acceso a la API"
            description="Los clientes requieren autenticación HTTP Basic. Añade tus credenciales en Configuración."
          />
        )}

        {listState === 'error' && (
          <Alert variant="error" title="No se pudo cargar la lista">
            <p>{listError}</p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Reintentar
            </button>
          </Alert>
        )}

        {listState === 'ready' && customers.length === 0 && (
          <EmptyState
            icon="customers"
            title="Todavía no hay clientes"
            description="Crea el primer cliente con el botón “Nuevo cliente”."
            action={
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                <Icon name="plus" size={17} />
                Crear cliente
              </button>
            }
          />
        )}

        {listState === 'ready' && customers.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Email</th>
                  <th>ID</th>
                  <th>Estado</th>
                  <th className="th-actions">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {visibleCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <strong>{customer.name}</strong>
                    </td>
                    <td className="muted">{customer.email}</td>
                    <td>
                      <span className="id-inline">
                        <code title={customer.id}>
                          {customer.id.slice(0, 8)}…
                        </code>
                        <CopyButton value={customer.id} label="Copiar ID del cliente" />
                      </span>
                    </td>
                    <td>
                      <Badge tone={customer.is_active ? 'success' : 'muted'}>
                        {customer.is_active ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEdit(customer)}
                          disabled={fetchingId === customer.id}
                        >
                          {fetchingId === customer.id ? 'Cargando…' : 'Editar'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => handleDeactivate(customer)}
                          disabled={!customer.is_active || deletingId === customer.id}
                        >
                          {deletingId === customer.id
                            ? 'Desactivando…'
                            : customer.is_active
                              ? 'Desactivar'
                              : 'Desactivado'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {listState === 'ready' &&
          customers.length > 0 &&
          visibleCustomers.length === 0 && (
            <p className="loading-line">
              No hay clientes que coincidan con “{filter}”.
            </p>
          )}
      </section>
    </div>
  )
}
