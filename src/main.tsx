import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initBotId } from 'botid/client/core'
import './index.css'
import App from './App.tsx'

// Attaches Vercel BotID's challenge to these requests; their handlers reject requests that fail it.
initBotId({
  protect: [
    { path: '/api/book', method: 'POST' },
    { path: '/api/subscribe', method: 'POST' },
  ],
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
