import { useState } from 'react'

import { createItem, getItem } from '../api/items'
import { Alert } from '../components/Alert'
import { Input } from '../components/Field'
import { Icon } from '../components/Icons'
import { PageHeader } from '../components/PageHeader'
import { useAction } from '../hooks/useAction'

export function ItemsPage() {
  const [createForm, setCreateForm] = useState({ id: '', name: '' })
  const [lookupId, setLookupId] = useState('')
  const [createdItem, setCreatedItem] = useState(null)
  const [foundItem, setFoundItem] = useState(null)
  const createAction = useAction()
  const lookupAction = useAction()

  async function handleCreate(event) {
    event.preventDefault()
    setCreatedItem(null)

    const result = await createAction.run(
      () =>
        createItem({
          id: Number(createForm.id),
          name: createForm.name.trim(),
        }),
      'Item creado.',
    )

    if (result.ok) {
      setCreatedItem(result.data)
      setCreateForm({ id: '', name: '' })
    }
  }

  async function handleLookup(event) {
    event.preventDefault()
    setFoundItem(null)

    const result = await lookupAction.run(() => getItem(lookupId.trim()))
    if (result.ok) setFoundItem(result.data)
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Demo"
        title="Items de ejemplo"
        description="Endpoints de prueba incluidos en NexusAPI. No requieren autenticación y no persisten datos."
      />

      <Alert variant="info" title="Sobre estos endpoints">
        <p>
          <code>POST /item/</code> devuelve un mensaje con los datos enviados y{' '}
          <code>GET /item/id/{'{id}'}</code> devuelve un item de prueba fijo. No
          hay listado, edición ni eliminación.
        </p>
      </Alert>

      <div className="two-col">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Crear item</h2>
              <p className="panel-subtitle">POST /item/</p>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleCreate}>
            <Input
              label="ID"
              type="number"
              value={createForm.id}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  id: event.target.value,
                }))
              }
              placeholder="1"
              required
            />
            <Input
              label="Nombre"
              value={createForm.name}
              onChange={(event) =>
                setCreateForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="Nombre del item"
              required
            />

            {createAction.error && (
              <div className="form-span">
                <Alert variant="error" title="No se pudo crear el item">
                  <p>{createAction.error}</p>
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
                {createAction.loading ? 'Creando…' : 'Crear item'}
              </button>
            </div>
          </form>

          {createdItem && (
            <div className="result-box">
              <h3>Respuesta de la API</h3>
              <pre>{JSON.stringify(createdItem, null, 2)}</pre>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Consultar item</h2>
              <p className="panel-subtitle">GET /item/id/{'{id}'}</p>
            </div>
          </div>

          <form className="inline-form" onSubmit={handleLookup}>
            <input
              className="input"
              type="number"
              value={lookupId}
              onChange={(event) => setLookupId(event.target.value)}
              placeholder="ID del item"
              aria-label="ID del item"
              required
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={lookupAction.loading}
            >
              <Icon name="search" size={17} />
              {lookupAction.loading ? 'Buscando…' : 'Buscar'}
            </button>
          </form>

          {lookupAction.error && (
            <Alert variant="error" title="No se encontró el item">
              <p>{lookupAction.error}</p>
            </Alert>
          )}

          {foundItem && (
            <div className="result-box">
              <h3>Respuesta de la API</h3>
              <pre>{JSON.stringify(foundItem, null, 2)}</pre>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
