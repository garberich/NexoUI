import { apiFetch } from './client'

export function listCustomers() {
  return apiFetch('/customer/')
}

export function getCustomer(customerId) {
  return apiFetch(`/customer/${encodeURIComponent(customerId)}`)
}

export function createCustomer(data) {
  return apiFetch('/customer/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateCustomer(customerId, data) {
  return apiFetch(`/customer/${encodeURIComponent(customerId)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deactivateCustomer(customerId) {
  return apiFetch(`/customer/${encodeURIComponent(customerId)}`, {
    method: 'DELETE',
  })
}
