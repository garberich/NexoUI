import { apiFetch } from './client'

export function createItem(data) {
  return apiFetch('/item/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function getItem(itemId) {
  return apiFetch(`/item/id/${encodeURIComponent(itemId)}`)
}
