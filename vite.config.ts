import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Lets `npm run dev` serve api/send-invite.ts the way Vercel does when deployed. */
function localApi(): Plugin {
  return {
    name: 'local-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/send-invite', async (req, res) => {
        try {
          // Re-read on each request, so editing .env.local needs no restart.
          const env = loadEnv(server.config.mode, server.config.root, ['GMAIL_', 'TO_EMAIL'])
          Object.assign(process.env, env)
          const { default: handler } = await server.ssrLoadModule('/api/send-invite.ts')
          await handler(req, res)
        } catch (error) {
          console.error(error)
          res.statusCode = 500
          res.end(JSON.stringify({ error: 'Local API crashed; see the terminal.' }))
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApi()],
})
