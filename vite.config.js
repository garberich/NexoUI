import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// NexusAPI no tiene CORS habilitado. En desarrollo, Vite hace de proxy
// para que el navegador pueda consumir la API sin cambios en el backend.
const apiTarget = process.env.NEXUS_API_TARGET || 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        configure(proxy) {
          // Sin esto, el navegador muestra su diálogo nativo de HTTP Basic
          // cuando NexusAPI responde 401. Al quitarlo, la UI puede mostrar el
          // error y el usuario corrige las credenciales en Configuración.
          proxy.on('proxyRes', (proxyRes) => {
            delete proxyRes.headers['www-authenticate']
          })
        },
      },
    },
  },
})
