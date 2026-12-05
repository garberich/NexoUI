import { Link } from 'react-router-dom'

import { useConnection } from '../connection/ConnectionContext'
import { Alert } from './Alert'

export function CredentialsNotice() {
  const { isConfigured } = useConnection()

  if (isConfigured) return null

  return (
    <Alert variant="warning" title="Sin credenciales de API">
      <p>
        Los endpoints protegidos usan HTTP Basic. Configura un usuario y una
        contraseña en <Link to="/configuracion">Acceso API</Link>. Si la base de
        datos aún no tiene usuarios, puedes crear el primero desde{' '}
        <Link to="/usuarios">Usuarios</Link>; recibirá el rol ADMIN.
      </p>
    </Alert>
  )
}
