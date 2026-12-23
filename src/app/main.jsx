import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import '@/index.css'
import { store } from '@/app/store'
import { router } from '@/app/router'
import { AppThemeProvider } from '@/hooks/useAppTheme'
import AuthStateProvider from '@/components/templates/AuthStateProvider/AuthStateProvider'
import { isFirebaseConfigured, missingFirebaseEnvVars } from '@/services/firebase/config'

const root = createRoot(document.getElementById('root'))

if (!isFirebaseConfigured) {
  root.render(
    <StrictMode>
      <div
        role="alert"
        style={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: '#f4f6fa',
          color: '#263244',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: '520px',
            width: '100%',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '16px',
            padding: '28px',
            boxShadow: '0 8px 24px -8px rgba(15, 23, 42, 0.12)',
          }}
        >
          <h1 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
            Firebase Configuration Missing
          </h1>
          <p style={{ fontSize: '14px', color: '#526075', lineHeight: 1.5, marginBottom: '16px' }}>
            This deployment is missing required environment variables. Add them in your hosting
            provider (Netlify &rarr; Site configuration &rarr; Environment variables) and trigger a
            fresh redeploy.
          </p>
          <ul
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '10px',
              padding: '12px 16px 12px 32px',
              color: '#991b1b',
              fontSize: '13px',
              fontFamily: 'ui-monospace, SFMono-Regular, monospace',
              lineHeight: 1.7,
            }}
          >
            {missingFirebaseEnvVars.map((key) => (
              <li key={key}>{key}</li>
            ))}
          </ul>
        </div>
      </div>
    </StrictMode>,
  )
} else {
  root.render(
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
}
