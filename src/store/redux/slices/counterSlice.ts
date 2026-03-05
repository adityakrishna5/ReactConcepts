import { createSlice, PayloadAction } from '@reduxjs/toolkit'

// ─── Types ─────────────────────────────────────────────────────────────────
export interface CounterState {
  value: number
  step: number
  history: number[]
}

const initialState: CounterState = {
  value: 0,
  step: 1,
  history: [0],
}

// ─── Slice ──────────────────────────────────────────────────────────────────
export const counterSlice = createSlice({
  name: 'counter',
  initialState,
  reducers: {
    // Reducer with no payload
    increment(state) {
      state.value += state.step
      state.history.push(state.value)
    },
    decrement(state) {
      state.value -= state.step
      state.history.push(state.value)
    },
    reset(state) {
      state.value = 0
      state.history = [0]
    },
    // Reducer with typed payload
    setStep(state, action: PayloadAction<number>) {
      state.step = action.payload
    },
    incrementByAmount(state, action: PayloadAction<number>) {
      state.value += action.payload
      state.history.push(state.value)
    },
    // Derived value with immer (mutate draft directly)
    undo(state) {
      if (state.history.length > 1) {
        state.history.pop()
        state.value = state.history[state.history.length - 1]
      }
    },
  },
})

export const { increment, decrement, reset, setStep, incrementByAmount, undo } =
  counterSlice.actions
export default counterSlice.reducer
