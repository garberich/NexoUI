import { Link, NavLink, Outlet } from 'react-router-dom'

import { useConnection } from '../connection/ConnectionContext'
import { Icon } from './Icons'

const navigation = [
  { to: '/', label: 'Panel', icon: 'dashboard', end: true },
  { to: '/clientes', label: 'Clientes', icon: 'customers' },
  { to: '/usuarios', label: 'Usuarios', icon: 'users' },
  { to: '/roles', label: 'Roles y permisos', icon: 'roles' },
  { to: '/items', label: 'Items (demo)', icon: 'items' },
  { to: '/configuracion', label: 'Configuración', icon: 'settings' },
]

export function Layout() {
  const { connection, isConfigured } = useConnection()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand" aria-label="Nexus Console, ir al panel">
          <span className="brand-mark">N</span>
          <span className="brand-text">
            <strong>NEXUS</strong>
            <small>Orders Console</small>
          </span>
        </Link>

        <nav className="nav" aria-label="Navegación principal">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-link${isActive ? ' active' : ''}`
              }
            >
              <Icon name={item.icon} size={19} className="nav-icon" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span
            className={`connection-dot ${isConfigured ? 'online' : 'offline'}`}
          />
          <div className="sidebar-footer-text">
            <span>{isConfigured ? connection.username : 'Sin credenciales'}</span>
            <small>{connection.baseUrl}</small>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-context">
            NexusAPI <span className="topbar-sep">/</span> Consola de administración
          </div>
          <div className="topbar-actions">
            <a
              className="btn btn-ghost btn-sm"
              href="http://127.0.0.1:8000/docs"
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="external" size={16} />
              Swagger
              <span className="external-note">127.0.0.1:8000</span>
            </a>
            <Link className="btn btn-secondary btn-sm" to="/configuracion">
              <Icon name="key" size={16} />
              Acceso API
            </Link>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
