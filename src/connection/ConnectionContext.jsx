import { createContext, useContext, useState } from 'react'

import {
  getConnection,
  resetConnection,
  saveConnection,
} from '../api/client'

const ConnectionContext = createContext(null)

export function ConnectionProvider({ children }) {
  const [connection, setConnectionState] = useState(getConnection)

  function save(next) {
    const updated = saveConnection(next)
    setConnectionState(updated)
    return updated
  }

  function reset() {
    setConnectionState(resetConnection())
  }

  const isConfigured = Boolean(connection.username && connection.password)

  return (
    <ConnectionContext.Provider value={{ connection, isConfigured, save, reset }}>
      {children}
    </ConnectionContext.Provider>
  )
}

export function useConnection() {
  const context = useContext(ConnectionContext)
  if (!context) {
    throw new Error('useConnection debe usarse dentro de ConnectionProvider')
  }
  return context
}
