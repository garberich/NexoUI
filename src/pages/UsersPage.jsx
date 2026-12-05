import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { listRoles } from '../api/roles'
import {
  changeUserPassword,
  changeUserRole,
  changeUserStatus,
  createUser,
  getUser,
  updateUser,
} from '../api/users'
import { Alert } from '../components/Alert'
import { Badge } from '../components/Badge'
import { CopyButton } from '../components/CopyButton'
import { CredentialsNotice } from '../components/CredentialsNotice'
import { Input, Select } from '../components/Field'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/PageHeader'
import { useConnection } from '../connection/ConnectionContext'
import { useAction } from '../hooks/useAction'

const emptyCreateForm = {
  username: '',
  password: '',
  email: '',
  name: '',
  role_id: '',
}

function initials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function UsersPage() {
  const { connection, isConfigured } = useConnection()
  const [roles, setRoles] = useState([])
  const [rolesError, setRolesError] = useState('')
  const [user, setUser] = useState(null)
  const [searchId, setSearchId] = useState('')
  const [createForm, setCreateForm] = useState(emptyCreateForm)
  const [editForm, setEditForm] = useState({
    username: '',
    email: '',
    name: '',
  })
  const [statusForm, setStatusForm] = useState('ACTIVE')
  const [roleForm, setRoleForm] = useState('')
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
  })
  const [notice, setNotice] = useState(null)

  const createAction = useAction()
  const searchAction = useAction()
  const editAction = useAction()
  const statusAction = useAction()
  const roleAction = useAction()
  const passwordAction = useAction()

  useEffect(() => {
    let active = true

    if (!isConfigured) {
      setRoles([])
      setRolesError('')
      return () => {
        active = false
      }
    }

    listRoles()
      .then((data) => {
        if (!active) return
        setRoles(data)
        setRolesError('')
      })
      .catch((error) => {
        if (!active) return
        setRoles([])
        setRolesError(error.message)
      })

    return () => {
      active = false
    }
  }, [connection, isConfigured])

  function applyUser(data) {
    setUser(data)
    setSearchId(data.id)
    setEditForm({
      username: data.username,
      email: data.email,
      name: data.name,
    })
    setStatusForm(data.status)
    setRoleForm(data.role_id || '')
    setPasswordForm({ current_password: '', new_password: '' })
    passwordAction.clear()
  }

  function clearOperationFeedback() {
    editAction.clear()
    statusAction.clear()
    roleAction.clear()
    passwordAction.clear()
  }

  function roleLabel(roleId) {
    const role = roles.find((item) => item.id === roleId)
    if (role) return role.name
    if (!roleId) return 'Sin rol'
    return `Rol ${roleId.slice(0, 8)}…`
  }

  async function handleCreate(event) {
    event.preventDefault()

    const payload = {
      username: createForm.username.trim(),
      password: createForm.password,
      email: createForm.email.trim(),
      name: createForm.name.trim(),
    }
    if (createForm.role_id) payload.role_id = createForm.role_id

    const result = await createAction.run(
      () => createUser(payload),
      'Usuario creado correctamente.',
    )

    if (!result.ok) return

    clearOperationFeedback()
    searchAction.clear()
    applyUser(result.data)
    setCreateForm(emptyCreateForm)
    setNotice(
      isConfigured
        ? null
        : {
            variant: 'warning',
            text: 'Primer usuario creado. Ahora configura sus credenciales en Acceso API y recarga la página.',
          },
    )
  }

  async function handleSearch(event) {
    event.preventDefault()
    const id = searchId.trim()
    if (!id) return

    clearOperationFeedback()
    const result = await searchAction.run(() => getUser(id))
    if (result.ok) applyUser(result.data)
  }

  async function handleEdit(event) {
    event.preventDefault()
    if (!user) return

    const result = await editAction.run(
      () =>
        updateUser(user.id, {
          username: editForm.username.trim(),
          email: editForm.email.trim(),
          name: editForm.name.trim(),
        }),
      'Datos del usuario actualizados.',
    )

    if (result.ok) applyUser(result.data)
  }

  async function handleStatus(event) {
    event.preventDefault()
    if (!user) return

    const result = await statusAction.run(
      () => changeUserStatus(user.id, statusForm),
      'Estado actualizado.',
    )

    if (result.ok) applyUser(result.data)
  }

  async function handleRole(event) {
    event.preventDefault()
    if (!user || !roleForm) return

    const result = await roleAction.run(
      () => changeUserRole(user.id, roleForm),
      'Rol actualizado.',
    )

    if (result.ok) applyUser(result.data)
  }

  async function handlePassword(event) {
    event.preventDefault()
    if (!user) return

    const result = await passwordAction.run(
      () => changeUserPassword(user.id, passwordForm),
      'Contraseña actualizada.',
    )

    if (result.ok) {
      setPasswordForm({ current_password: '', new_password: '' })
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Usuarios"
        title="Gestión de usuarios"
        description="Crea usuarios y administra sus datos, estado, rol y contraseña."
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

      <div className="two-col">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Crear usuario</h2>
              <p className="panel-subtitle">
                POST /user/ · el primer usuario recibe ADMIN; el resto, OPERATOR
                si no indicas rol.
              </p>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleCreate}>
            <Input
              label="Usuario"
              value={createForm.username}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  username: event.target.value,
                }))
              }
              placeholder="nombre.apellido"
              required
            />
            <Input
              label="Contraseña"
              type="password"
              value={createForm.password}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
              placeholder="Contraseña inicial"
              required
            />
            <Input
              label="Email"
              type="email"
              value={createForm.email}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
              placeholder="usuario@empresa.com"
              required
            />
            <Input
              label="Nombre completo"
              value={createForm.name}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="Nombre y apellidos"
              required
            />

            <div className="form-span">
              <Select
                label="Rol"
                value={createForm.role_id}
                onChange={(event) =>
                  setCreateForm((current) => ({
                    ...current,
                    role_id: event.target.value,
                  }))
                }
                hint="Opcional. Si lo dejas vacío, la API decide según sea el primer usuario o no."
              >
                <option value="">Automático (recomendado)</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </Select>
            </div>

            {rolesError && (
              <div className="form-span">
                <Alert variant="warning" title="No se pudieron cargar los roles">
                  <p>{rolesError}</p>
                  <p>
                    Puedes crear el usuario sin rol y la API asignará uno
                    automáticamente.
                  </p>
                </Alert>
              </div>
            )}

            {createAction.error && (
              <div className="form-span">
                <Alert variant="error" title="No se pudo crear el usuario">
                  <p>{createAction.error}</p>
                </Alert>
              </div>
            )}

            {createAction.success && (
              <div className="form-span">
                <Alert variant="success" title="Usuario creado">
                  <p>{createAction.success}</p>
                </Alert>
              </div>
            )}

            <div className="form-actions form-span">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={createAction.loading}
              >
                <Icon name="plus" size={17} />
                {createAction.loading ? 'Creando…' : 'Crear usuario'}
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Consultar usuario</h2>
              <p className="panel-subtitle">
                GET /user/{'{user_id}'} · busca por UUID para poder operar sobre
                el usuario.
              </p>
            </div>
          </div>

          <form className="inline-form" onSubmit={handleSearch}>
            <input
              className="input"
              value={searchId}
              onChange={(event) => setSearchId(event.target.value)}
              placeholder="UUID del usuario"
              aria-label="UUID del usuario"
              required
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={searchAction.loading}
            >
              <Icon name="search" size={17} />
              {searchAction.loading ? 'Buscando…' : 'Buscar'}
            </button>
          </form>

          <p className="field-hint">
            NexusAPI todavía no expone un endpoint para listar usuarios; por eso
            la búsqueda es por UUID.
          </p>

          {searchAction.error && (
            <Alert variant="error" title="Usuario no encontrado">
              <p>{searchAction.error}</p>
            </Alert>
          )}

          {!user && !searchAction.error && (
            <div className="search-illustration">
              <Icon name="users" size={34} />
              <p>
                Pega el UUID de un usuario para ver su información y habilitar las
                operaciones de edición.
              </p>
            </div>
          )}

          {user && (
            <div className="user-summary">
              <div className="avatar">{initials(user.name)}</div>
              <div className="user-summary-body">
                <h3>{user.name}</h3>
                <p>
                  @{user.username} · {user.email}
                </p>
                <div className="chips">
                  <Badge tone={user.status === 'ACTIVE' ? 'success' : 'muted'}>
                    {user.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                  </Badge>
                  <Badge tone="info">{roleLabel(user.role_id)}</Badge>
                </div>
                <div className="id-inline user-id">
                  <span className="muted">ID</span>
                  <code>{user.id}</code>
                  <CopyButton value={user.id} label="Copiar ID del usuario" />
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {user && (
        <>
          <div className="section-heading">
            <div>
              <h2>Operaciones sobre {user.name}</h2>
              <p>Los cambios se aplican inmediatamente en NexusAPI.</p>
            </div>
          </div>

          <div className="operation-grid">
            <section className="panel operation-card">
              <h3>Editar datos</h3>
              <p className="operation-help">PUT /user/{'{user_id}'}</p>
              <form className="stack" onSubmit={handleEdit}>
                <Input
                  label="Usuario"
                  value={editForm.username}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      username: event.target.value,
                    }))
                  }
                  required
                />
                <Input
                  label="Email"
                  type="email"
                  value={editForm.email}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  required
                />
                <Input
                  label="Nombre completo"
                  value={editForm.name}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  required
                />
                {editAction.error && (
                  <Alert variant="error" title="No se pudieron guardar los datos">
                    <p>{editAction.error}</p>
                  </Alert>
                )}
                {editAction.success && (
                  <Alert variant="success" title={editAction.success} />
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={editAction.loading}
                >
                  {editAction.loading ? 'Guardando…' : 'Guardar datos'}
                </button>
              </form>
            </section>

            <section className="panel operation-card">
              <h3>Cambiar estado</h3>
              <p className="operation-help">PATCH /user/{'{user_id}'}/status</p>
              <form className="stack" onSubmit={handleStatus}>
                <Select
                  label="Estado"
                  value={statusForm}
                  onChange={(event) => setStatusForm(event.target.value)}
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </Select>
                <p className="field-hint">
                  Si desactivas tu propio usuario, las siguientes peticiones
                  autenticadas fallarán.
                </p>
                {statusAction.error && (
                  <Alert variant="error" title="No se pudo cambiar el estado">
                    <p>{statusAction.error}</p>
                  </Alert>
                )}
                {statusAction.success && (
                  <Alert variant="success" title={statusAction.success} />
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={statusAction.loading}
                >
                  {statusAction.loading ? 'Actualizando…' : 'Actualizar estado'}
                </button>
              </form>
            </section>

            <section className="panel operation-card">
              <h3>Cambiar rol</h3>
              <p className="operation-help">PATCH /user/{'{user_id}'}/role</p>
              <form className="stack" onSubmit={handleRole}>
                <Select
                  label="Rol"
                  value={roleForm}
                  onChange={(event) => setRoleForm(event.target.value)}
                  disabled={roles.length === 0}
                  required
                >
                  <option value="">Selecciona un rol</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </Select>
                {rolesError && (
                  <Alert variant="warning" title="Roles no disponibles">
                    <p>{rolesError}</p>
                  </Alert>
                )}
                {roleAction.error && (
                  <Alert variant="error" title="No se pudo cambiar el rol">
                    <p>{roleAction.error}</p>
                  </Alert>
                )}
                {roleAction.success && (
                  <Alert variant="success" title={roleAction.success} />
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={roleAction.loading || !roleForm}
                >
                  {roleAction.loading ? 'Actualizando…' : 'Actualizar rol'}
                </button>
              </form>
            </section>

            <section className="panel operation-card">
              <h3>Cambiar contraseña</h3>
              <p className="operation-help">
                PATCH /user/{'{user_id}'}/password
              </p>
              <form className="stack" onSubmit={handlePassword}>
                <Input
                  label="Contraseña actual"
                  type="password"
                  value={passwordForm.current_password}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      current_password: event.target.value,
                    }))
                  }
                  required
                />
                <Input
                  label="Nueva contraseña"
                  type="password"
                  value={passwordForm.new_password}
                  onChange={(event) =>
                    setPasswordForm((current) => ({
                      ...current,
                      new_password: event.target.value,
                    }))
                  }
                  required
                />
                <p className="field-hint">
                  Si cambias tu propia contraseña, actualiza también las
                  credenciales en <Link to="/configuracion">Acceso API</Link>.
                </p>
                {passwordAction.error && (
                  <Alert
                    variant="error"
                    title="No se pudo cambiar la contraseña"
                  >
                    <p>{passwordAction.error}</p>
                  </Alert>
                )}
                {passwordAction.success && (
                  <Alert variant="success" title={passwordAction.success} />
                )}
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={passwordAction.loading}
                >
                  {passwordAction.loading
                    ? 'Actualizando…'
                    : 'Cambiar contraseña'}
                </button>
              </form>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
