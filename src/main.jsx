import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const telegramLaunch = /(?:^|[#?&])tgWebAppData=/.test(location.hash) || /[?&]tgWebAppData=/.test(location.search)
if (telegramLaunch && !window.Telegram?.WebApp?.initData) {
  const splash = document.querySelector('.tw-boot')
  splash.querySelector('small').textContent = 'Telegram не передал данные входа. Откройте приложение из бота · S1'
  splash.querySelector('button').hidden = false
  window.__twNoSession = true
} else {
  window.__twRendering = true
  createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
}
