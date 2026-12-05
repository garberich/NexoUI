import { useEffect, useState } from 'react'

import {
  createRole,
  deleteRole,
  getRole,
  listRoles,
  updateRole,
} from '../api/roles'
import { Alert } from '../components/Alert'
import { Badge } from '../components/Badge'
import { CopyButton } from '../components/CopyButton'
import { CredentialsNotice } from '../components/CredentialsNotice'
import { EmptyState } from '../components/EmptyState'
import { Input } from '../components/Field'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/PageHeader'
import {
  PERMISSION_GROUPS,
  PERMISSION_LABELS,
  PERMISSIONS,
} from '../constants/permissions'
import { useConnection } from '../connection/ConnectionContext'
import { useAction } from '../hooks/useAction'

const emptyForm = { name: '', description: '', permissions: [] }

export function RolesPage() {
  const { connection, isConfigured } = useConnection()
  const [roles, setRoles] = useState([])
  const [listState, setListState] = useState('loading')
  const [listError, setListError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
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
      setRoles([])
      setListState('idle')
      setListError('')
      return () => {
        active = false
      }
    }

    setListState('loading')
    setListError('')

    listRoles()
      .then((data) => {
        if (!active) return
        setRoles(data)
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

  function openCreate() {
    formAction.clear()
    setEditingId(null)
    setForm(emptyForm)
    setFormOpen(true)
  }

  async function openEdit(role) {
    formAction.clear()
    setFetchingId(role.id)
    try {
      const fullRole = await getRole(role.id)
      setEditingId(role.id)
      setForm({
        name: fullRole.name,
        description: fullRole.description,
        permissions: fullRole.permissions,
      })
      setFormOpen(true)
    } catch (error) {
      setNotice({
        variant: 'error',
        title: 'No se pudo cargar el rol',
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

  function togglePermission(permission) {
    setForm((current) => ({
      ...current,
      permissions: current.permissions.includes(permission)
        ? current.permissions.filter((item) => item !== permission)
        : [...current.permissions, permission],
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      permissions: form.permissions,
    }

    const result = await formAction.run(() =>
      editingId ? updateRole(editingId, payload) : createRole(payload),
    )

    if (!result.ok) return

    setNotice({
      variant: 'success',
      text: editingId
        ? 'Rol actualizado correctamente.'
        : 'Rol creado correctamente.',
    })
    closeForm()
    setReloadKey((key) => key + 1)
  }

  async function handleDelete(role) {
    const confirmed = window.confirm(
      `¿Eliminar el rol ${role.name}? Esta acción no se puede deshacer.`,
    )
    if (!confirmed) return

    setDeletingId(role.id)
    try {
      await deleteRole(role.id)
      setNotice({
        variant: 'success',
        text: `El rol ${role.name} fue eliminado.`,
      })
      setReloadKey((key) => key + 1)
    } catch (error) {
      setNotice({
        variant: 'error',
        title: 'No se pudo eliminar el rol',
        text: error.message,
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Seguridad"
        title="Roles y permisos"
        description="Administra los roles configurables de NexusAPI y los permisos que otorgan."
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
                  : 'Configura las credenciales HTTP Basic para crear roles'
              }
            >
              <Icon name="plus" size={17} />
              Nuevo rol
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
                {editingId ? 'Editar rol' : 'Nuevo rol'}
              </h2>
              <p className="panel-subtitle">
                Define el nombre, la descripción y los permisos del rol.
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
              placeholder="Por ejemplo: SUPERVISOR"
              required
              autoFocus
            />
            <Input
              label="Descripción"
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="Descripción breve del rol"
            />

            <div className="form-span">
              <span className="field-label">Permisos</span>
              <div className="permission-groups">
                {PERMISSION_GROUPS.map((group) => (
                  <fieldset key={group} className="permission-group">
                    <legend>{group}</legend>
                    {PERMISSIONS.filter(
                      (permission) => permission.group === group,
                    ).map((permission) => (
                      <label key={permission.value} className="permission-option">
                        <input
                          type="checkbox"
                          checked={form.permissions.includes(permission.value)}
                          onChange={() => togglePermission(permission.value)}
                        />
                        <span>
                          <strong>{permission.label}</strong>
                          <code>{permission.value}</code>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                ))}
              </div>
              <p className="field-hint">
                Nota: <code>orders:write</code> existe en el catálogo del API,
                pero el dominio de roles lo rechaza; por eso no se ofrece aquí.
              </p>
            </div>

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
                    : 'Crear rol'}
              </button>
            </div>
          </form>
        </section>
      )}

      {listState === 'loading' && <p className="loading-line">Cargando roles…</p>}

      {listState === 'idle' && (
        <EmptyState
          icon="roles"
          title="Configura el acceso a la API"
          description="Los roles requieren autenticación HTTP Basic. Añade tus credenciales en Configuración."
        />
      )}

      {listState === 'error' && (
        <Alert variant="error" title="No se pudo cargar la lista de roles">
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

      {listState === 'ready' && roles.length === 0 && (
        <EmptyState
          icon="roles"
          title="No hay roles configurados"
          description="Crea un rol con el botón “Nuevo rol”."
        />
      )}

      {listState === 'ready' && roles.length > 0 && (
        <div className="role-grid">
          {roles.map((role) => (
            <article key={role.id} className="role-card">
              <div className="role-card-header">
                <div>
                  <h3>{role.name}</h3>
                  <p>{role.description || 'Sin descripción'}</p>
                </div>
                <Badge tone="info">
                  {role.permissions.length}{' '}
                  {role.permissions.length === 1 ? 'permiso' : 'permisos'}
                </Badge>
              </div>

              <div className="role-card-body">
                {role.permissions.length === 0 ? (
                  <span className="muted">Este rol no tiene permisos.</span>
                ) : (
                  <div className="chips">
                    {role.permissions.map((permission) => (
                      <span key={permission} className="chip">
                        {PERMISSION_LABELS[permission] || permission}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="role-card-footer">
                <span className="id-inline">
                  <code title={role.id}>{role.id.slice(0, 8)}…</code>
                  <CopyButton value={role.id} label="Copiar ID del rol" />
                </span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => openEdit(role)}
                    disabled={fetchingId === role.id}
                  >
                    {fetchingId === role.id ? 'Cargando…' : 'Editar'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => handleDelete(role)}
                    disabled={deletingId === role.id}
                  >
                    {deletingId === role.id ? 'Eliminando…' : 'Eliminar'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
