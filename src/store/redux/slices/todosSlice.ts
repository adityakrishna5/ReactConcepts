import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'

// ─── Types ─────────────────────────────────────────────────────────────────
export interface Todo {
  id: number
  title: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  createdAt: string
}

export interface TodosState {
  items: Todo[]
  filter: 'all' | 'active' | 'completed'
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  searchQuery: string
}

const initialState: TodosState = {
  items: [
    { id: 1, title: 'Learn Redux Toolkit', completed: true, priority: 'high', createdAt: new Date().toISOString() },
    { id: 2, title: 'Build a React app', completed: false, priority: 'medium', createdAt: new Date().toISOString() },
    { id: 3, title: 'Master TypeScript', completed: false, priority: 'high', createdAt: new Date().toISOString() },
  ],
  filter: 'all',
  status: 'idle',
  error: null,
  searchQuery: '',
}

// ─── Async Thunk (createAsyncThunk) ─────────────────────────────────────────
export const fetchTodosFromAPI = createAsyncThunk(
  'todos/fetchFromAPI',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5')
      if (!res.ok) throw new Error('Network response was not ok')
      const data: Array<{ id: number; title: string; completed: boolean }> = await res.json()
      return data.map(
        (t): Todo => ({
          id: Date.now() + t.id,
          title: t.title,
          completed: t.completed,
          priority: 'medium',
          createdAt: new Date().toISOString(),
        })
      )
    } catch (err) {
      return rejectWithValue((err as Error).message)
    }
  }
)

// ─── Slice ──────────────────────────────────────────────────────────────────
export const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    addTodo: {
      // prepare: transform payload before storing
      prepare(title: string, priority: Todo['priority'] = 'medium') {
        return {
          payload: {
            id: Date.now(),
            title,
            completed: false,
            priority,
            createdAt: new Date().toISOString(),
          } as Todo,
        }
      },
      reducer(state, action: PayloadAction<Todo>) {
        state.items.unshift(action.payload)
      },
    },
    toggleTodo(state, action: PayloadAction<number>) {
      const todo = state.items.find((t) => t.id === action.payload)
      if (todo) todo.completed = !todo.completed
    },
    removeTodo(state, action: PayloadAction<number>) {
      state.items = state.items.filter((t) => t.id !== action.payload)
    },
    setFilter(state, action: PayloadAction<TodosState['filter']>) {
      state.filter = action.payload
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload
    },
    clearCompleted(state) {
      state.items = state.items.filter((t) => !t.completed)
    },
    updatePriority(state, action: PayloadAction<{ id: number; priority: Todo['priority'] }>) {
      const todo = state.items.find((t) => t.id === action.payload.id)
      if (todo) todo.priority = action.payload.priority
    },
  },
  // extraReducers handle async thunk lifecycle
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodosFromAPI.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchTodosFromAPI.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items.push(...action.payload)
      })
      .addCase(fetchTodosFromAPI.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as string
      })
  },
})

export const {
  addTodo,
  toggleTodo,
  removeTodo,
  setFilter,
  setSearchQuery,
  clearCompleted,
  updatePriority,
} = todosSlice.actions

// ─── Selectors ───────────────────────────────────────────────────────────────
// Selectors co-located with slice (best practice)
export const selectAllTodos = (state: { todos: TodosState }) => state.todos.items
export const selectFilter = (state: { todos: TodosState }) => state.todos.filter
export const selectSearchQuery = (state: { todos: TodosState }) => state.todos.searchQuery
export const selectTodosStatus = (state: { todos: TodosState }) => state.todos.status

export const selectFilteredTodos = (state: { todos: TodosState }) => {
  const { items, filter, searchQuery } = state.todos
  let result = items
  if (filter === 'active') result = result.filter((t) => !t.completed)
  if (filter === 'completed') result = result.filter((t) => t.completed)
  if (searchQuery)
    result = result.filter((t) => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
  return result
}

export default todosSlice.reducer
