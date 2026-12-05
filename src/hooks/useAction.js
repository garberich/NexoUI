import { useState } from 'react'

/**
 * Pequeño helper para operaciones asíncronas disparadas por formularios.
 * Devuelve el estado de la operación y una función `run` que nunca lanza.
 */
export function useAction() {
  const [state, setState] = useState({ loading: false, error: '', success: '' })

  async function run(task, successMessage = '') {
    setState({ loading: true, error: '', success: '' })
    try {
      const data = await task()
      setState({ loading: false, error: '', success: successMessage })
      return { ok: true, data }
    } catch (error) {
      setState({
        loading: false,
        error: error.message || 'Ocurrió un error inesperado.',
        success: '',
      })
      return { ok: false, error }
    }
  }

  function clear() {
    setState({ loading: false, error: '', success: '' })
  }

  return { ...state, run, clear }
}
