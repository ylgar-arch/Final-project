import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createApi } from './server/api.mjs'
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  function mountBackend(server) {
    const backend = createApi(
      env.GRAMONT_PALOMA_ENABLED === 'true' ? 'data/gramont-paloma.sqlite' : undefined,
      {
        kaspiEnabled: env.GRAMONT_KASPI_ENABLED === 'true',
        palomaEnabled: env.GRAMONT_PALOMA_ENABLED === 'true',
        palomaKey: env.PALOMA_API_KEY,
        palomaPricesVerified: env.GRAMONT_PALOMA_PRICES_VERIFIED === 'true',
        palomaCheckout: env.GRAMONT_PALOMA_CHECKOUT_ENABLED === 'true',
      },
    )
    server.middlewares.use(backend.handler)
    server.httpServer?.once('close', () => backend.db.close())
  }
  return {
    plugins: [
      vue(),
      {
        name: 'gramont-backend',
        configureServer: mountBackend,
        configurePreviewServer: mountBackend,
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks: { vendor: ['vue', 'vue-router', 'pinia'], ui: ['ant-design-vue'] },
        },
      },
    },
  }
})
