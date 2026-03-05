'use client'

import { useEffect, useRef } from 'react'
import {
  useCounterStore, useUserPrefsStore, useNotesStore, useTimerStore, useWildlifeStore
} from '@/store/zustand/stores'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, Tabs, ResourceLinks } from '@/components/ui'
import { Play, Square, RotateCcw, Pin, PinOff, Tag, X } from 'lucide-react'

// ─── Simple Counter ──────────────────────────────────────────────────────────
function ZustandCounterDemo() {
  const { count, increment, decrement, reset, incrementBy } = useCounterStore()
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button onClick={decrement} className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded-full text-white font-bold">-</button>
        <span className="text-3xl font-bold text-white w-16 text-center">{count}</span>
        <button onClick={increment} className="w-8 h-8 bg-pink-600 hover:bg-pink-500 rounded-full text-white font-bold">+</button>
        <button onClick={() => incrementBy(10)} className="text-xs bg-pink-600/20 text-pink-400 border border-pink-800/50 px-2 py-1 rounded">+10</button>
        <button onClick={reset} className="text-xs text-gray-500 hover:text-gray-400">reset</button>
      </div>
      <p className="text-xs text-gray-500">No Provider! Access state directly anywhere.</p>
    </div>
  )
}

// ─── Persisted Prefs ─────────────────────────────────────────────────────────
function UserPrefsDemo() {
  const { theme, language, notifications, toggleTheme, setLanguage, toggleNotifications } = useUserPrefsStore()
  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500 mb-2">Persisted in localStorage — survives page refresh!</p>
      <div className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2">
        <span className="text-sm text-gray-300">Theme: <span className="text-white">{theme}</span></span>
        <button onClick={toggleTheme} className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded">Toggle</button>
      </div>
      <div className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2">
        <span className="text-sm text-gray-300">Language</span>
        <select
          value={language}
          onChange={e => setLanguage(e.target.value)}
          className="text-xs bg-gray-700 text-white rounded px-2 py-1 focus:outline-none"
        >
          {['en', 'es', 'fr', 'de', 'ja'].map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2">
        <span className="text-sm text-gray-300">Notifications</span>
        <button
          onClick={toggleNotifications}
          className={`w-11 h-6 rounded-full transition-colors relative ${notifications ? 'bg-pink-600' : 'bg-gray-600'}`}
        >
          <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${notifications ? 'right-0.5' : 'left-0.5'}`} />
        </button>
      </div>
    </div>
  )
}

// ─── Notes (Immer) ────────────────────────────────────────────────────────────
function NotesDemo() {
  const { notes, addNote, deleteNote, togglePin, addTag, removeTag } = useNotesStore()
  const [newNote, setNewNote] = [
    useNotesStore(s => s.activeNoteId),
    useNotesStore(s => s.setActive),
  ]

  const sorted = [...notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button
          onClick={() => addNote(`Note ${Date.now()}`, 'Write something here...')}
          className="text-xs bg-pink-600/20 text-pink-400 border border-pink-800/50 px-3 py-1 rounded hover:bg-pink-600/30"
        >
          + Add Note
        </button>
      </div>
      <div className="space-y-2 max-h-52 overflow-y-auto">
        {sorted.map(note => (
          <div key={note.id} className={`bg-gray-800 rounded-lg p-3 ${note.pinned ? 'border border-yellow-700/50' : 'border border-gray-700'}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm text-white font-medium">{note.title}</p>
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => togglePin(note.id)} className={`${note.pinned ? 'text-yellow-400' : 'text-gray-600'} hover:text-yellow-400`}>
                  {note.pinned ? <Pin className="w-3.5 h-3.5" /> : <PinOff className="w-3.5 h-3.5" />}
                </button>
                <button onClick={() => deleteNote(note.id)} className="text-gray-600 hover:text-red-400">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1">{note.body}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {note.tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 text-xs bg-gray-700 text-gray-300 px-1.5 py-0.5 rounded">
                  {tag}
                  <button onClick={() => removeTag(note.id, tag)} className="text-gray-500 hover:text-red-400"><X className="w-2.5 h-2.5" /></button>
                </span>
              ))}
              <button onClick={() => addTag(note.id, 'tag' + note.tags.length)} className="text-xs text-gray-600 hover:text-gray-400">
                <Tag className="w-3 h-3 inline mr-0.5" />+tag
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Timer (subscribeWithSelector) ────────────────────────────────────────────
function TimerDemo() {
  const { seconds, running, start, stop, reset, tick } = useTimerStore()
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (running) {
      timerRef.current = setInterval(tick, 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [running, tick])

  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60

  return (
    <div className="space-y-3">
      <div className="text-4xl font-mono font-bold text-white text-center">
        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
      </div>
      <div className="flex justify-center gap-2">
        {!running ? (
          <button onClick={start} className="flex items-center gap-1 text-sm bg-green-600/20 text-green-400 border border-green-800/50 px-3 py-1.5 rounded hover:bg-green-600/30">
            <Play className="w-4 h-4" /> Start
          </button>
        ) : (
          <button onClick={stop} className="flex items-center gap-1 text-sm bg-red-600/20 text-red-400 border border-red-800/50 px-3 py-1.5 rounded hover:bg-red-600/30">
            <Square className="w-4 h-4" /> Stop
          </button>
        )}
        <button onClick={reset} className="flex items-center gap-1 text-sm bg-gray-700 text-gray-300 px-3 py-1.5 rounded hover:bg-gray-600">
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>
    </div>
  )
}

// ─── Wildlife (Slice pattern) ──────────────────────────────────────────────────
function WildlifeDemo() {
  const { bears, fish, addBear, addFish, eatFish } = useWildlifeStore()
  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400">Slice pattern: multiple slices composed into one store</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-gray-800 rounded-lg p-3 text-center">
          <div className="text-3xl mb-1">🐻</div>
          <p className="text-2xl font-bold text-white">{bears}</p>
          <button onClick={addBear} className="text-xs text-gray-500 hover:text-gray-400 mt-1">Add bear</button>
        </div>
        <div className="bg-gray-800 rounded-lg p-3 text-center">
          <div className="text-3xl mb-1">🐟</div>
          <p className="text-2xl font-bold text-white">{fish}</p>
          <div className="flex gap-1 justify-center mt-1">
            <button onClick={addFish} className="text-xs text-gray-500 hover:text-gray-400">+fish</button>
            <span className="text-gray-700">|</span>
            <button onClick={eatFish} className="text-xs text-gray-500 hover:text-gray-400">bears eat</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Edit code snippets (useState/useReducer equivalents of Zustand patterns) ──

const zustandCounterEditCode = `// This shows the Zustand concept using useState
// (The real app uses a zustand store with create())

function App() {
  const [count, setCount] = useState(0)
  const increment = () => setCount(c => c + 1)
  const decrement = () => setCount(c => c - 1)
  const reset = () => setCount(0)
  const incrementAsync = () => {
    setTimeout(() => setCount(c => c + 1), 500)
  }

  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:16}}>
      <div style={{background:'#111827',borderRadius:12,padding:16,textAlign:'center'}}>
        <p style={{color:'#9ca3af',fontSize:12,margin:'0 0 4px'}}>Store Value</p>
        <p style={{color:'white',fontSize:40,fontWeight:'bold',fontFamily:'monospace',margin:0}}>{count}</p>
      </div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        <button onClick={increment} style={{flex:1,background:'#2563eb',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}>+1</button>
        <button onClick={decrement} style={{flex:1,background:'#374151',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}>-1</button>
        <button onClick={incrementAsync} style={{flex:1,background:'#7c3aed',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}>+1 async</button>
        <button onClick={reset} style={{flex:1,background:'#374151',border:'none',borderRadius:8,color:'#9ca3af',padding:'8px 16px',cursor:'pointer'}}>reset</button>
      </div>
      <p style={{color:'#6b7280',fontSize:11,margin:0}}>In Zustand, this state lives outside React in a store — subscribe to only what you need.</p>
    </div>
  )
}
render(<App />)`

const zustandPrefsEditCode = `function App() {
  const [prefs, setPrefs] = useState({ theme: 'dark', language: 'en', fontSize: 14 })
  const update = (key, val) => setPrefs(p => ({ ...p, [key]: val }))

  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:16}}>
      <div style={{background:'#111827',borderRadius:8,padding:12}}>
        <h4 style={{color:'white',fontSize:14,fontWeight:600,margin:'0 0 12px'}}>User Preferences</h4>
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span style={{color:'#9ca3af',fontSize:13}}>Theme</span>
            <div style={{display:'flex',gap:4}}>
              {['dark', 'light', 'system'].map(t => (
                <button key={t} onClick={() => update('theme', t)} style={{background: prefs.theme === t ? '#7c3aed' : '#374151',border:'none',borderRadius:6,color:'white',padding:'2px 10px',cursor:'pointer',fontSize:12}}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span style={{color:'#9ca3af',fontSize:13}}>Language</span>
            <div style={{display:'flex',gap:4}}>
              {['en', 'fr', 'de', 'es'].map(l => (
                <button key={l} onClick={() => update('language', l)} style={{background: prefs.language === l ? '#2563eb' : '#374151',border:'none',borderRadius:6,color:'white',padding:'2px 10px',cursor:'pointer',fontSize:12}}>{l}</button>
              ))}
            </div>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span style={{color:'#9ca3af',fontSize:13}}>Font Size</span>
            <div style={{display:'flex',gap:6,alignItems:'center'}}>
              <button onClick={() => update('fontSize', Math.max(10, prefs.fontSize - 1))} style={{width:24,height:24,borderRadius:'50%',background:'#374151',border:'none',color:'white',cursor:'pointer',fontSize:12}}>-</button>
              <span style={{color:'white',fontFamily:'monospace',fontSize:13,minWidth:24,textAlign:'center'}}>{prefs.fontSize}</span>
              <button onClick={() => update('fontSize', Math.min(24, prefs.fontSize + 1))} style={{width:24,height:24,borderRadius:'50%',background:'#374151',border:'none',color:'white',cursor:'pointer',fontSize:12}}>+</button>
            </div>
          </div>
        </div>
      </div>
      <div style={{background:'#0f172a',borderRadius:8,padding:10,fontFamily:'monospace',fontSize:11,color:'#4ade80'}}>
        {JSON.stringify(prefs, null, 2)}
      </div>
    </div>
  )
}
render(<App />)`

// ─── Notes editCode ───────────────────────────────────────────────────────────
const notesEditCode = `
function App() {
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tag, setTag] = useState('')

  const addNote = () => {
    if (!title.trim()) return
    setNotes(prev => [{ id: Date.now().toString(), title, body, tags: tag ? [tag] : [], pinned: false }, ...prev])
    setTitle(''); setBody(''); setTag('')
  }
  const togglePin = (id) => setNotes(prev => prev.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n))
  const deleteNote = (id) => setNotes(prev => prev.filter(n => n.id !== id))
  const sorted = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned))

  const inp = { background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '6px 10px', color: '#e2e8f0', fontSize: 13, width: '100%' }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0', minHeight: 300 }}>
      <h3 style={{ color: '#f59e0b', marginBottom: 12 }}>📝 Notes (Immer-style mutations)</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
        <input style={inp} value={title} onChange={e => setTitle(e.target.value)} placeholder="Note title..." />
        <input style={inp} value={body} onChange={e => setBody(e.target.value)} placeholder="Note body..." />
        <div style={{ display: 'flex', gap: 6 }}>
          <input style={{ ...inp, flex: 1 }} value={tag} onChange={e => setTag(e.target.value)} placeholder="Tag (optional)" />
          <button onClick={addNote} style={{ background: '#f59e0b', color: '#000', border: 'none', borderRadius: 6, padding: '6px 14px', cursor: 'pointer', fontWeight: 600 }}>Add</button>
        </div>
      </div>
      {sorted.length === 0 && <p style={{ color: '#64748b', fontSize: 13 }}>No notes yet — add one above!</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {sorted.map(note => (
          <div key={note.id} style={{ background: note.pinned ? '#1c1917' : '#1e293b', border: \`1px solid \${note.pinned ? '#78350f' : '#334155'}\`, borderRadius: 8, padding: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, fontSize: 13, color: note.pinned ? '#f59e0b' : '#e2e8f0' }}>{note.pinned ? '📌 ' : ''}{note.title}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => togglePin(note.id)} style={{ fontSize: 11, background: 'transparent', border: '1px solid #334155', borderRadius: 4, padding: '2px 6px', color: '#94a3b8', cursor: 'pointer' }}>{note.pinned ? 'Unpin' : 'Pin'}</button>
                <button onClick={() => deleteNote(note.id)} style={{ fontSize: 11, background: 'transparent', border: '1px solid #7f1d1d', borderRadius: 4, padding: '2px 6px', color: '#f87171', cursor: 'pointer' }}>Del</button>
              </div>
            </div>
            {note.body && <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{note.body}</p>}
            {note.tags.map(t => <span key={t} style={{ fontSize: 10, background: '#1d4ed8', color: '#93c5fd', borderRadius: 4, padding: '1px 6px', marginTop: 4, display: 'inline-block', marginRight: 4 }}>#{t}</span>)}
          </div>
        ))}
      </div>
    </div>
  )
}
render(<App />)
`

// ─── Timer editCode ───────────────────────────────────────────────────────────
const timerEditCode = `
function App() {
  const [time, setTime] = useState(0)
  const [running, setRunning] = useState(false)
  const [laps, setLaps] = useState([])

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setTime(t => t + 10), 10)
    return () => clearInterval(id)
  }, [running])

  const reset = () => { setTime(0); setRunning(false); setLaps([]) }
  const lap   = () => setLaps(prev => [...prev, time])

  const fmt = (ms) => {
    const m  = Math.floor(ms / 60000)
    const s  = Math.floor((ms % 60000) / 1000)
    const cs = Math.floor((ms % 1000) / 10)
    return \`\${String(m).padStart(2,'0')}:\${String(s).padStart(2,'0')}.\${String(cs).padStart(2,'0')}\`
  }

  return (
    <div style={{ fontFamily: 'monospace', padding: 20, background: '#0f172a', color: '#e2e8f0', minHeight: 280 }}>
      <h3 style={{ color: '#f59e0b', marginBottom: 16 }}>⏱ Timer (subscribeWithSelector concept)</h3>
      <div style={{ textAlign: 'center', fontSize: 40, fontWeight: 'bold', color: running ? '#4ade80' : '#e2e8f0', marginBottom: 16 }}>
        {fmt(time)}
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
        <button onClick={() => setRunning(r => !r)} style={{ background: running ? '#dc2626' : '#16a34a', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer', fontWeight: 600 }}>
          {running ? 'Pause' : 'Start'}
        </button>
        <button onClick={lap} disabled={!running} style={{ background: '#1d4ed8', color: running ? '#fff' : '#64748b', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: running ? 'pointer' : 'default' }}>Lap</button>
        <button onClick={reset} style={{ background: '#374151', color: '#e2e8f0', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: 'pointer' }}>Reset</button>
      </div>
      <div style={{ maxHeight: 120, overflowY: 'auto' }}>
        {laps.map((l, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px', borderBottom: '1px solid #1e293b', fontSize: 13 }}>
            <span style={{ color: '#64748b' }}>Lap {i + 1}</span>
            <span>{fmt(l)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
render(<App />)
`

// ─── Wildlife editCode ────────────────────────────────────────────────────────
const wildlifeEditCode = `
function App() {
  const [bears, setBears] = useState(0)
  const [fish,  setFish]  = useState(10)
  const [log,   setLog]   = useState([])

  const addLog = (msg) => setLog(prev => [...prev.slice(-4), msg])

  const addBear    = () => { setBears(b => b + 1);                addLog('🐻 Bear added!') }
  const removeBear = () => { setBears(b => Math.max(0, b - 1));   addLog('🐻 Bear removed') }
  const addFish    = () => { setFish(f => f + 1);                 addLog('🐟 Fish stocked') }
  const eatFish    = () => {
    if (fish > 0 && bears > 0) {
      setFish(f => f - 1)
      addLog('🍴 A bear ate a fish!')
    }
  }

  const card = (label, emoji, count, color, onAdd, addLabel, onSec, secLabel, secColor) => (
    <div style={{ background: '#1e293b', borderRadius: 8, padding: 12 }}>
      <p style={{ color, marginBottom: 8, fontWeight: 600 }}>{emoji} {label} Slice</p>
      <p style={{ fontSize: 32, fontWeight: 'bold', marginBottom: 12 }}>{count}</p>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={onAdd} style={{ flex: 1, background: color + '33', color, border: 'none', borderRadius: 6, padding: '6px', cursor: 'pointer', fontWeight: 600 }}>{addLabel}</button>
        <button onClick={onSec} style={{ flex: 1, background: '#374151', color: secColor, border: 'none', borderRadius: 6, padding: '6px', cursor: 'pointer' }}>{secLabel}</button>
      </div>
    </div>
  )

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#f59e0b', marginBottom: 12 }}>🦁 Wildlife Store (Slice Pattern concept)</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        {card('Bear', '🐻', bears, '#fbbf24', addBear, '+Bear', removeBear, '-Bear', '#9ca3af')}
        {card('Fish', '🐟', fish,  '#38bdf8', addFish, '+Fish', eatFish, 'Bears Eat', '#f87171')}
      </div>
      <div style={{ background: '#0c1626', borderRadius: 8, padding: 10, minHeight: 70 }}>
        <p style={{ fontSize: 10, color: '#475569', marginBottom: 4 }}>Event log (subscribeWithSelector concept):</p>
        {log.length === 0 && <p style={{ color: '#475569', fontSize: 12 }}>Actions will appear here...</p>}
        {log.map((entry, i) => <p key={i} style={{ fontSize: 12, color: '#94a3b8', margin: '2px 0' }}>{entry}</p>)}
      </div>
    </div>
  )
}
render(<App />)
`

export default function ZustandPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🐻"
        title="Zustand"
        subtitle="A small, fast, and scalable state management solution — minimal API, no boilerplate"
        level="Intermediate"
      />

      <InfoBox title="Zustand vs Redux">
        Zustand: ~1KB, no Provider needed, no actions/reducers, call store methods directly.
        Redux: larger ecosystem, DevTools, strict patterns. Use Zustand for most local/medium-complexity state,
        Redux when you need time-travel debugging, strict unidirectional flow, or team conventions.
        Install: <code className="text-xs bg-gray-800 px-1 rounded">npm i zustand</code>
      </InfoBox>

      <div className="space-y-4">
        <ConceptCard
          title="Basic Store — create()"
          description="Create a store with state + actions in one place. No Provider, no dispatch, no actions. Access state and methods directly."
          level="beginner"
          resources={[
            { label: 'Zustand Docs', url: 'https://docs.pmnd.rs/zustand/getting-started/introduction', type: 'docs' },
            { label: 'Zustand Playground', url: 'https://codesandbox.io/s/zustand-demo', type: 'playground' },
            { label: 'Zustand GitHub', url: 'https://github.com/pmndrs/zustand', type: 'github' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Zustand Counter (No Provider!)" editCode={zustandCounterEditCode}><ZustandCounterDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Zustand — Basic Store"
                    code={`import { create } from 'zustand'

// ─ 1. Define store (state + actions together) ─
interface CounterStore {
  count: number
  increment: () => void
  decrement: () => void
  incrementBy: (n: number) => void
  reset: () => void
}

export const useCounterStore = create<CounterStore>()((set, get) => ({
  count: 0,
  
  // ─ set: update state (like setState) ─
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  incrementBy: (n) => set((state) => ({ count: state.count + n })),
  reset: () => set({ count: 0 }), // pass object directly for simple updates
  
  // ─ get: read state inside an action ─
  double: () => set({ count: get().count * 2 }),
}))

// ─ 2. Use in any component (no Provider!) ─
function Counter() {
  // Subscribe to whole store
  const { count, increment, decrement } = useCounterStore()
  
  // ✅ Or subscribe to slice (prevents re-renders)
  const count   = useCounterStore((state) => state.count)
  const actions = useCounterStore((state) => ({ increment: state.increment }))
  
  return (
    <div>
      <span>{count}</span>
      <button onClick={increment}>+</button>
    </div>
  )
}

// ─ 3. Use outside React (e.g., in event listeners) ─
const { count, increment } = useCounterStore.getState()
useCounterStore.setState({ count: 0 })

// ─ 4. Subscribe to changes ─
const unsub = useCounterStore.subscribe(
  (state) => console.log('count changed:', state.count)
)`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Persist Middleware — Survives Refresh"
          description="The persist middleware syncs your store with localStorage (or sessionStorage) automatically. State rehydrates on page load."
          level="intermediate"
          resources={[
            { label: 'Persist Middleware', url: 'https://docs.pmnd.rs/zustand/integrations/persisting-store-data', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Persisted Preferences" editCode={zustandPrefsEditCode}><UserPrefsDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Zustand — persist middleware"
                    code={`import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const useUserPrefsStore = create<UserPrefsStore>()(
  persist(
    (set) => ({
      theme: 'dark',
      language: 'en',
      notifications: true,
      toggleTheme: () => set((s) => ({
        theme: s.theme === 'dark' ? 'light' : 'dark',
      })),
      setLanguage: (lang) => set({ language: lang }),
    }),
    {
      name: 'user-preferences', // localStorage key
      storage: createJSONStorage(() => localStorage), // default
      // or: sessionStorage, custom storage (IndexedDB, AsyncStorage, etc.)
      
      // Partial persistence: only persist certain fields
      partialize: (state) => ({ theme: state.theme, language: state.language }),
      
      // Migration: handle schema changes between versions
      version: 2,
      migrate: (persistedState: any, version) => {
        if (version === 0) return { ...persistedState, notifications: true }
        if (version === 1) return { ...persistedState, language: 'en' }
        return persistedState
      },
    }
  )
)`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Immer Middleware — Mutable Syntax"
          description="The immer middleware lets you write mutable code (like Redux Toolkit) while Immer ensures immutability behind the scenes."
          level="intermediate"
          resources={[
            { label: 'Immer Middleware', url: 'https://docs.pmnd.rs/zustand/integrations/immer-middleware', type: 'docs' },
            { label: 'Immer Docs', url: 'https://immerjs.github.io/immer/', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Notes Store (Immer)" editCode={notesEditCode}><NotesDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Zustand — immer middleware"
                    code={`import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

export const useNotesStore = create<NotesStore>()(
  immer((set) => ({
    notes: [],
    
    // ─ Write mutably — Immer handles immutability ─
    addNote: (title, body) =>
      set((state) => {
        state.notes.unshift({ id: Date.now().toString(), title, body, tags: [], pinned: false })
      }),
    
    // ─ Nested updates without spreading ─
    updateNote: (id, updates) =>
      set((state) => {
        const note = state.notes.find((n) => n.id === id)
        if (note) Object.assign(note, updates) // direct mutation!
      }),
    
    addTag: (id, tag) =>
      set((state) => {
        const note = state.notes.find((n) => n.id === id)
        if (note && !note.tags.includes(tag)) {
          note.tags.push(tag) // just push!
        }
      }),
    
    deleteNote: (id) =>
      set((state) => {
        state.notes = state.notes.filter((n) => n.id !== id)
      }),
  }))
)`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="subscribeWithSelector & Slice Pattern"
          description="subscribeWithSelector enables reactive subscriptions to specific state slices. The slice pattern splits large stores into composable modules."
          level="advanced"
          resources={[
            { label: 'Slices Pattern', url: 'https://docs.pmnd.rs/zustand/guides/slices-pattern', type: 'docs' },
            { label: 'subscribeWithSelector', url: 'https://docs.pmnd.rs/zustand/middlewares/subscribe-with-selector', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              {
                label: 'Timer Demo',
                content: <DemoWrapper title="Timer (subscribeWithSelector)" editCode={timerEditCode}><TimerDemo /></DemoWrapper>,
              },
              {
                label: 'Wildlife Demo',
                content: <DemoWrapper title="Wildlife Store (Slice Pattern)" editCode={wildlifeEditCode}><WildlifeDemo /></DemoWrapper>,
              },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="subscribeWithSelector + Slice Pattern"
                    code={`// ─ subscribeWithSelector ─
import { subscribeWithSelector } from 'zustand/middleware'

const useStore = create<Store>()(
  subscribeWithSelector((set) => ({
    fish: 10,
    addFish: () => set((s) => ({ fish: s.fish + 1 })),
  }))
)

// Subscribe to specific slice, with equality check
const unsub = useStore.subscribe(
  (state) => state.fish,   // selector
  (fish, prevFish) => {    // callback with new + old value
    if (fish === 0) console.log('All fish eaten!')
  },
  { equalityFn: shallow, fireImmediately: true }
)

// ─ Slice Pattern: composable stores ─
type BearSlice = { bears: number; addBear: () => void }
type FishSlice  = { fish: number;  eatFish: () => void }
type Store      = BearSlice & FishSlice

const createBearSlice = (set: SetState<Store>): BearSlice => ({
  bears: 0,
  addBear: () => set((s) => ({ bears: s.bears + 1 })),
})

const createFishSlice = (set: SetState<Store>): FishSlice => ({
  fish: 10,
  eatFish: () => set((s) => ({ fish: Math.max(0, s.fish - 1) })),
})

// Compose slices
export const useMyStore = create<Store>()((...a) => ({
  ...createBearSlice(...a),
  ...createFishSlice(...a),
}))`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>
      </div>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">🐻 Zustand Resources</h3>
        <ResourceLinks links={[
          { label: 'Zustand Official Docs', url: 'https://docs.pmnd.rs/zustand/getting-started/introduction', type: 'docs' },
          { label: 'Zustand GitHub (40k+ ⭐)', url: 'https://github.com/pmndrs/zustand', type: 'github' },
          { label: 'Zustand Playground', url: 'https://codesandbox.io/s/zustand-demo-8d97h', type: 'playground' },
          { label: 'Zustand vs Redux', url: 'https://blog.logrocket.com/zustand-vs-redux-rethinking-state-management-react/', type: 'article' },
          { label: 'Zustand StackBlitz', url: 'https://stackblitz.com/edit/zustand-demo', type: 'playground' },
          { label: 'Immer Docs', url: 'https://immerjs.github.io/immer/', type: 'docs' },
        ]} />
      </div>
    </PageWrapper>
  )
}
