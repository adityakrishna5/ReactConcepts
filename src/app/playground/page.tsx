'use client'

import { useState } from 'react'
import { LiveCodeEditor } from '@/components/LiveCodeEditor'
import { motion as _motion, AnimatePresence as _AnimatePresence } from 'framer-motion'
import { useForm as _useForm } from 'react-hook-form'
import { zodResolver as _zodResolver } from '@hookform/resolvers/zod'
import { z as _z } from 'zod'

// ─── Playground examples ─────────────────────────────────────────────────────

const examples: Record<string, { title: string; description: string; code: string; extraScope?: Record<string, unknown> }[]> = {
  'useState & Events': [
    {
      title: 'Counter',
      description: 'Basic useState with increment/decrement',
      code: `function Counter() {
  const [count, setCount] = useState(0)
  const color = count > 0 ? '#4ade80' : count < 0 ? '#f87171' : '#94a3b8'
  return (
    <div style={{ textAlign: 'center', padding: 24, fontFamily: 'sans-serif' }}>
      <div style={{ fontSize: 64, fontWeight: 'bold', color, transition: 'color 0.2s' }}>
        {count}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
        <button onClick={() => setCount(c => c - 1)}
          style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: '#ef4444', color: 'white', cursor: 'pointer', fontSize: 18 }}>
          –
        </button>
        <button onClick={() => setCount(0)}
          style={{ padding: '8px 20px', borderRadius: 8, border: '1px solid #4b5563', background: 'transparent', color: '#9ca3af', cursor: 'pointer' }}>
          Reset
        </button>
        <button onClick={() => setCount(c => c + 1)}
          style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: '#22c55e', color: 'white', cursor: 'pointer', fontSize: 18 }}>
          +
        </button>
      </div>
    </div>
  )
}
render(<Counter />)`,
    },
    {
      title: 'Toggle & Conditional Render',
      description: 'Boolean state + conditional rendering patterns',
      code: `function App() {
  const [on, setOn] = useState(false)
  const [count, setCount] = useState(0)

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif', color: '#e2e8f0' }}>
      <div style={{ marginBottom: 16 }}>
        <button
          onClick={() => setOn(v => !v)}
          style={{
            padding: '10px 24px', borderRadius: 24, border: 'none', cursor: 'pointer',
            background: on ? '#7c3aed' : '#374151', color: 'white', fontSize: 14,
            transition: 'background 0.2s',
          }}>
          {on ? '🟣 ON' : '⚫ OFF'}
        </button>
      </div>

      {on && (
        <div style={{ padding: 16, borderRadius: 12, background: '#1e1b4b', border: '1px solid #4c1d95' }}>
          <p style={{ margin: '0 0 8px', color: '#a78bfa' }}>Panel is visible!</p>
          <button onClick={() => setCount(c => c + 1)}
            style={{ padding: '6px 14px', borderRadius: 6, border: 'none', background: '#7c3aed', color: 'white', cursor: 'pointer' }}>
            Clicked {count} times
          </button>
        </div>
      )}
    </div>
  )
}
render(<App />)`,
    },
    {
      title: 'Controlled Input',
      description: 'Two-way binding with a controlled input',
      code: `function TextInput() {
  const [text, setText] = useState('')
  const words = text.trim() ? text.trim().split(/\\s+/).length : 0

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Start typing..."
        rows={4}
        style={{
          width: '100%', padding: '10px 12px', borderRadius: 10,
          border: '2px solid #374151', background: '#111827',
          color: '#e2e8f0', fontSize: 14, resize: 'vertical', outline: 'none',
          boxSizing: 'border-box',
        }}
        onFocus={e => e.target.style.borderColor = '#7c3aed'}
        onBlur={e => e.target.style.borderColor = '#374151'}
      />
      <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 12, color: '#9ca3af' }}>
        <span>{text.length} chars</span>
        <span>{words} words</span>
        <span style={{ marginLeft: 'auto', color: text.length > 100 ? '#f87171' : '#6b7280' }}>
          {100 - text.length} remaining
        </span>
      </div>
      {text && (
        <div style={{ marginTop: 12, padding: 12, borderRadius: 8, background: '#0f172a', border: '1px solid #1e293b' }}>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: 12 }}>Preview:</p>
          <p style={{ margin: '4px 0 0', color: '#e2e8f0', fontSize: 14 }}>{text}</p>
        </div>
      )}
    </div>
  )
}
render(<TextInput />)`,
    },
  ],

  'useEffect & Lifecycle': [
    {
      title: 'Timer',
      description: 'useEffect with setInterval + cleanup',
      code: `function Timer() {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(id) // cleanup!
  }, [running])

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div style={{ textAlign: 'center', padding: 24, fontFamily: 'monospace', color: '#e2e8f0' }}>
      <div style={{ fontSize: 52, fontWeight: 'bold', letterSpacing: 4, color: running ? '#4ade80' : '#94a3b8' }}>
        {mm}:{ss}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
        <button onClick={() => setRunning(r => !r)}
          style={{ padding: '8px 24px', borderRadius: 8, border: 'none', cursor: 'pointer',
                   background: running ? '#ef4444' : '#22c55e', color: 'white', fontSize: 14 }}>
          {running ? 'Pause' : 'Start'}
        </button>
        <button onClick={() => { setRunning(false); setSeconds(0) }}
          style={{ padding: '8px 24px', borderRadius: 8, border: '1px solid #374151',
                   background: 'transparent', color: '#9ca3af', cursor: 'pointer', fontSize: 14 }}>
          Reset
        </button>
      </div>
    </div>
  )
}
render(<Timer />)`,
    },
    {
      title: 'Debounced Search',
      description: 'useEffect as a debounce with cleanup',
      code: `const fakeData = [
  'React', 'Redux', 'Router', 'Remix', 'Recoil',
  'Zustand', 'Zod', 'Zeros', 'Zen',
  'Next.js', 'Nuxt', 'Node',
  'TanStack Query', 'TypeScript', 'Tailwind',
]

function Search() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!query.trim()) { setResults([]); setLoading(false); return }
    setLoading(true)
    const timer = setTimeout(() => {
      setResults(
        fakeData.filter(d => d.toLowerCase().includes(query.toLowerCase()))
      )
      setLoading(false)
    }, 400) // 400ms debounce
    return () => clearTimeout(timer) // cancel previous timer
  }, [query])

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <input value={query} onChange={e => setQuery(e.target.value)}
        placeholder="Search (debounced 400ms)..."
        style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '2px solid #374151',
                 background: '#111827', color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
      <div style={{ marginTop: 8, minHeight: 40 }}>
        {loading && <p style={{ color: '#94a3b8', fontSize: 13 }}>Searching…</p>}
        {!loading && results.map(r => (
          <div key={r} style={{ padding: '6px 10px', marginBottom: 4, borderRadius: 6,
                                background: '#1e293b', color: '#7dd3fc', fontSize: 13 }}>
            {r}
          </div>
        ))}
        {!loading && query && results.length === 0 && (
          <p style={{ color: '#6b7280', fontSize: 13 }}>No results for "{query}"</p>
        )}
      </div>
    </div>
  )
}
render(<Search />)`,
    },
  ],

  useReducer: [
    {
      title: 'Todo List',
      description: 'Full todo app with useReducer',
      code: `const initialState = {
  todos: [
    { id: 1, text: 'Learn useReducer', done: true  },
    { id: 2, text: 'Build a todo app', done: false },
  ],
  filter: 'all', // 'all' | 'active' | 'done'
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return { ...state, todos: [...state.todos, { id: Date.now(), text: action.text, done: false }] }
    case 'TOGGLE':
      return { ...state, todos: state.todos.map(t => t.id === action.id ? { ...t, done: !t.done } : t) }
    case 'DELETE':
      return { ...state, todos: state.todos.filter(t => t.id !== action.id) }
    case 'FILTER':
      return { ...state, filter: action.filter }
    default:
      return state
  }
}

function TodoApp() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [input, setInput] = useState('')

  const add = () => {
    if (!input.trim()) return
    dispatch({ type: 'ADD', text: input.trim() })
    setInput('')
  }

  const visible = state.todos.filter(t =>
    state.filter === 'all'    ? true :
    state.filter === 'active' ? !t.done :
    t.done
  )

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif', maxWidth: 340, margin: '0 auto' }}>
      <h3 style={{ color: '#e2e8f0', margin: '0 0 12px', fontSize: 16 }}>
        Todo ({state.todos.filter(t => !t.done).length} left)
      </h3>
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="New todo..."
          style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1px solid #374151',
                   background: '#1e293b', color: '#e2e8f0', fontSize: 13, outline: 'none' }} />
        <button onClick={add}
          style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#7c3aed', color: 'white', cursor: 'pointer' }}>
          Add
        </button>
      </div>
      <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
        {['all', 'active', 'done'].map(f => (
          <button key={f} onClick={() => dispatch({ type: 'FILTER', filter: f })}
            style={{ padding: '4px 10px', borderRadius: 6, border: 'none', fontSize: 12, cursor: 'pointer',
                     background: state.filter === f ? '#7c3aed' : '#374151',
                     color: state.filter === f ? 'white' : '#9ca3af' }}>
            {f}
          </button>
        ))}
      </div>
      <div style={{ space: 4 }}>
        {visible.map(todo => (
          <div key={todo.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px',
               marginBottom: 4, borderRadius: 8, background: '#0f172a', border: '1px solid #1e293b' }}>
            <input type="checkbox" checked={todo.done}
              onChange={() => dispatch({ type: 'TOGGLE', id: todo.id })}
              style={{ accentColor: '#7c3aed', cursor: 'pointer' }} />
            <span style={{ flex: 1, fontSize: 13, color: todo.done ? '#6b7280' : '#e2e8f0',
                           textDecoration: todo.done ? 'line-through' : 'none' }}>
              {todo.text}
            </span>
            <button onClick={() => dispatch({ type: 'DELETE', id: todo.id })}
              style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 13 }}>
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
render(<TodoApp />)`,
    },
  ],

  'Custom Hooks': [
    {
      title: 'useLocalStorage',
      description: 'Persist state to localStorage with a custom hook',
      code: `function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : defaultValue
    } catch { return defaultValue }
  })

  const set = (v) => {
    setValue(v)
    localStorage.setItem(key, JSON.stringify(v))
  }

  return [value, set]
}

function App() {
  const [name, setName] = useLocalStorage('playground-name', '')
  const [theme, setTheme] = useLocalStorage('playground-theme', 'dark')

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <h4 style={{ color: '#94a3b8', fontSize: 13, marginBottom: 12 }}>Persisted to localStorage — refresh page!</h4>
      <div style={{ marginBottom: 10 }}>
        <label style={{ display: 'block', color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>Your name</label>
        <input value={name} onChange={e => setName(e.target.value)}
          placeholder="Type something — it persists!"
          style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #374151',
                   background: '#1e293b', color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
      </div>
      <div>
        <label style={{ display: 'block', color: '#94a3b8', fontSize: 12, marginBottom: 4 }}>Theme</label>
        <div style={{ display: 'flex', gap: 6 }}>
          {['dark', 'light', 'purple'].map(t => (
            <button key={t} onClick={() => setTheme(t)}
              style={{ padding: '6px 14px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 12,
                       background: theme === t ? '#7c3aed' : '#374151', color: 'white' }}>
              {t}
            </button>
          ))}
        </div>
      </div>
      {name && (
        <div style={{ marginTop: 12, padding: 12, borderRadius: 8, background: '#1e1b4b', border: '1px solid #4c1d95' }}>
          <p style={{ margin: 0, color: '#a78bfa' }}>Hello, {name}! Theme: {theme}</p>
        </div>
      )}
    </div>
  )
}
render(<App />)`,
    },
    {
      title: 'useDebounce',
      description: 'Debounce any value with a reusable hook',
      code: `function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}

function App() {
  const [input, setInput] = useState('hello')
  const debounced = useDebounce(input, 500)

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <input value={input} onChange={e => setInput(e.target.value)}
        style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '2px solid #374151',
                 background: '#111827', color: '#e2e8f0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
        placeholder="Type quickly..." />
      <div style={{ display: 'flex', gap: 20, marginTop: 12, fontSize: 13 }}>
        <div style={{ padding: '8px 14px', borderRadius: 8, background: '#1e293b' }}>
          <span style={{ color: '#f87171' }}>Live:</span>
          <span style={{ color: '#e2e8f0', marginLeft: 6 }}>{input || '(empty)'}</span>
        </div>
        <div style={{ padding: '8px 14px', borderRadius: 8, background: '#1e293b' }}>
          <span style={{ color: '#4ade80' }}>Debounced:</span>
          <span style={{ color: '#e2e8f0', marginLeft: 6 }}>{debounced || '(empty)'}</span>
        </div>
      </div>
      <p style={{ color: '#6b7280', fontSize: 12, marginTop: 8 }}>
        The green value only updates 500ms after you stop typing.
      </p>
    </div>
  )
}
render(<App />)`,
    },
  ],

  'useRef & DOM': [
    {
      title: 'Focus & Scroll',
      description: 'DOM manipulation with useRef',
      code: `function RefDemo() {
  const inputRef = useRef(null)
  const boxRef   = useRef(null)
  const countRef = useRef(0)  // no re-render
  const [, forceRender] = useState(0)

  countRef.current++

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif', color: '#e2e8f0', spaceY: 12 }}>
      <p style={{ color: '#94a3b8', fontSize: 12, marginBottom: 12 }}>
        Render count (useRef, non-reactive): <strong style={{ color: '#e2e8f0' }}>{countRef.current}</strong>
      </p>

      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        <input ref={inputRef} defaultValue="Edit me!"
          style={{ flex: 1, padding: '8px 12px', borderRadius: 8, border: '1px solid #374151',
                   background: '#1e293b', color: '#e2e8f0', fontSize: 13, outline: 'none' }} />
        <button onClick={() => inputRef.current?.focus()}
          style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#7c3aed', color: 'white', cursor: 'pointer', fontSize: 12 }}>
          Focus
        </button>
        <button onClick={() => inputRef.current?.select()}
          style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: '#0284c7', color: 'white', cursor: 'pointer', fontSize: 12 }}>
          Select all
        </button>
      </div>

      <button onClick={() => { forceRender(n => n + 1) }}
        style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #374151',
                 background: 'transparent', color: '#9ca3af', cursor: 'pointer', fontSize: 12 }}>
        Force re-render (to see count go up)
      </button>

      <div ref={boxRef} style={{ marginTop: 12, padding: 10, borderRadius: 8,
           background: '#0f172a', border: '1px solid #1e293b', fontSize: 12, color: '#94a3b8' }}>
        This box is referenced by boxRef. offsetHeight: {boxRef.current?.offsetHeight ?? 'not measured yet'}px
      </div>
    </div>
  )
}
render(<RefDemo />)`,
    },
  ],

  useMemo: [
    {
      title: 'Expensive Computation',
      description: 'Memoize heavy work; only recompute when deps change',
      code: `function isPrime(n) {
  if (n < 2) return false
  for (let i = 2, s = Math.sqrt(n); i <= s; i++)
    if (n % i === 0) return false
  return true
}

function PrimeFinder() {
  const [limit, setLimit] = useState(1000)
  const [color, setColor] = useState('#7c3aed')
  const [renders, setRenders] = useState(0)

  // useMemo: only recomputes when \`limit\` changes
  const primes = useMemo(() => {
    const result = []
    for (let i = 2; i <= limit; i++) if (isPrime(i)) result.push(i)
    return result
  }, [limit])

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif', color: '#e2e8f0' }}>
      <div style={{ marginBottom: 12 }}>
        <label style={{ color: '#94a3b8', fontSize: 12 }}>Limit: {limit}</label>
        <input type="range" min={100} max={5000} step={100}
          value={limit} onChange={e => { setLimit(+e.target.value); setRenders(r => r + 1) }}
          style={{ display: 'block', width: '100%', marginTop: 4, accentColor: '#7c3aed' }} />
      </div>
      <div style={{ marginBottom: 12 }}>
        <label style={{ color: '#94a3b8', fontSize: 12 }}>Change color (no recompute): </label>
        <input type="color" value={color}
          onChange={e => { setColor(e.target.value); setRenders(r => r + 1) }}
          style={{ marginLeft: 6, cursor: 'pointer' }} />
      </div>
      <div style={{ padding: 12, borderRadius: 10, background: '#0f172a', border: '1px solid #1e293b' }}>
        <p style={{ margin: '0 0 6px', color, fontSize: 13 }}>
          Found <strong>{primes.length}</strong> primes up to {limit}
        </p>
        <p style={{ margin: 0, color: '#6b7280', fontSize: 11 }}>
          {primes.slice(-6).join(', ')}…
        </p>
      </div>
      <p style={{ marginTop: 8, color: '#6b7280', fontSize: 11 }}>
        Renders: {renders} — primes only recompute when limit changes.
      </p>
    </div>
  )
}
render(<PrimeFinder />)`,
    },
  ],

  'Context & State': [
    {
      title: 'Theme Context',
      description: 'createContext + useContext for global state without props',
      code: `const ThemeCtx = createContext({ mode: 'dark', toggle: () => {} })

function ThemeProvider({ children }) {
  const [mode, setMode] = useState('dark')
  return (
    <ThemeCtx.Provider value={{ mode, toggle: () => setMode(m => m === 'dark' ? 'light' : 'dark') }}>
      {children}
    </ThemeCtx.Provider>
  )
}

function Toolbar() {
  const { mode, toggle } = useContext(ThemeCtx)
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
      <span style={{ fontSize: 12, color: '#9ca3af' }}>Theme: <strong>{mode}</strong></span>
      <button onClick={toggle}
        style={{ padding: '4px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
                 background: mode === 'dark' ? '#6d28d9' : '#f59e0b', color: 'white', fontSize: 12 }}>
        Switch to {mode === 'dark' ? 'light' : 'dark'}
      </button>
    </div>
  )
}

function Card({ title }) {
  const { mode } = useContext(ThemeCtx)
  const isDark = mode === 'dark'
  return (
    <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 6,
                  background: isDark ? '#1e293b' : '#f1f5f9',
                  border: \`1px solid \${isDark ? '#334155' : '#e2e8f0'}\`,
                  color: isDark ? '#e2e8f0' : '#1e293b', fontSize: 13, transition: 'all 0.2s' }}>
      {title}
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
        <Toolbar />
        <Card title="No prop drilling needed!" />
        <Card title="Context consumed anywhere in tree" />
        <Card title="One toggle updates all consumers" />
      </div>
    </ThemeProvider>
  )
}
render(<App />)`,
    },
  ],
}

// ─── Category icons ───────────────────────────────────────────────────────────
const catIcons: Record<string, string> = {
  'useState & Events':   '🎛',
  'useEffect & Lifecycle': '⏱',
  'useReducer':          '⚙️',
  'Custom Hooks':        '🪝',
  'useRef & DOM':        '🎯',
  'useMemo':             '🧠',
  'Context & State':     '🌐',
}

// ─── Main page ───────────────────────────────────────────────────────────────
export default function PlaygroundPage() {
  const categories = Object.keys(examples)
  const [cat, setCat]     = useState(categories[0])
  const [exIdx, setExIdx] = useState(0)

  const catExamples = examples[cat]
  const current = catExamples[Math.min(exIdx, catExamples.length - 1)]

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">🛝</span>
            <div>
              <h1 className="text-3xl font-bold text-white">Live Playground</h1>
              <p className="text-gray-400 text-sm">Edit code directly and see results instantly</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-700/40 px-2 py-0.5 rounded font-mono">LIVE EDIT</span>
            <span className="text-xs text-gray-500">All React hooks available by default — no imports needed</span>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="col-span-12 lg:col-span-3">
            <div className="bg-gray-900/60 border border-gray-700/40 rounded-xl p-3 sticky top-24">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-1">Categories</p>
              <div className="space-y-1">
                {categories.map(c => (
                  <button key={c} onClick={() => { setCat(c); setExIdx(0) }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2
                      ${cat === c
                        ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-700/40'
                        : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60'}`}>
                    <span>{catIcons[c]}</span>
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main area */}
          <div className="col-span-12 lg:col-span-9">
            {/* Example picker */}
            {catExamples.length > 1 && (
              <div className="flex gap-2 mb-4">
                {catExamples.map((ex, i) => (
                  <button key={i} onClick={() => setExIdx(i)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-colors
                      ${exIdx === i
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
                    {ex.title}
                  </button>
                ))}
              </div>
            )}

            {/* Info */}
            <div className="mb-3">
              <h2 className="text-lg font-bold text-white">{current.title}</h2>
              <p className="text-sm text-gray-400">{current.description}</p>
            </div>

            {/* Live editor */}
            <LiveCodeEditor
              key={`${cat}-${exIdx}`}
              code={current.code}
              title={current.title}
              height={420}
            />

            {/* Tip */}
            <div className="mt-4 bg-blue-900/20 border border-blue-700/30 rounded-xl p-4">
              <p className="text-blue-300 text-xs font-semibold mb-1">💡 Available in scope (no imports needed)</p>
              <p className="text-blue-200/70 text-xs font-mono">
                useState · useEffect · useRef · useMemo · useCallback · useReducer ·
                useContext · createContext · useId · useTransition · useDeferredValue
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
