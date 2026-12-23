import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { setAuthError, setAuthUser } from '@/features/auth/authSlice'
import { observeAuth } from '@/services/auth/localAuth'

export default function AuthStateProvider({ children }) {
  const dispatch = useDispatch()

  useEffect(() => observeAuth(
    (user) => dispatch(setAuthUser(user)),
    (error) => dispatch(setAuthError(error?.message || 'Authentication state could not be loaded.')),
  ), [dispatch])

  return children
}
