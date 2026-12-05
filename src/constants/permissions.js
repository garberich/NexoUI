export const PERMISSIONS = [
  {
    value: 'customers:read',
    label: 'Leer clientes',
    group: 'Clientes',
  },
  {
    value: 'customers:write',
    label: 'Gestionar clientes',
    group: 'Clientes',
  },
  {
    value: 'users:read',
    label: 'Leer usuarios',
    group: 'Usuarios',
  },
  {
    value: 'users:write',
    label: 'Gestionar usuarios',
    group: 'Usuarios',
  },
  {
    value: 'roles:read',
    label: 'Leer roles',
    group: 'Roles',
  },
  {
    value: 'roles:write',
    label: 'Gestionar roles',
    group: 'Roles',
  },
  {
    value: 'orders:read',
    label: 'Leer órdenes',
    group: 'Órdenes',
  },
]

export const PERMISSION_LABELS = Object.fromEntries(
  PERMISSIONS.map((permission) => [permission.value, permission.label]),
)

export const PERMISSION_GROUPS = PERMISSIONS.reduce((groups, permission) => {
  if (!groups.includes(permission.group)) groups.push(permission.group)
  return groups
}, [])
