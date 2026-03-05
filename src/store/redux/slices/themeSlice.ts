import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface ThemeState { mode: 'dark' | 'light'; accent: string }
const initialState: ThemeState = { mode: 'dark', accent: '#3b82f6' }

export const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme(state) { state.mode = state.mode === 'dark' ? 'light' : 'dark' },
    setAccent(state, action: PayloadAction<string>) { state.accent = action.payload },
  },
})

export const { toggleTheme, setAccent } = themeSlice.actions
export default themeSlice.reducer
