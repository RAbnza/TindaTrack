import {
  StrictMode,
} from 'react'

import {
  createRoot,
} from 'react-dom/client'

import {
  BrowserRouter,
} from 'react-router-dom'

import App from './App'

import {
  AuthProvider,
} from './auth/AuthContext'

import {
  ToastProvider,
} from './components/ui/ToastProvider'

import '@fontsource-variable/archivo/wdth.css'
import './index.css'

createRoot(
  document.getElementById(
    'root',
  )!,
).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)