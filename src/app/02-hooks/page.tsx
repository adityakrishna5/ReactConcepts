'use client'

import {
  useState, useEffect, useRef, useMemo, useCallback,
  useReducer, useId, useLayoutEffect, useImperativeHandle,
  forwardRef, useTransition, useDeferredValue
} from 'react'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, WarningBox, Tabs, ResourceLinks } from '@/components/ui'

// ─── useEffect Demo ──────────────────────────────────────────────────────────
function UseEffectDemo() {
  const [tick, setTick] = useState(0)
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0)
  const [search, setSearch] = useState('')
  const [result, setResult] = useState('')

  // Effect 1: document title
  useEffect(() => {
    document.title = `Tick: ${tick} — Hooks Demo`
    return () => { document.title = 'React Mastery Guide' }
  }, [tick])

  // Effect 2: resize listener (cleanup on unmount)
  useEffect(() => {
    const handler = () => setWindowWidth(window.innerWidth)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler) // cleanup!
  }, []) // empty deps = run once on mount

  // Effect 3: debounced search
  useEffect(() => {
    if (!search) { setResult(''); return }
    const timer = setTimeout(() => {
      setResult(`Searching for: "${search}"...`)
    }, 500)
    return () => clearTimeout(timer) // cancel on next keystroke
  }, [search])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => setTick(t => t + 1)} className="btn-primary text-sm py-1.5">
          Tick ({tick})
        </button>
        <span className="text-xs text-gray-400">updates document.title</span>
      </div>
      <div className="text-xs text-gray-400">Window width: <span className="text-white">{windowWidth}px</span> (resize to see)</div>
      <div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Type to debounce search..."
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
        />
        {result && <p className="text-green-400 text-xs mt-1">{result}</p>}
      </div>
    </div>
  )
}

// ─── useRef Demo ─────────────────────────────────────────────────────────────
function UseRefDemo() {
  const inputRef = useRef<HTMLInputElement>(null)
  const renderCount = useRef(0)
  const [text, setText] = useState('')
  
  renderCount.current++ // does NOT cause re-render

  const focusInput = () => inputRef.current?.focus()
  const selectAll = () => inputRef.current?.select()
  const clearInput = () => {
    if (inputRef.current) {
      inputRef.current.value = ''
      setText('')
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400">Render count (useRef, no re-render): <span className="text-white">{renderCount.current}</span></p>
      <input
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Controlled input with ref"
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
      />
      <div className="flex gap-2">
        <button onClick={focusInput} className="text-xs bg-blue-600/20 text-blue-400 border border-blue-800/50 px-3 py-1 rounded-lg hover:bg-blue-600/30 transition-colors">Focus</button>
        <button onClick={selectAll} className="text-xs bg-green-600/20 text-green-400 border border-green-800/50 px-3 py-1 rounded-lg hover:bg-green-600/30 transition-colors">Select All</button>
        <button onClick={clearInput} className="text-xs bg-red-600/20 text-red-400 border border-red-800/50 px-3 py-1 rounded-lg hover:bg-red-600/30 transition-colors">Clear</button>
      </div>
    </div>
  )
}

// ─── useMemo Demo ────────────────────────────────────────────────────────────
function UseMemoDemo() {
  const [list, setList] = useState<number[]>(() => 
    Array.from({ length: 1000 }, (_, i) => i + 1)
  )
  const [filter, setFilter] = useState('')
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  // ✅ Expensive computation memoized — only recomputes when list or filter changes
  const filteredList = useMemo(() => {
    const query = parseInt(filter)
    if (!filter || isNaN(query)) return list.slice(0, 10)
    return list.filter(n => n.toString().includes(filter)).slice(0, 10)
  }, [list, filter])

  const sum = useMemo(() => list.reduce((a, b) => a + b, 0), [list])

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400">
        List: {list.length} items | Sum: <span className="text-white">{sum.toLocaleString()}</span>
        <span className="ml-2 text-gray-600">(memoized)</span>
      </p>
      <input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter numbers..."
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
      />
      <div className="flex gap-1 flex-wrap">
        {filteredList.map(n => (
          <span key={n} className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded">{n}</span>
        ))}
      </div>
      <button
        onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
        className="text-xs text-gray-400 hover:text-gray-300"
      >
        Toggle theme: {theme} (filteredList not recomputed!)
      </button>
    </div>
  )
}

// ─── useCallback Demo ─────────────────────────────────────────────────────────
const ExpensiveChild = ({ onIncrement, label }: { onIncrement: () => void; label: string }) => {
  const renders = useRef(0)
  renders.current++
  return (
    <button
      onClick={onIncrement}
      className="text-xs bg-gray-800 border border-gray-700 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition-colors"
    >
      {label} (renders: {renders.current})
    </button>
  )
}
// In a real app, wrap with React.memo:
// const MemoedChild = React.memo(ExpensiveChild)

function UseCallbackDemo() {
  const [countA, setCountA] = useState(0)
  const [countB, setCountB] = useState(0)
  const [noise, setNoise] = useState(0) // unrelated state

  // Without useCallback — recreated on every render
  const incA_plain = () => setCountA(c => c + 1)

  // With useCallback — stable reference, only recreated if deps change
  const incB_cb = useCallback(() => setCountB(c => c + 1), [])

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400">
        Clicking &quot;noise&quot; causes re-render. Watch render counts:
      </p>
      <div className="flex gap-2 flex-wrap">
        <ExpensiveChild onIncrement={incA_plain} label={`No useCallback (A=${countA})`} />
        <ExpensiveChild onIncrement={incB_cb} label={`useCallback (B=${countB})`} />
        <button
          onClick={() => setNoise(n => n + 1)}
          className="text-xs bg-yellow-600/20 text-yellow-400 border border-yellow-800/50 px-3 py-1.5 rounded-lg hover:bg-yellow-600/30 transition-colors"
        >
          Noise ({noise}) — triggers re-render
        </button>
      </div>
      <p className="text-xs text-gray-500">
        Note: Without React.memo, both children rerender anyway. useCallback only helps when children are memoized.
      </p>
    </div>
  )
}

// ─── useReducer Demo ──────────────────────────────────────────────────────────
type CounterAction =
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'RESET' }
  | { type: 'SET'; payload: number }

interface CounterState { count: number; history: number[] }

function counterReducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case 'INCREMENT':
      return { count: state.count + 1, history: [...state.history, state.count + 1] }
    case 'DECREMENT':
      return { count: state.count - 1, history: [...state.history, state.count - 1] }
    case 'RESET':
      return { count: 0, history: [0] }
    case 'SET':
      return { count: action.payload, history: [...state.history, action.payload] }
    default:
      return state
  }
}

function UseReducerDemo() {
  const [state, dispatch] = useReducer(counterReducer, { count: 0, history: [0] })

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button onClick={() => dispatch({ type: 'DECREMENT' })} className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded-full text-white font-bold">-</button>
        <span className="text-2xl font-bold text-white w-12 text-center">{state.count}</span>
        <button onClick={() => dispatch({ type: 'INCREMENT' })} className="w-8 h-8 bg-blue-600 hover:bg-blue-500 rounded-full text-white font-bold">+</button>
        <button onClick={() => dispatch({ type: 'RESET' })} className="text-xs text-gray-500 hover:text-gray-400">reset</button>
        <button onClick={() => dispatch({ type: 'SET', payload: 42 })} className="text-xs text-gray-500 hover:text-gray-400">set 42</button>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">History:</p>
        <div className="flex gap-1 flex-wrap">
          {state.history.map((h, i) => (
            <span key={i} className={`text-xs px-2 py-0.5 rounded ${i === state.history.length - 1 ? 'bg-blue-600/30 text-blue-400' : 'bg-gray-800 text-gray-500'}`}>{h}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Custom Hook Demo ─────────────────────────────────────────────────────────
function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch { return initialValue }
  })

  const setStoredValue = useCallback((val: T | ((prev: T) => T)) => {
    setValue(prev => {
      const next = typeof val === 'function' ? (val as (p: T) => T)(prev) : val
      window.localStorage.setItem(key, JSON.stringify(next))
      return next
    })
  }, [key])

  return [value, setStoredValue] as const
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetch(url)
      .then(r => r.json())
      .then(d => { if (!cancelled) setData(d) })
      .catch(e => { if (!cancelled) setError(e.message) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [url])

  return { data, loading, error }
}

function CustomHookDemo() {
  const [stored, setStored] = useLocalStorage('demo-name', 'React')
  const [input, setInput] = useState('')
  const debounced = useDebounce(input, 400)
  const { data, loading } = useFetch<{ id: number; title: string }>('https://jsonplaceholder.typicode.com/todos/1')

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-gray-500 mb-1">useLocalStorage (persists in localStorage):</p>
        <div className="flex gap-2">
          <input
            value={stored}
            onChange={(e) => setStored(e.target.value)}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
          />
          <button onClick={() => setStored('React')} className="text-xs text-gray-500 hover:text-gray-400">reset</button>
        </div>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">useDebounce (400ms delay):</p>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type here..."
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500"
        />
        <p className="text-xs text-gray-400 mt-1">Debounced: <span className="text-white">{debounced || '(empty)'}</span></p>
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">useFetch:</p>
        {loading && <p className="text-xs text-blue-400">Loading...</p>}
        {data && <p className="text-xs text-green-400 font-mono">{JSON.stringify(data)}</p>}
      </div>
    </div>
  )
}

// ─── useTransition Demo ───────────────────────────────────────────────────────
function UseTransitionDemo() {
  const [input, setInput] = useState('')
  const [list, setList] = useState<string[]>([])
  const [isPending, startTransition] = useTransition()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value)
    // Mark expensive state update as non-urgent
    startTransition(() => {
      const arr = Array.from({ length: 5000 }, (_, i) => `${e.target.value} item ${i + 1}`)
      setList(arr)
    })
  }

  return (
    <div className="space-y-3">
      <input
        value={input}
        onChange={handleChange}
        placeholder="Type to generate 5000 items..."
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
      />
      {isPending && <p className="text-xs text-yellow-400">⏳ Rendering list...</p>}
      <p className="text-xs text-gray-400">Showing {Math.min(list.length, 5)} of {list.length} items</p>
      <div className="space-y-1">
        {list.slice(0, 5).map((item, i) => (
          <p key={i} className="text-xs text-gray-400 truncate">{item}</p>
        ))}
      </div>
    </div>
  )
}

// ─── Edit code snippets (react-live, plain JS, must end with render(<.../>)) ──

const useEffectEditCode = `function App() {
  const [count, setCount] = useState(0)
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')

  useEffect(() => {
    document.title = 'Count: ' + count
    return () => { document.title = 'React Learning Guide' }
  }, [count])

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 500)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16,padding:16}}>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <button
          onClick={() => setCount(c => c - 1)}
          style={{width:32,height:32,borderRadius:'50%',background:'#374151',border:'none',color:'white',fontSize:18,cursor:'pointer'}}
        >-</button>
        <span style={{color:'white',fontSize:20,fontWeight:'bold',minWidth:40,textAlign:'center'}}>{count}</span>
        <button
          onClick={() => setCount(c => c + 1)}
          style={{width:32,height:32,borderRadius:'50%',background:'#2563eb',border:'none',color:'white',fontSize:18,cursor:'pointer'}}
        >+</button>
        <span style={{color:'#9ca3af',fontSize:12}}>updates document title</span>
      </div>
      <div>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Type to debounce (500ms delay)..."
          style={{width:'100%',background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:14,boxSizing:'border-box'}}
        />
        <p style={{color:'#9ca3af',fontSize:12,marginTop:4}}>
          Debounced: <span style={{color:'#67e8f9'}}>{debounced || '(empty)'}</span>
        </p>
      </div>
    </div>
  )
}
render(<App />)`

const useRefEditCode = `function App() {
  const inputRef = useRef(null)
  const renderCount = useRef(0)
  const [value, setValue] = useState('')

  renderCount.current += 1

  return (
    <div style={{display:'flex',flexDirection:'column',gap:12,padding:16}}>
      <input
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Focus or select this input..."
        style={{background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:14}}
      />
      <div style={{display:'flex',gap:8}}>
        <button
          onClick={() => inputRef.current && inputRef.current.focus()}
          style={{background:'#2563eb',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}
        >Focus</button>
        <button
          onClick={() => inputRef.current && inputRef.current.select()}
          style={{background:'#7c3aed',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}
        >Select All</button>
        <button
          onClick={() => setValue('')}
          style={{background:'#374151',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}
        >Clear</button>
      </div>
      <p style={{color:'#6b7280',fontSize:12,margin:0}}>
        Renders (ref, no re-render): <span style={{color:'#f472b6'}}>{renderCount.current}</span>
      </p>
    </div>
  )
}
render(<App />)`

const useMemoEditCode = `function App() {
  const [filter, setFilter] = useState('')
  const [tick, setTick] = useState(0)

  const words = ['apple','application','apply','banana','blueberry','cherry','date','elderberry','fig','grape']

  const filtered = useMemo(() => {
    return words.filter(w => w.includes(filter.toLowerCase()))
  }, [filter])

  return (
    <div style={{display:'flex',flexDirection:'column',gap:12,padding:16}}>
      <div style={{display:'flex',gap:8,alignItems:'center'}}>
        <input
          value={filter}
          onChange={e => setFilter(e.target.value)}
          placeholder="Filter fruits..."
          style={{flex:1,background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:14}}
        />
        <button
          onClick={() => setTick(t => t + 1)}
          style={{background:'#374151',border:'none',borderRadius:8,color:'white',padding:'8px 12px',cursor:'pointer',whiteSpace:'nowrap'}}
        >Re-render ({tick})</button>
      </div>
      <p style={{color:'#6b7280',fontSize:12,margin:0}}>
        Clicking Re-render does NOT recompute the filter (check console).
      </p>
      <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
        {filtered.length === 0
          ? <span style={{color:'#6b7280',fontSize:13}}>No matches</span>
          : filtered.map(w => (
              <span key={w} style={{background:'#1e3a5f',color:'#93c5fd',borderRadius:6,padding:'3px 10px',fontSize:13}}>{w}</span>
            ))
        }
      </div>
    </div>
  )
}
render(<App />)`

const useCallbackEditCode = `function App() {
  const [count, setCount] = useState(0)
  const [multiplier, setMultiplier] = useState(1)
  const [log, setLog] = useState([])

  const addWithCallback = useCallback(() => {
    setCount(c => c + multiplier)
    setLog(l => ['useCallback fired (x' + multiplier + ')', ...l].slice(0, 4))
  }, [multiplier])

  return (
    <div style={{padding:16}}>
      <p style={{color:'white',fontSize:22,fontWeight:'bold',margin:'0 0 12px'}}>
        Count: {count}
      </p>
      <div style={{display:'flex',gap:8,marginBottom:12,alignItems:'center'}}>
        <span style={{color:'#6b7280',fontSize:13}}>Step:</span>
        {[1, 2, 5, 10].map(m => (
          <button key={m}
            onClick={() => setMultiplier(m)}
            style={{
              background: multiplier === m ? '#2563eb' : '#374151',
              border:'none',borderRadius:6,color:'white',
              padding:'4px 12px',cursor:'pointer',fontSize:13
            }}
          >x{m}</button>
        ))}
      </div>
      <button
        onClick={addWithCallback}
        style={{background:'#16a34a',border:'none',borderRadius:8,color:'white',padding:'10px 20px',cursor:'pointer',fontWeight:600,marginBottom:12}}
      >Add {multiplier}</button>
      <div style={{background:'#111827',borderRadius:8,padding:10}}>
        {log.map((l, i) => <p key={i} style={{color:'#4ade80',fontSize:12,margin:'2px 0'}}>{l}</p>)}
        {log.length === 0 && <p style={{color:'#4b5563',fontSize:12,margin:0}}>Click the button...</p>}
      </div>
    </div>
  )
}
render(<App />)`

const useReducerEditCode = `const initialState = { count: 0, history: [] }

function reducer(state, action) {
  switch (action.type) {
    case 'inc': return { count: state.count + 1, history: [...state.history, '+1'] }
    case 'dec': return { count: state.count - 1, history: [...state.history, '-1'] }
    case 'reset': return { count: 0, history: [...state.history, 'reset'] }
    default: return state
  }
}

function App() {
  const [state, dispatch] = useReducer(reducer, initialState)

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16,padding:16}}>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <button onClick={() => dispatch({ type: 'dec' })} style={{width:36,height:36,borderRadius:'50%',background:'#374151',border:'none',color:'white',fontSize:18,cursor:'pointer'}}>-</button>
        <span style={{color:'white',fontSize:32,fontWeight:'bold',minWidth:48,textAlign:'center'}}>{state.count}</span>
        <button onClick={() => dispatch({ type: 'inc' })} style={{width:36,height:36,borderRadius:'50%',background:'#2563eb',border:'none',color:'white',fontSize:18,cursor:'pointer'}}>+</button>
        <button onClick={() => dispatch({ type: 'reset' })} style={{background:'#374151',border:'none',borderRadius:8,color:'#9ca3af',padding:'4px 12px',cursor:'pointer',fontSize:13}}>reset</button>
      </div>
      <div>
        <p style={{color:'#6b7280',fontSize:12,marginBottom:4}}>History:</p>
        <div style={{display:'flex',gap:4,flexWrap:'wrap'}}>
          {state.history.length === 0
            ? <span style={{color:'#4b5563',fontSize:12}}>None yet</span>
            : state.history.map((h, i) => (
                <span key={i} style={{
                  background: h === 'reset' ? '#422006' : h === '+1' ? '#14532d' : '#450a0a',
                  color: h === 'reset' ? '#fb923c' : h === '+1' ? '#4ade80' : '#f87171',
                  borderRadius:4,padding:'1px 8px',fontSize:12
                }}>{h}</span>
              ))
          }
        </div>
      </div>
    </div>
  )
}
render(<App />)`

const customHooksEditCode = `function useCounter(initial, step) {
  const [count, setCount] = useState(initial || 0)
  return {
    count,
    increment: () => setCount(c => c + (step || 1)),
    decrement: () => setCount(c => c - (step || 1)),
    reset: () => setCount(initial || 0),
  }
}

function useToggle(initial) {
  const [on, setOn] = useState(initial || false)
  return [on, () => setOn(v => !v)]
}

function App() {
  const counter = useCounter(0, 5)
  const [dark, toggleDark] = useToggle(false)
  const [open, toggleOpen] = useToggle(false)

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16,padding:16}}>
      <div>
        <p style={{color:'#6b7280',fontSize:12,margin:'0 0 6px'}}>useCounter (step=5)</p>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <button onClick={counter.decrement} style={{width:32,height:32,borderRadius:'50%',background:'#374151',border:'none',color:'white',cursor:'pointer',fontSize:16}}>-</button>
          <span style={{color:'white',fontSize:24,fontWeight:'bold'}}>{counter.count}</span>
          <button onClick={counter.increment} style={{width:32,height:32,borderRadius:'50%',background:'#2563eb',border:'none',color:'white',cursor:'pointer',fontSize:16}}>+</button>
          <button onClick={counter.reset} style={{background:'none',border:'1px solid #374151',borderRadius:6,color:'#9ca3af',padding:'2px 8px',cursor:'pointer',fontSize:12}}>reset</button>
        </div>
      </div>
      <div style={{display:'flex',gap:8}}>
        <button onClick={toggleDark} style={{background:dark?'#1f2937':'#f3f4f6',border:'1px solid #374151',borderRadius:8,color:dark?'white':'#111',padding:'6px 14px',cursor:'pointer',fontSize:13}}>
          {dark ? 'Dark Mode' : 'Light Mode'}
        </button>
        <button onClick={toggleOpen} style={{background:'#374151',border:'none',borderRadius:8,color:'white',padding:'6px 14px',cursor:'pointer',fontSize:13}}>
          {open ? 'Collapse' : 'Expand'}
        </button>
      </div>
      {open && (
        <div style={{background:'#1f2937',borderRadius:8,padding:12}}>
          <p style={{color:'#9ca3af',fontSize:13,margin:0}}>Custom hooks = functions starting with "use" that call other hooks. They let you extract and share stateful logic.</p>
        </div>
      )}
    </div>
  )
}
render(<App />)`

const useTransitionEditCode = `function App() {
  const [query, setQuery] = useState('')
  const [list, setList] = useState([])
  const [isPending, startTransition] = useTransition()

  const handleChange = (e) => {
    const val = e.target.value
    setQuery(val)
    startTransition(() => {
      const items = Array.from({ length: 2000 }, (_, i) => 'Item ' + (i + 1))
      setList(val === '' ? items : items.filter(i => i.toLowerCase().includes(val.toLowerCase())))
    })
  }

  return (
    <div style={{display:'flex',flexDirection:'column',gap:12,padding:16}}>
      <div style={{display:'flex',alignItems:'center',gap:8}}>
        <input
          value={query}
          onChange={handleChange}
          placeholder="Filter 2000 items (type fast)..."
          style={{flex:1,background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:14}}
        />
        {isPending && <span style={{color:'#fbbf24',fontSize:12,whiteSpace:'nowrap'}}>Updating...</span>}
      </div>
      <p style={{color:'#6b7280',fontSize:12,margin:0}}>Showing {list.length} / 2000 items</p>
      <div style={{height:140,overflow:'auto',background:'#111827',borderRadius:8,padding:8}}>
        {list.slice(0, 50).map(item => (
          <p key={item} style={{color:'#d1d5db',fontSize:12,margin:'2px 0'}}>{item}</p>
        ))}
        {list.length > 50 && <p style={{color:'#4b5563',fontSize:12}}>...and {list.length - 50} more</p>}
        {list.length === 0 && query && <p style={{color:'#4b5563',fontSize:12}}>No matches</p>}
      </div>
    </div>
  )
}
render(<App />)`

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function HooksPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🪝"
        title="React Hooks"
        subtitle="All 15+ React hooks explained with interactive demos and real-world patterns"
        level="Intermediate → Advanced"
      />

      <InfoBox title="Rules of Hooks">
        1. Only call hooks <strong>at the top level</strong> — not inside loops, conditions, or nested functions.
        2. Only call hooks from <strong>React functions</strong> — not regular JS functions.
        ESLint plugin <code className="text-xs bg-gray-800 px-1 rounded">eslint-plugin-react-hooks</code> enforces these.
      </InfoBox>

      <div className="space-y-4">
        {/* ── useState ────────────────────────────────────── */}
        <ConceptCard
          title="useState — Local Component State"
          description="Stores a value between renders. Returns [state, setter]. Setter triggers re-render. Use functional updates when new state depends on previous."
          level="beginner"
          resources={[
            { label: 'useState API', url: 'https://react.dev/reference/react/useState', type: 'docs' },
            { label: 'useState Playground', url: 'https://codesandbox.io/s/react-usestate', type: 'playground' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="useState — All Patterns"
            code={`// Basic
const [count, setCount] = useState(0)

// Functional update (safe in async/batched updates)
setCount(prev => prev + 1)

// Object state — always spread!
const [user, setUser] = useState({ name: '', age: 0 })
setUser(prev => ({ ...prev, name: 'Alice' }))

// Array state
const [items, setItems] = useState<string[]>([])
setItems(prev => [...prev, 'new'])         // add
setItems(prev => prev.filter(i => i !== 'x')) // remove
setItems(prev => prev.map(i => i === 'old' ? 'new' : i)) // update

// Lazy initialization (runs once)
const [state] = useState(() => expensiveInit())

// TypeScript with union
const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')`}
          />
        </ConceptCard>

        {/* ── useEffect ───────────────────────────────────── */}
        <ConceptCard
          title="useEffect — Side Effects"
          description="Synchronize with external systems (APIs, timers, event listeners, localStorage). Runs after render. Return a cleanup function to avoid memory leaks."
          level="beginner"
          resources={[
            { label: 'useEffect API', url: 'https://react.dev/reference/react/useEffect', type: 'docs' },
            { label: 'You Might Not Need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect', type: 'article' },
            { label: 'useEffect Playground', url: 'https://stackblitz.com/edit/react-useeffect-demo', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useEffect Demo" editCode={useEffectEditCode}><UseEffectDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useEffect Dependency Array Patterns"
                    code={`// ─ No dependency array: runs after EVERY render ─
useEffect(() => {
  document.title = count.toString()
}) // ⚠️ Usually wrong

// ─ Empty array: runs ONCE on mount ─
useEffect(() => {
  fetchData()
  return () => cleanup() // runs on unmount
}, [])

// ─ With dependencies: runs when deps change ─
useEffect(() => {
  const timer = setTimeout(() => search(query), 500)
  return () => clearTimeout(timer) // cleanup on next change
}, [query])

// ─ Correct pattern for async ─
useEffect(() => {
  let cancelled = false
  
  async function load() {
    const data = await fetchData(id)
    if (!cancelled) setData(data) // avoid state update on unmounted component
  }
  
  load()
  return () => { cancelled = true }
}, [id])

// ─ Event listener pattern ─
useEffect(() => {
  const handler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
  }
  window.addEventListener('keydown', handler)
  return () => window.removeEventListener('keydown', handler)
}, [onClose])`}
                  />
                ),
              },
            ]}
          />
          <WarningBox title="Common Pitfall: Missing dependencies">
            Always include all values used inside useEffect in the dependency array.
            The <code className="text-xs bg-gray-800 px-1 rounded">exhaustive-deps</code> ESLint rule enforces this.
            If including a dep causes an infinite loop, the logic likely needs restructuring.
          </WarningBox>
        </ConceptCard>

        {/* ── useRef ─────────────────────────────────────── */}
        <ConceptCard
          title="useRef — DOM Refs & Mutable Values"
          description="Two use cases: 1) Access DOM elements imperatively. 2) Store mutable values that don't trigger re-renders (like timers, previous values, render counts)."
          level="intermediate"
          resources={[
            { label: 'useRef API', url: 'https://react.dev/reference/react/useRef', type: 'docs' },
            { label: 'Manipulating the DOM', url: 'https://react.dev/learn/manipulating-the-dom-with-refs', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useRef Demo" editCode={useRefEditCode}><UseRefDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useRef — DOM & Mutable Values"
                    code={`// ─ 1. DOM ref ─
const inputRef = useRef<HTMLInputElement>(null)
<input ref={inputRef} />
inputRef.current?.focus()       // imperative DOM access
inputRef.current?.select()
inputRef.current?.scrollIntoView()

// ─ 2. Mutable value (no re-render) ─
const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
// Store across renders without causing re-render
timerRef.current = setInterval(() => tick(), 1000)
clearInterval(timerRef.current ?? undefined)

// ─ 3. Previous value pattern ─
function usePrevious<T>(value: T) {
  const ref = useRef<T>(undefined)
  useEffect(() => { ref.current = value })
  return ref.current
}

const prevCount = usePrevious(count)

// ─ 4. forwardRef (expose ref to parent) ─
const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, ...props }, ref) => (
    <div>
      <label>{label}</label>
      <input ref={ref} {...props} />
    </div>
  )
)

// Parent:
const ref = useRef<HTMLInputElement>(null)
<Input ref={ref} label="Name" />
ref.current?.focus()`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── useMemo ─────────────────────────────────────── */}
        <ConceptCard
          title="useMemo — Memoize Expensive Computations"
          description="Cache the result of an expensive calculation between renders. Only recomputes when dependencies change. Don't overuse — has its own cost (memory + comparison)."
          level="intermediate"
          resources={[
            { label: 'useMemo API', url: 'https://react.dev/reference/react/useMemo', type: 'docs' },
            { label: 'When to useMemo', url: 'https://react.dev/learn/skipping-expensive-recalculations', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useMemo Demo" editCode={useMemoEditCode}><UseMemoDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useMemo — Right & Wrong Usage"
                    code={`// ✅ Good use cases:
// 1. Expensive computation
const sortedList = useMemo(
  () => items.sort((a, b) => a.date - b.date), // O(n log n)
  [items]
)

// 2. Filter + search on large arrays
const filtered = useMemo(
  () => products.filter(p => p.name.includes(search) && p.price < maxPrice),
  [products, search, maxPrice]
)

// 3. Reference stability for child component props
const config = useMemo(() => ({ theme, language }), [theme, language])
<ExpensiveChild config={config} />

// ❌ Premature optimization — DON'T memoize:
// Simple primitives (React already handles this well)
const doubled = useMemo(() => count * 2, [count]) // unnecessary!
const doubled_simple = count * 2 // just do this

// ❌ Non-pure computations (side effects belong in useEffect)
const data = useMemo(() => {
  fetchData() // ❌ NEVER fetch inside useMemo
  return 42
}, [])`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── useCallback ─────────────────────────────────── */}
        <ConceptCard
          title="useCallback — Stable Function References"
          description="Memoize a function between renders. Returns same function reference if deps don't change. Useful when passing callbacks to memoized child components."
          level="intermediate"
          resources={[
            { label: 'useCallback API', url: 'https://react.dev/reference/react/useCallback', type: 'docs' },
            { label: 'useCallback vs useMemo', url: 'https://react.dev/learn/skipping-re-renders-with-memo', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useCallback Demo" editCode={useCallbackEditCode}><UseCallbackDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useCallback — Patterns"
                    code={`// useCallback = useMemo that returns a function
// These are equivalent:
useCallback(fn, deps)
useMemo(() => fn, deps)

// ✅ Correct use — stable ref for React.memo'd child
const handleSort = useCallback(
  (field: string) => setSortField(field),
  [] // no deps = always same function
)

const handleDelete = useCallback(
  (id: string) => setItems(prev => prev.filter(i => i.id !== id)),
  [] // setter is stable, so no deps needed
)

// ✅ Custom hook returning stable callbacks
function useCounter(initial = 0) {
  const [count, setCount] = useState(initial)
  const increment = useCallback(() => setCount(c => c + 1), [])
  const decrement = useCallback(() => setCount(c => c - 1), [])
  const reset     = useCallback(() => setCount(initial), [initial])
  return { count, increment, decrement, reset }
}

// ❌ Unnecessary — React.memo not used on child
function Parent() {
  const onClick = useCallback(() => {}, []) // pointless without React.memo
  return <RegularChild onClick={onClick} />
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── useReducer ──────────────────────────────────── */}
        <ConceptCard
          title="useReducer — Complex State Logic"
          description="useState on steroids. Manages complex state transitions with a reducer function. Great when next state depends on current, or when you have multiple related state variables."
          level="intermediate"
          resources={[
            { label: 'useReducer API', url: 'https://react.dev/reference/react/useReducer', type: 'docs' },
            { label: 'useState vs useReducer', url: 'https://react.dev/learn/extracting-state-logic-into-a-reducer', type: 'article' },
            { label: 'useReducer Playground', url: 'https://stackblitz.com/edit/react-usereducer', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useReducer Demo" editCode={useReducerEditCode}><UseReducerDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useReducer — Full Pattern"
                    code={`// ─ 1. Define typed actions (discriminated union) ─
type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: User[] }
  | { type: 'FETCH_ERROR'; error: string }
  | { type: 'DELETE'; id: string }

// ─ 2. Define state ─
interface State {
  users: User[]
  loading: boolean
  error: string | null
}

const initialState: State = { users: [], loading: false, error: null }

// ─ 3. Reducer (pure function — no side effects!) ─
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null }
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, users: action.payload }
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.error }
    case 'DELETE':
      return { ...state, users: state.users.filter(u => u.id !== action.id) }
    default:
      return state
  }
}

// ─ 4. Use in component ─
function UsersComponent() {
  const [state, dispatch] = useReducer(reducer, initialState)

  const fetchUsers = async () => {
    dispatch({ type: 'FETCH_START' })
    try {
      const users = await api.getUsers()
      dispatch({ type: 'FETCH_SUCCESS', payload: users })
    } catch (e) {
      dispatch({ type: 'FETCH_ERROR', error: (e as Error).message })
    }
  }
  // ...
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── Custom Hooks ───────────────────────────────── */}
        <ConceptCard
          title="Custom Hooks — Reusable Logic"
          description="Extract stateful logic into reusable functions starting with 'use'. Custom hooks can call other hooks and are the primary way to share stateful logic in React."
          level="intermediate"
          resources={[
            { label: 'Custom Hooks Docs', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks', type: 'docs' },
            { label: 'useHooks.com', url: 'https://usehooks.com', type: 'article' },
            { label: 'react-use library', url: 'https://github.com/streamich/react-use', type: 'github' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Custom Hooks Demo" editCode={customHooksEditCode}><CustomHookDemo /></DemoWrapper> },
              {
                label: 'Custom Hooks',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Useful Custom Hooks"
                    code={`// ─ useLocalStorage ─
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) : initial
  })
  const set = (val: T) => {
    setValue(val)
    localStorage.setItem(key, JSON.stringify(val))
  }
  return [value, set] as const
}

// ─ useDebounce ─
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

// ─ useEventListener ─
function useEventListener<K extends keyof WindowEventMap>(
  type: K,
  handler: (e: WindowEventMap[K]) => void,
  element: Window | HTMLElement = window
) {
  const handlerRef = useRef(handler)
  useEffect(() => { handlerRef.current = handler })
  useEffect(() => {
    const fn = (e: Event) => handlerRef.current(e as WindowEventMap[K])
    element.addEventListener(type, fn)
    return () => element.removeEventListener(type, fn)
  }, [type, element])
}

// ─ useFetch ─
function useFetch<T>(url: string) {
  const [state, dispatch] = useReducer(fetchReducer<T>, {
    data: null, loading: true, error: null,
  })
  useEffect(() => {
    let cancelled = false
    fetch(url)
      .then(r => r.json())
      .then(data => !cancelled && dispatch({ type: 'success', data }))
      .catch(err => !cancelled && dispatch({ type: 'error', err }))
    return () => { cancelled = true }
  }, [url])
  return state
}

// ─ useOnClickOutside ─
function useOnClickOutside(
  ref: React.RefObject<HTMLElement>,
  handler: () => void
) {
  useEffect(() => {
    const listener = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) handler()
    }
    document.addEventListener('mousedown', listener)
    return () => document.removeEventListener('mousedown', listener)
  }, [ref, handler])
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── useTransition ─────────────────────────────── */}
        <ConceptCard
          title="useTransition & useDeferredValue — Concurrent React"
          description="Mark state updates as non-urgent so React can prioritize more critical updates (like input responsiveness). Part of React 18 Concurrent Mode."
          level="advanced"
          resources={[
            { label: 'useTransition API', url: 'https://react.dev/reference/react/useTransition', type: 'docs' },
            { label: 'useDeferredValue API', url: 'https://react.dev/reference/react/useDeferredValue', type: 'docs' },
            { label: 'Concurrent React', url: 'https://react.dev/blog/2022/03/29/react-v18', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useTransition Demo" editCode={useTransitionEditCode}><UseTransitionDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useTransition vs useDeferredValue"
                    code={`// ─ useTransition ─
// Marks a state update as non-urgent
const [isPending, startTransition] = useTransition()

function handleChange(e) {
  // Urgent: update input immediately
  setInputValue(e.target.value)
  
  // Non-urgent: can be interrupted/deferred
  startTransition(() => {
    setSearchResults(computeExpensive(e.target.value))
  })
}

{isPending && <Spinner />}

// ─ useDeferredValue ─
// Like debounce but React-aware
const [query, setQuery] = useState('')
const deferredQuery = useDeferredValue(query)

// query updates immediately (for input)
// deferredQuery lags behind during high-priority updates

const results = useMemo(
  () => filterItems(items, deferredQuery),
  [items, deferredQuery] // uses deferred value
)

// ─ When to use which ─
// useTransition: when you OWN the state update
// useDeferredValue: when you DON'T own the update (receive value from props)`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── Other Hooks ───────────────────────────────── */}
        <ConceptCard
          title="Other Hooks — useId, useLayoutEffect, useImperativeHandle"
          description="Less common but important hooks for specific use cases: accessibility IDs, layout measurements, and exposing imperative APIs from components."
          level="advanced"
          resources={[
            { label: 'useId', url: 'https://react.dev/reference/react/useId', type: 'docs' },
            { label: 'useLayoutEffect', url: 'https://react.dev/reference/react/useLayoutEffect', type: 'docs' },
            { label: 'useImperativeHandle', url: 'https://react.dev/reference/react/useImperativeHandle', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="useId · useLayoutEffect · useImperativeHandle"
            code={`// ─ useId: stable, unique IDs for accessibility ─
function LabeledInput({ label }: { label: string }) {
  const id = useId() // e.g. ":r0:"
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} />
    </>
  )
}

// ─ useLayoutEffect: synchronous after DOM paint ─
// Use for reading layout (getBoundingClientRect) before browser paints
function Tooltip({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ top: 0 })
  
  useLayoutEffect(() => {
    // Runs synchronously — no flash of wrong position
    const rect = ref.current?.getBoundingClientRect()
    setPosition({ top: rect?.bottom ?? 0 })
  })
  
  return <div ref={ref}>{children}</div>
}

// ─ useImperativeHandle: expose API from child ─
interface FancyInputHandle {
  focus: () => void
  shake: () => void
}

const FancyInput = forwardRef<FancyInputHandle, {}>((_, ref) => {
  const inputRef = useRef<HTMLInputElement>(null)
  
  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    shake: () => inputRef.current?.classList.add('shake'),
  }), [])
  
  return <input ref={inputRef} />
})

// Parent:
const ref = useRef<FancyInputHandle>(null)
ref.current?.focus()
ref.current?.shake()`}
          />
        </ConceptCard>
      </div>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">🪝 Hooks Resources</h3>
        <ResourceLinks links={[
          { label: 'All Hooks Reference', url: 'https://react.dev/reference/react/hooks', type: 'docs' },
          { label: 'useHooks.com — 30+ custom hooks', url: 'https://usehooks.com', type: 'article' },
          { label: 'react-use — 100+ hooks', url: 'https://github.com/streamich/react-use', type: 'github' },
          { label: 'Hooks Playground', url: 'https://stackblitz.com/fork/react-ts', type: 'playground' },
          { label: 'Complete Guide to useEffect', url: 'https://overreacted.io/a-complete-guide-to-useeffect/', type: 'article' },
          { label: 'When to useMemo and useCallback', url: 'https://kentcdodds.com/blog/usememo-and-usecallback', type: 'article' },
          { label: 'React Hooks Cheat Sheet', url: 'https://react-hooks-cheatsheet.com', type: 'article' },
        ]} />
      </div>
    </PageWrapper>
  )
}
