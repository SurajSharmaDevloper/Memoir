import { createSlice } from '@reduxjs/toolkit'
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, loading: true, error: null },
  reducers: {
    setAuthUser(state, action) {
      state.user = action.payload
      state.loading = false
      state.error = null
    },
    setAuthError(state, action) {
      state.user = null
      state.loading = false
      state.error = action.payload
    },
  },
})
export const { setAuthUser, setAuthError } = authSlice.actions
export default authSlice.reducer
