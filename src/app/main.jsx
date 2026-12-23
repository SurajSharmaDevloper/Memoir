import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import '@/index.css'
import { store } from '@/app/store'
import { router } from '@/app/router'
import { AppThemeProvider } from '@/hooks/useAppTheme'
import AuthStateProvider from '@/components/templates/AuthStateProvider/AuthStateProvider'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <AppThemeProvider>
        <AuthStateProvider>
          <RouterProvider router={router} />
        </AuthStateProvider>
      </AppThemeProvider>
    </Provider>
  </StrictMode>,
)
