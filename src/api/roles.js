import { apiFetch } from './client'

export function listRoles() {
  return apiFetch('/role/')
}

export function getRole(roleId) {
  return apiFetch(`/role/${encodeURIComponent(roleId)}`)
}

export function createRole(data) {
  return apiFetch('/role/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateRole(roleId, data) {
  return apiFetch(`/role/${encodeURIComponent(roleId)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteRole(roleId) {
  return apiFetch(`/role/${encodeURIComponent(roleId)}`, {
    method: 'DELETE',
  })
}
