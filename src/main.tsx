import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { App } from './App'
import type { Lang } from './content/types'

const initial = (document.documentElement.dataset.lang === 'en' ? 'en' : 'fr') as Lang

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initialLang={initial} />
  </StrictMode>,
)
