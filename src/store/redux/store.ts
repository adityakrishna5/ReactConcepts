import { configureStore } from '@reduxjs/toolkit'
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux'
import counterReducer from './slices/counterSlice'
import todosReducer from './slices/todosSlice'
import themeReducer from './slices/themeSlice'
import cartReducer from './slices/cartSlice'
import type { CounterState } from './slices/counterSlice'
import type { TodosState } from './slices/todosSlice'
import type { ThemeState } from './slices/themeSlice'
import type { CartState } from './slices/cartSlice'

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    todos: todosReducer,
    theme: themeReducer,
    cart: cartReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  devTools: process.env.NODE_ENV !== 'production',
})

// ─── Types ────────────────────────────────────────────────────────────────────
// Explicit RootState avoids circular-inference issues with RTK async thunks
export type RootState = {
  counter: CounterState
  todos: TodosState
  theme: ThemeState
  cart: CartState
}
export type AppDispatch = typeof store.dispatch

// ─── Typed Hooks (use these instead of plain useSelector/useDispatch) ─────────
export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
