import { apiFetch } from './client'

export function createUser(data) {
  return apiFetch('/user/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getUser(userId) {
  return apiFetch(`/user/${encodeURIComponent(userId)}`)
}

export function updateUser(userId, data) {
  return apiFetch(`/user/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function changeUserStatus(userId, status) {
  return apiFetch(`/user/${encodeURIComponent(userId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function changeUserRole(userId, roleId) {
  return apiFetch(`/user/${encodeURIComponent(userId)}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role_id: roleId }),
  })
}

export function changeUserPassword(userId, data) {
  return apiFetch(`/user/${encodeURIComponent(userId)}/password`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}
