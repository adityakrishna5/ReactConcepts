'use client'

import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/store/redux/store'
import { increment, decrement, reset, setStep, incrementByAmount, undo } from '@/store/redux/slices/counterSlice'
import {
  addTodo, toggleTodo, removeTodo, setFilter, setSearchQuery, clearCompleted,
  fetchTodosFromAPI, selectFilteredTodos, selectFilter, selectTodosStatus,
} from '@/store/redux/slices/todosSlice'
import {
  addToCart, removeFromCart, updateQuantity, applyCoupon,
  selectCartCount, selectCartTotal, selectCartSubtotal,
  type CartItem,
} from '@/store/redux/slices/cartSlice'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, WarningBox, Tabs, ResourceLinks } from '@/components/ui'
import { ShoppingCart, Plus, Minus, Trash2, RefreshCw } from 'lucide-react'

// ─── Counter Demo (slice basics) ─────────────────────────────────────────────
function CounterDemo() {
  const dispatch = useAppDispatch()
  const { value, step, history } = useAppSelector(s => s.counter)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch(decrement())} className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded-full text-white font-bold">-</button>
        <span className="text-3xl font-bold text-white w-16 text-center">{value}</span>
        <button onClick={() => dispatch(increment())} className="w-8 h-8 bg-blue-600 hover:bg-blue-500 rounded-full text-white font-bold">+</button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">Step:</span>
        {[1, 5, 10].map(s => (
          <button
            key={s}
            onClick={() => dispatch(setStep(s))}
            className={`text-xs px-2 py-1 rounded transition-colors ${step === s ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            {s}
          </button>
        ))}
        <button onClick={() => dispatch(incrementByAmount(100))} className="text-xs bg-purple-600/20 text-purple-400 border border-purple-800/50 px-2 py-1 rounded hover:bg-purple-600/30">+100</button>
        <button onClick={() => dispatch(undo())} className="text-xs bg-yellow-600/20 text-yellow-400 border border-yellow-800/50 px-2 py-1 rounded hover:bg-yellow-600/30">Undo</button>
        <button onClick={() => dispatch(reset())} className="text-xs text-gray-500 hover:text-gray-400">Reset</button>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">History (last {history.length} values):</p>
        <div className="flex gap-1 flex-wrap">
          {history.slice(-10).map((h, i) => (
            <span key={i} className={`text-xs px-1.5 py-0.5 rounded ${i === history.slice(-10).length - 1 ? 'bg-blue-600/30 text-blue-300' : 'bg-gray-800 text-gray-500'}`}>{h}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Todos Demo (createAsyncThunk) ────────────────────────────────────────────
function TodosDemo() {
  const dispatch = useAppDispatch()
  const todos = useAppSelector(selectFilteredTodos)
  const filter = useAppSelector(selectFilter)
  const status = useAppSelector(selectTodosStatus)
  const [newTitle, setNewTitle] = useState('')

  const handleAdd = () => {
    if (newTitle.trim()) {
      dispatch(addTodo(newTitle.trim()))
      setNewTitle('')
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Add todo..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
        />
        <button onClick={handleAdd} className="btn-primary py-1.5 text-sm"><Plus className="w-4 h-4" /></button>
        <button
          onClick={() => dispatch(fetchTodosFromAPI())}
          disabled={status === 'loading'}
          className="text-xs bg-purple-600/20 text-purple-400 border border-purple-800/50 px-2 py-1 rounded hover:bg-purple-600/30 disabled:opacity-50 flex items-center gap-1"
        >
          <RefreshCw className={`w-3 h-3 ${status === 'loading' ? 'animate-spin' : ''}`} />
          Fetch
        </button>
      </div>
      <div className="flex gap-1">
        {(['all', 'active', 'completed'] as const).map(f => (
          <button
            key={f}
            onClick={() => dispatch(setFilter(f))}
            className={`text-xs px-2 py-1 rounded capitalize transition-colors ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
          >
            {f}
          </button>
        ))}
        <button onClick={() => dispatch(clearCompleted())} className="text-xs text-gray-500 hover:text-gray-400 ml-auto">Clear done</button>
      </div>
      <div className="space-y-1 max-h-52 overflow-y-auto">
        {todos.map(todo => (
          <div key={todo.id} className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-2">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => dispatch(toggleTodo(todo.id))}
              className="w-4 h-4 accent-blue-600"
            />
            <span className={`flex-1 text-sm ${todo.completed ? 'text-gray-500 line-through' : 'text-white'}`}>
              {todo.title}
            </span>
            <span className={`text-xs px-1.5 py-0.5 rounded ${
              todo.priority === 'high' ? 'bg-red-900/30 text-red-400' :
              todo.priority === 'medium' ? 'bg-yellow-900/30 text-yellow-400' :
              'bg-green-900/30 text-green-400'
            }`}>{todo.priority}</span>
            <button onClick={() => dispatch(removeTodo(todo.id))} className="text-gray-600 hover:text-red-400 transition-colors">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {todos.length === 0 && <p className="text-xs text-gray-600 text-center py-4">No todos</p>}
      </div>
    </div>
  )
}

// ─── Cart Demo (createSelector) ───────────────────────────────────────────────
const SHOP_PRODUCTS = [
  { id: 'p1', name: 'React Handbook', price: 29, image: '📘' },
  { id: 'p2', name: 'TypeScript Pro', price: 49, image: '🔷' },
  { id: 'p3', name: 'Next.js Course', price: 39, image: '▲' },
  { id: 'p4', name: 'Redux Mastery', price: 34, image: '🏪' },
]

function CartDemo() {
  const dispatch = useAppDispatch()
  const cartItems = useAppSelector(s => s.cart.items)
  const cartCount = useAppSelector(selectCartCount)
  const subtotal = useAppSelector(selectCartSubtotal)
  const total = useAppSelector(selectCartTotal)
  const coupon = useAppSelector(s => s.cart.couponCode)
  const [couponInput, setCouponInput] = useState('')

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-2">
        <p className="text-xs text-gray-400 font-medium">Products</p>
        {SHOP_PRODUCTS.map(p => (
          <div key={p.id} className="flex items-center gap-2 bg-gray-800 rounded-lg px-2 py-1.5">
            <span className="text-lg">{p.image}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white truncate">{p.name}</p>
              <p className="text-xs text-gray-400">${p.price}</p>
            </div>
            <button
              onClick={() => dispatch(addToCart({ id: p.id, name: p.name, price: p.price, image: p.image }))}
              className="text-xs bg-blue-600/20 text-blue-400 px-1.5 py-0.5 rounded hover:bg-blue-600/30"
            >
              +
            </button>
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <p className="text-xs text-gray-400 font-medium flex items-center gap-1">
          <ShoppingCart className="w-3.5 h-3.5" /> Cart ({cartCount})
        </p>
        {cartItems.map((item: CartItem) => (
          <div key={item.id} className="flex items-center gap-1 bg-gray-800 rounded-lg px-2 py-1.5">
            <span className="text-sm">{item.image}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white truncate">{item.name}</p>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))} className="w-5 h-5 bg-gray-700 hover:bg-gray-600 rounded text-white text-xs flex items-center justify-center">-</button>
              <span className="text-xs text-white w-4 text-center">{item.quantity}</span>
              <button onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))} className="w-5 h-5 bg-gray-700 hover:bg-gray-600 rounded text-white text-xs flex items-center justify-center">+</button>
            </div>
            <button onClick={() => dispatch(removeFromCart(item.id))} className="text-gray-600 hover:text-red-400 ml-1">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
        <div className="flex gap-1">
          <input
            value={couponInput}
            onChange={e => setCouponInput(e.target.value)}
            placeholder="Coupon (SAVE10)"
            className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-blue-500"
          />
          <button onClick={() => dispatch(applyCoupon(couponInput))} className="text-xs bg-green-600/20 text-green-400 border border-green-800/50 px-2 py-1 rounded">Apply</button>
        </div>
        {coupon && <p className="text-xs text-green-400">✓ Coupon: {coupon}</p>}
        <div className="text-xs text-gray-400 space-y-0.5 border-t border-gray-700 pt-2">
          <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-white"><span>Total</span><span>${total.toFixed(2)}</span></div>
        </div>
      </div>
    </div>
  )
}

// ─── Edit code snippets (useReducer equivalents of Redux patterns) ──────────────

const reduxCounterEditCode = `// This demo shows the Redux pattern using useReducer
// (The real app uses @reduxjs/toolkit)

const initialState = { value: 0, status: 'idle' }

function counterReducer(state, action) {
  switch (action.type) {
    case 'increment': return { ...state, value: state.value + 1 }
    case 'decrement': return { ...state, value: state.value - 1 }
    case 'incrementByAmount': return { ...state, value: state.value + action.payload }
    case 'reset': return initialState
    default: return state
  }
}

function App() {
  const [state, dispatch] = useReducer(counterReducer, initialState)

  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:16}}>
      <div style={{background:'#111827',borderRadius:12,padding:16,textAlign:'center'}}>
        <p style={{color:'#9ca3af',fontSize:12,margin:'0 0 4px'}}>Counter Value</p>
        <p style={{color:'white',fontSize:40,fontWeight:'bold',fontFamily:'monospace',margin:0}}>{state.value}</p>
      </div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        <button onClick={() => dispatch({ type: 'increment' })} style={{flex:1,background:'#2563eb',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}>Increment</button>
        <button onClick={() => dispatch({ type: 'decrement' })} style={{flex:1,background:'#374151',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}>Decrement</button>
        <button onClick={() => dispatch({ type: 'incrementByAmount', payload: 5 })} style={{flex:1,background:'#7c3aed',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}>+5</button>
        <button onClick={() => dispatch({ type: 'reset' })} style={{flex:1,background:'#374151',border:'none',borderRadius:8,color:'#9ca3af',padding:'8px 16px',cursor:'pointer'}}>Reset</button>
      </div>
    </div>
  )
}
render(<App />)`

const reduxTodosEditCode = `function todosReducer(state, action) {
  switch (action.type) {
    case 'ADD': return [...state, { id: Date.now(), text: action.text, done: false }]
    case 'TOGGLE': return state.map(t => t.id === action.id ? { ...t, done: !t.done } : t)
    case 'REMOVE': return state.filter(t => t.id !== action.id)
    default: return state
  }
}

function App() {
  const [todos, dispatch] = useReducer(todosReducer, [
    { id: 1, text: 'Learn Redux Toolkit', done: true },
    { id: 2, text: 'Build a React app', done: false },
  ])
  const [input, setInput] = useState('')

  const add = () => {
    if (!input.trim()) return
    dispatch({ type: 'ADD', text: input.trim() })
    setInput('')
  }

  const done = todos.filter(t => t.done).length

  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:12}}>
      <div style={{display:'flex',gap:8}}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="Add a todo..."
          style={{flex:1,background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:13}}
        />
        <button onClick={add} style={{background:'#2563eb',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer',fontSize:13}}>Add</button>
      </div>
      <p style={{color:'#6b7280',fontSize:12,margin:0}}>{done}/{todos.length} completed</p>
      {todos.map(todo => (
        <div key={todo.id} style={{display:'flex',alignItems:'center',gap:10,background:'#1f2937',borderRadius:8,padding:'8px 12px'}}>
          <input type="checkbox" checked={todo.done} onChange={() => dispatch({ type: 'TOGGLE', id: todo.id })} style={{cursor:'pointer'}} />
          <span style={{flex:1,color: todo.done ? '#6b7280' : 'white',fontSize:13,textDecoration: todo.done ? 'line-through' : 'none'}}>{todo.text}</span>
          <button onClick={() => dispatch({ type: 'REMOVE', id: todo.id })} style={{background:'none',border:'none',color:'#ef4444',cursor:'pointer',fontSize:11}}>x</button>
        </div>
      ))}
    </div>
  )
}
render(<App />)`

const reduxCartEditCode = `const products = [
  { id: 1, name: 'React Fundamentals', price: 49 },
  { id: 2, name: 'Advanced Hooks', price: 39 },
  { id: 3, name: 'Next.js Mastery', price: 59 },
]

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const existing = state.items.find(i => i.id === action.item.id)
      const items = existing
        ? state.items.map(i => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i)
        : [...state.items, { ...action.item, qty: 1 }]
      return { items, total: items.reduce((s, i) => s + i.price * i.qty, 0) }
    }
    case 'REMOVE': {
      const items = state.items.filter(i => i.id !== action.id)
      return { items, total: items.reduce((s, i) => s + i.price * i.qty, 0) }
    }
    default: return state
  }
}

function App() {
  const [cart, dispatch] = useReducer(cartReducer, { items: [], total: 0 })
  return (
    <div style={{padding:12}}>
      <div style={{display:'flex',flexDirection:'column',gap:6,marginBottom:12}}>
        {products.map(p => (
          <div key={p.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#1f2937',borderRadius:8,padding:'8px 12px'}}>
            <span style={{color:'white',fontSize:13}}>{p.name}</span>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              <span style={{color:'#9ca3af',fontSize:12}}>\${p.price}</span>
              <button onClick={() => dispatch({ type: 'ADD', item: p })} style={{background:'#2563eb',border:'none',borderRadius:6,color:'white',padding:'2px 10px',cursor:'pointer',fontSize:12}}>Add</button>
            </div>
          </div>
        ))}
      </div>
      <div style={{background:'#111827',borderRadius:8,padding:12}}>
        <p style={{color:'#6b7280',fontSize:12,margin:'0 0 6px'}}>Cart:</p>
        {cart.items.length === 0 ? <p style={{color:'#4b5563',fontSize:12,margin:0}}>Empty</p> : cart.items.map(i => (
          <div key={i.id} style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
            <span style={{color:'#d1d5db',fontSize:12}}>{i.name} x{i.qty}</span>
            <button onClick={() => dispatch({ type: 'REMOVE', id: i.id })} style={{background:'none',border:'none',color:'#ef4444',cursor:'pointer',fontSize:11}}>remove</button>
          </div>
        ))}
        {cart.items.length > 0 && <p style={{color:'#4ade80',fontWeight:600,fontSize:13,marginTop:6,margin:0}}>Total: \${cart.total}</p>}
      </div>
    </div>
  )
}
render(<App />)`

export default function ReduxPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🏪"
        title="Redux Toolkit (RTK)"
        subtitle="The official, opinionated toolset for Redux — built-in Immer, createAsyncThunk, and RTK Query"
        level="Intermediate → Advanced"
      />

      <InfoBox title="Redux Toolkit vs Redux">
        RTK is the modern way to write Redux. It eliminates boilerplate:
        no separate action creators, no switch statements, Immer built-in for mutable syntax.
        Install: <code className="text-xs bg-gray-800 px-1 rounded">npm i @reduxjs/toolkit react-redux</code>
      </InfoBox>

      <div className="space-y-4">
        <ConceptCard
          title="configureStore & createSlice — The Foundation"
          description="configureStore sets up Redux with DevTools + middleware. createSlice automatically generates action creators and action types from reducers."
          level="intermediate"
          resources={[
            { label: 'RTK Docs', url: 'https://redux-toolkit.js.org/introduction/getting-started', type: 'docs' },
            { label: 'createSlice API', url: 'https://redux-toolkit.js.org/api/createSlice', type: 'docs' },
            { label: 'Redux Playground', url: 'https://codesandbox.io/s/redux-toolkit-demo', type: 'playground' },
            { label: 'Redux DevTools', url: 'https://github.com/reduxjs/redux-devtools', type: 'github' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Counter Slice (Redux)" editCode={reduxCounterEditCode}><CounterDemo /></DemoWrapper> },
              {
                label: 'Store Setup',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="store.ts — configureStore"
                    code={`import { configureStore } from '@reduxjs/toolkit'
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux'
import counterReducer from './slices/counterSlice'

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    todos: todosReducer,
  },
  // getDefaultMiddleware includes: redux-thunk, serializableCheck, immutableStateInvariant
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
  devTools: process.env.NODE_ENV !== 'production',
})

// ─ Typed exports (ALWAYS use these) ─
export type RootState   = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

// Typed hooks
export const useAppDispatch: () => AppDispatch = useDispatch
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector`}
                  />
                ),
              },
              {
                label: 'createSlice',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="counterSlice.ts — createSlice"
                    code={`import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface CounterState { value: number; step: number }

export const counterSlice = createSlice({
  name: 'counter',           // action type prefix: 'counter/increment'
  initialState: { value: 0, step: 1 } as CounterState,
  reducers: {
    // ─ Immer is built-in! Mutate the draft directly ─
    increment(state) { state.value += state.step },
    decrement(state) { state.value -= state.step },
    reset(state)     { state.value = 0 },
    
    // ─ PayloadAction for typed payloads ─
    setStep(state, action: PayloadAction<number>) {
      state.step = action.payload
    },
    
    // ─ prepare callback (transform payload before storing) ─
    addWithTimestamp: {
      prepare(amount: number) {
        return { payload: { amount, timestamp: Date.now() } }
      },
      reducer(state, action: PayloadAction<{ amount: number; timestamp: number }>) {
        state.value += action.payload.amount
      },
    },
  },
})

// Auto-generated action creators:
export const { increment, decrement, reset, setStep } = counterSlice.actions

// Selectors (co-located with slice)
export const selectCount = (state: RootState) => state.counter.value

export default counterSlice.reducer`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="createAsyncThunk — Async Actions"
          description="Handle async operations (API calls) with built-in pending/fulfilled/rejected lifecycle. Works with extraReducers in your slice."
          level="intermediate"
          resources={[
            { label: 'createAsyncThunk API', url: 'https://redux-toolkit.js.org/api/createAsyncThunk', type: 'docs' },
            { label: 'RTK Async Thunk Guide', url: 'https://redux.js.org/tutorials/essentials/part-5-async-logic', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Todos with AsyncThunk" editCode={reduxTodosEditCode}><TodosDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="createAsyncThunk — API Fetching"
                    code={`import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

// ─ Define async thunk ─
export const fetchUsers = createAsyncThunk(
  'users/fetchAll',         // action type prefix
  async (userId: string, { rejectWithValue, getState, dispatch }) => {
    try {
      const response = await api.fetchUsers(userId)
      return response.data  // becomes action.payload on fulfilled
    } catch (error) {
      // rejectWithValue gives you control over the error payload
      return rejectWithValue((error as AxiosError).response?.data)
    }
  }
)

// ─ Handle lifecycle in extraReducers ─
const usersSlice = createSlice({
  name: 'users',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as string
      })
    
    // addMatcher: handle multiple actions with one handler
    builder.addMatcher(
      (action) => action.type.endsWith('/pending'),
      (state) => { state.loading = true }
    )
  },
})

// ─ Dispatch from component ─
const dispatch = useAppDispatch()
dispatch(fetchUsers('user123'))

// ─ Cancel in-flight requests ─
const promise = dispatch(fetchUsers('123'))
promise.abort() // cancels the request`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="createSelector — Memoized Selectors"
          description="createSelector from reselect creates memoized selectors that only recompute when inputs change. Essential for derived state and performance."
          level="advanced"
          resources={[
            { label: 'createSelector API', url: 'https://reselect.js.org/api/createSelector', type: 'docs' },
            { label: 'Selector Performance', url: 'https://redux.js.org/usage/deriving-data-selectors', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Cart with Memoized Selectors" editCode={reduxCartEditCode}><CartDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="createSelector — Memoized Derived State"
                    code={`import { createSelector } from '@reduxjs/toolkit' // re-exports from reselect

// ─ Input selectors (extract raw state) ─
const selectCartItems   = (state: RootState) => state.cart.items
const selectDiscountPct = (state: RootState) => state.cart.discountPct

// ─ Output selector (derived from inputs) ─
// Only recomputes when selectCartItems changes
export const selectCartCount = createSelector(
  selectCartItems,
  (items) => items.reduce((total, item) => total + item.quantity, 0)
)

// ─ Multiple inputs ─
export const selectCartTotal = createSelector(
  selectCartItems,   // input 1
  selectDiscountPct, // input 2
  (items, discount) => {
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0)
    return subtotal * (1 - discount / 100)
  }
)

// ─ Parametric selectors (memoize per arg) ─
const makeSelectTodoById = (id: number) =>
  createSelector(
    (state: RootState) => state.todos.items,
    (todos) => todos.find(t => t.id === id)
  )

// In component:
const selectTodo5 = useMemo(() => makeSelectTodoById(5), [])
const todo = useAppSelector(selectTodo5)`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Redux Toolkit — Entity Adapter & RTK Query"
          description="createEntityAdapter normalizes state shape for CRUD operations. RTK Query is a powerful data fetching and caching solution built into Redux Toolkit."
          level="advanced"
          resources={[
            { label: 'createEntityAdapter', url: 'https://redux-toolkit.js.org/api/createEntityAdapter', type: 'docs' },
            { label: 'RTK Query Overview', url: 'https://redux-toolkit.js.org/rtk-query/overview', type: 'docs' },
            { label: 'RTK Query Tutorial', url: 'https://redux-toolkit.js.org/tutorials/rtk-query', type: 'article' },
            { label: 'RTK Query Playground', url: 'https://codesandbox.io/s/rtk-query-demo', type: 'playground' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Entity Adapter + RTK Query"
            code={`// ─ 1. createEntityAdapter — normalized CRUD ─
import { createEntityAdapter, createSlice } from '@reduxjs/toolkit'

interface Post { id: string; title: string; author: string }

const postsAdapter = createEntityAdapter<Post>({
  sortComparer: (a, b) => a.title.localeCompare(b.title),
})

const postsSlice = createSlice({
  name: 'posts',
  initialState: postsAdapter.getInitialState({ status: 'idle' }),
  reducers: {
    addPost:    postsAdapter.addOne,
    addPosts:   postsAdapter.addMany,
    updatePost: postsAdapter.updateOne,
    removePost: postsAdapter.removeOne,
    upsertPost: postsAdapter.upsertOne,
  },
})

// Auto-generated selectors:
export const { selectAll, selectById, selectIds } = postsAdapter.getSelectors(
  (state: RootState) => state.posts
)

// ─ 2. RTK Query — data fetching ─
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export const postsApi = createApi({
  reducerPath: 'postsApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Post'],
  endpoints: (builder) => ({
    getPosts: builder.query<Post[], void>({
      query: () => '/posts',
      providesTags: ['Post'],
    }),
    getPost: builder.query<Post, string>({
      query: (id) => \`/posts/\${id}\`,
      providesTags: (_, __, id) => [{ type: 'Post', id }],
    }),
    createPost: builder.mutation<Post, Partial<Post>>({
      query: (body) => ({ url: '/posts', method: 'POST', body }),
      invalidatesTags: ['Post'], // auto-refetch getPosts!
    }),
  }),
})

// Auto-generated hooks:
export const { useGetPostsQuery, useCreatePostMutation } = postsApi

// In component:
function PostsList() {
  const { data, isLoading, error } = useGetPostsQuery()
  const [createPost, { isLoading: isCreating }] = useCreatePostMutation()
  // ...
}`}
          />
        </ConceptCard>
      </div>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">🏪 Redux Resources</h3>
        <ResourceLinks links={[
          { label: 'Redux Toolkit Docs', url: 'https://redux-toolkit.js.org', type: 'docs' },
          { label: 'Redux Essentials Tutorial', url: 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts', type: 'article' },
          { label: 'RTK Query Guide', url: 'https://redux-toolkit.js.org/rtk-query/overview', type: 'docs' },
          { label: 'Redux Playground', url: 'https://codesandbox.io/s/react-redux-toolkit', type: 'playground' },
          { label: 'Redux DevTools Extension', url: 'https://chrome.google.com/webstore/detail/redux-devtools', type: 'article' },
          { label: 'Redux Toolkit GitHub', url: 'https://github.com/reduxjs/redux-toolkit', type: 'github' },
          { label: 'Reselect Docs', url: 'https://reselect.js.org', type: 'docs' },
        ]} />
      </div>
    </PageWrapper>
  )
}
