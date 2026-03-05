'use client'

import { createContext, useContext, useReducer, useState, useCallback, ReactNode } from 'react'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, WarningBox, Tabs, ResourceLinks } from '@/components/ui'

// ─── Theme Context Demo ──────────────────────────────────────────────────────
const ThemeContext = createContext<{ theme: string; toggle: () => void } | null>(null)

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const toggle = useCallback(() => setTheme(t => t === 'dark' ? 'light' : 'dark'), [])
  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider')
  return ctx
}

function ThemedButton() {
  const { theme, toggle } = useTheme()
  return (
    <button
      onClick={toggle}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        theme === 'dark'
          ? 'bg-gray-800 text-white hover:bg-gray-700'
          : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
      }`}
    >
      {theme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'} (click to toggle)
    </button>
  )
}

function ThemeContextDemo() {
  return (
    <ThemeProvider>
      <div className="space-y-3">
        <p className="text-xs text-gray-400">Button reads theme from Context (no prop drilling):</p>
        <ThemedButton />
        <ThemedButton />
        <ThemedButton />
      </div>
    </ThemeProvider>
  )
}

// ─── Context + useReducer (mini Redux) ───────────────────────────────────────
interface CartItem { id: string; name: string; price: number; qty: number }
type CartAction =
  | { type: 'ADD'; item: Omit<CartItem, 'qty'> }
  | { type: 'REMOVE'; id: string }
  | { type: 'CLEAR' }

interface CartContextValue {
  items: CartItem[]
  dispatch: React.Dispatch<CartAction>
  total: number
}

const CartContext = createContext<CartContextValue | null>(null)

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'ADD': {
      const existing = state.find(i => i.id === action.item.id)
      if (existing) return state.map(i => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i)
      return [...state, { ...action.item, qty: 1 }]
    }
    case 'REMOVE': return state.filter(i => i.id !== action.id)
    case 'CLEAR': return []
    default: return state
  }
}

function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, [])
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  return <CartContext.Provider value={{ items, dispatch, total }}>{children}</CartContext.Provider>
}

const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}

const PRODUCTS = [
  { id: '1', name: 'React Book', price: 29 },
  { id: '2', name: 'TypeScript Course', price: 49 },
  { id: '3', name: 'Next.js Pro', price: 39 },
]

function ProductList() {
  const { dispatch } = useCart()
  return (
    <div className="space-y-2">
      {PRODUCTS.map(p => (
        <div key={p.id} className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2">
          <span className="text-sm text-white">{p.name}</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">${p.price}</span>
            <button
              onClick={() => dispatch({ type: 'ADD', item: p })}
              className="text-xs bg-blue-600/20 text-blue-400 border border-blue-800/50 px-2 py-0.5 rounded hover:bg-blue-600/30 transition-colors"
            >
              Add
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function CartSummary() {
  const { items, dispatch, total } = useCart()
  return (
    <div className="bg-gray-800 rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-white">Cart ({items.length} items)</span>
        <span className="text-sm text-green-400">${total}</span>
      </div>
      {items.map(item => (
        <div key={item.id} className="flex items-center justify-between text-xs text-gray-400">
          <span>{item.name} ×{item.qty}</span>
          <button onClick={() => dispatch({ type: 'REMOVE', id: item.id })} className="text-red-400 hover:text-red-300">✕</button>
        </div>
      ))}
      {items.length > 0 && (
        <button onClick={() => dispatch({ type: 'CLEAR' })} className="text-xs text-gray-500 hover:text-gray-400 mt-1">Clear cart</button>
      )}
    </div>
  )
}

function ContextReducerDemo() {
  return (
    <CartProvider>
      <div className="grid grid-cols-2 gap-3">
        <ProductList />
        <CartSummary />
      </div>
    </CartProvider>
  )
}

// ─── Edit code snippets ──────────────────────────────────────────────────────

const themeContextEditCode = `const ThemeCtx = createContext({ theme: 'dark', toggle: () => {} })

function ThemedButton() {
  const { theme, toggle } = useContext(ThemeCtx)
  return (
    <button
      onClick={toggle}
      style={{
        padding:'8px 16px',borderRadius:8,border:'none',cursor:'pointer',fontWeight:500,fontSize:13,
        background: theme === 'dark' ? '#1f2937' : '#e5e7eb',
        color: theme === 'dark' ? 'white' : '#111827',
        transition:'all 0.2s'
      }}
    >
      {theme === 'dark' ? 'Dark Mode' : 'Light Mode'} — click to toggle
    </button>
  )
}

function App() {
  const [theme, setTheme] = useState('dark')
  const toggle = () => setTheme(t => t === 'dark' ? 'light' : 'dark')
  return (
    <ThemeCtx.Provider value={{ theme, toggle }}>
      <div style={{
        padding:16,background: theme === 'dark' ? '#111827' : '#f9fafb',
        borderRadius:12,minHeight:120,display:'flex',flexDirection:'column',gap:8,transition:'all 0.3s'
      }}>
        <p style={{color: theme === 'dark' ? '#9ca3af' : '#6b7280',fontSize:12,margin:0}}>
          All 3 buttons read from one Context — no prop drilling:
        </p>
        <ThemedButton />
        <ThemedButton />
        <ThemedButton />
      </div>
    </ThemeCtx.Provider>
  )
}
render(<App />)`

const contextReducerEditCode = `const CartCtx = createContext({ items: [], dispatch: () => {} })

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      const existing = state.find(i => i.id === action.item.id)
      if (existing) return state.map(i => i.id === action.item.id ? {...i, qty: i.qty + 1} : i)
      return [...state, { ...action.item, qty: 1 }]
    case 'REMOVE':
      return state.filter(i => i.id !== action.id)
    default: return state
  }
}

const products = [
  { id: 1, name: 'React Course', price: 49 },
  { id: 2, name: 'TypeScript Book', price: 29 },
  { id: 3, name: 'VS Code Theme', price: 9 },
]

function ProductRow({ product }) {
  const { dispatch } = useContext(CartCtx)
  return (
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#1f2937',borderRadius:8,padding:'8px 12px',marginBottom:6}}>
      <span style={{color:'white',fontSize:13}}>{product.name}</span>
      <div style={{display:'flex',alignItems:'center',gap:8}}>
        <span style={{color:'#9ca3af',fontSize:12}}>\${product.price}</span>
        <button onClick={() => dispatch({ type: 'ADD', item: product })} style={{background:'#2563eb',border:'none',borderRadius:6,color:'white',padding:'2px 10px',cursor:'pointer',fontSize:12}}>Add</button>
      </div>
    </div>
  )
}

function CartSummary() {
  const { items, dispatch } = useContext(CartCtx)
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  return (
    <div style={{background:'#111827',borderRadius:8,padding:12,marginTop:8}}>
      {items.length === 0
        ? <p style={{color:'#4b5563',fontSize:12,margin:0}}>Cart is empty</p>
        : items.map(item => (
            <div key={item.id} style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
              <span style={{color:'#d1d5db',fontSize:12}}>{item.name} x{item.qty}</span>
              <button onClick={() => dispatch({ type: 'REMOVE', id: item.id })} style={{background:'none',border:'none',color:'#ef4444',cursor:'pointer',fontSize:11}}>remove</button>
            </div>
          ))
      }
      {items.length > 0 && <p style={{color:'#4ade80',fontWeight:600,fontSize:13,marginTop:6,margin:0}}>Total: \${total}</p>}
    </div>
  )
}

function App() {
  const [cart, dispatch] = useReducer(cartReducer, [])
  return (
    <CartCtx.Provider value={{ items: cart, dispatch }}>
      <div style={{padding:12}}>
        {products.map(p => <ProductRow key={p.id} product={p} />)}
        <CartSummary />
      </div>
    </CartCtx.Provider>
  )
}
render(<App />)`

export default function ContextPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🌐"
        title="Context & useReducer"
        subtitle="Share state across the component tree without prop drilling"
        level="Intermediate"
      />

      <InfoBox title="When to use Context">
        Context is for <strong>global, infrequently-updated data</strong>: user auth, theme, language, permissions.
        For frequently-updated state (every keystroke), Context causes performance issues — use Zustand or Redux instead.
      </InfoBox>

      <div className="space-y-4">
        <ConceptCard
          title="createContext & useContext — Avoid Prop Drilling"
          description="Context provides a way to pass data through the component tree without having to pass props down manually at every level."
          level="intermediate"
          resources={[
            { label: 'createContext API', url: 'https://react.dev/reference/react/createContext', type: 'docs' },
            { label: 'useContext API', url: 'https://react.dev/reference/react/useContext', type: 'docs' },
            { label: 'Context Playground', url: 'https://codesandbox.io/s/react-context', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Theme Context" editCode={themeContextEditCode}><ThemeContextDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Context — Full Pattern (TypeScript)"
                    code={`// ─ 1. Create typed context ─
interface ThemeContextValue {
  theme: 'light' | 'dark'
  toggle: () => void
}

// null default + type guard in hook
const ThemeContext = createContext<ThemeContextValue | null>(null)

// ─ 2. Provider ─
function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  
  // Memoize to avoid context re-renders when parent re-renders
  const toggle = useCallback(() => setTheme(t => t === 'dark' ? 'light' : 'dark'), [])
  const value  = useMemo(() => ({ theme, toggle }), [theme, toggle])
  
  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

// ─ 3. Custom hook (enforces usage within provider) ─
function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}

// ─ 4. Consume anywhere in the tree ─
function Navbar() {
  const { theme, toggle } = useTheme() // no props needed!
  return <button onClick={toggle}>{theme}</button>
}

// ─ 5. Wrap app at appropriate level ─
<ThemeProvider>
  <App /> {/* All descendants can use useTheme() */}
</ThemeProvider>`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Context + useReducer — Mini Redux Pattern"
          description="Combine Context (for global access) with useReducer (for complex state transitions) to build a scalable state system without external libraries."
          level="intermediate"
          resources={[
            { label: 'Scaling with Reducer + Context', url: 'https://react.dev/learn/scaling-up-with-reducer-and-context', type: 'docs' },
            { label: 'Hands-on Tutorial', url: 'https://kentcdodds.com/blog/application-state-management-with-react', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Cart with Context + useReducer" editCode={contextReducerEditCode}><ContextReducerDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Context + useReducer — Mini Redux"
                    code={`// This pattern replaces simple Redux setups

type Action =
  | { type: 'ADD'; item: Item }
  | { type: 'REMOVE'; id: string }

const StoreContext = createContext<{
  state: State
  dispatch: Dispatch<Action>
} | null>(null)

// Reducer (pure function)
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'ADD':    return { ...state, items: [...state.items, action.item] }
    case 'REMOVE': return { ...state, items: state.items.filter(i => i.id !== action.id) }
    default:       return state
  }
}

// Provider
function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const value = useMemo(() => ({ state, dispatch }), [state]) // memoize!
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// Custom hook
const useStore = () => {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore requires StoreProvider')
  return ctx
}

// Component
function ItemList() {
  const { state, dispatch } = useStore()
  return state.items.map(item => (
    <div key={item.id}>
      {item.name}
      <button onClick={() => dispatch({ type: 'REMOVE', id: item.id })}>✕</button>
    </div>
  ))
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Context Performance Optimization"
          description="Context re-renders ALL consumers when value changes. Split contexts, memoize values, and use selectors to prevent costly re-renders."
          level="advanced"
          resources={[
            { label: 'Context vs Redux', url: 'https://react.dev/learn/managing-state', type: 'docs' },
            { label: 'Context Performance', url: 'https://blog.axlight.com/posts/4-options-to-prevent-extra-rerenders-with-react-context/', type: 'article' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Context Performance Tips"
            code={`// ❌ Problem: entire tree re-renders on any state change
const AppContext = createContext<{ user: User; cart: Cart; theme: string } | null>(null)

// ✅ Solution 1: Split into multiple focused contexts
const UserContext  = createContext<User | null>(null)
const CartContext  = createContext<CartValue | null>(null)
const ThemeContext = createContext<ThemeValue | null>(null)

// ✅ Solution 2: Memoize the context value
function Provider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(...)
  const [cart, setCart] = useState<Cart>(...)
  
  // Without memo: new object every render = all consumers re-render
  // With memo: only re-renders when user or cart changes
  const value = useMemo(() => ({ user, cart }), [user, cart])
  
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// ✅ Solution 3: Separate state from dispatch contexts
// Dispatch is stable (useReducer guarantees it), state changes
const DispatchContext = createContext<Dispatch<Action> | null>(null)
const StateContext    = createContext<State | null>(null)

// Components that only dispatch don't re-render when state changes!
function AddButton() {
  const dispatch = useContext(DispatchContext) // stable reference
  return <button onClick={() => dispatch({ type: 'ADD' })}>Add</button>
}

// ✅ Solution 4: use-context-selector (third-party)
// Subscribes to specific parts of context
import { createContext, useContextSelector } from 'use-context-selector'
const username = useContextSelector(UserContext, (u) => u.name) // only re-renders when name changes`}
          />
        </ConceptCard>
      </div>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">🌐 Context Resources</h3>
        <ResourceLinks links={[
          { label: 'React Context Docs', url: 'https://react.dev/reference/react/createContext', type: 'docs' },
          { label: 'Scaling with Reducer + Context', url: 'https://react.dev/learn/scaling-up-with-reducer-and-context', type: 'docs' },
          { label: 'Application State Management', url: 'https://kentcdodds.com/blog/application-state-management-with-react', type: 'article' },
          { label: 'Context Playground (CodeSandbox)', url: 'https://codesandbox.io/s/react-context-demo', type: 'playground' },
          { label: 'use-context-selector', url: 'https://github.com/dai-shi/use-context-selector', type: 'github' },
        ]} />
      </div>
    </PageWrapper>
  )
}
