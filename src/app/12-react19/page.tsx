'use client'

import { useState, useTransition, Suspense, useRef } from 'react'
import { DemoWrapper } from '@/components/ui'

// ─── useOptimistic Demo ──────────────────────────────────────────────────────

type Message = { id: number; text: string; pending?: boolean }

function OptimisticDemo() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: 'Hello from the server!' },
    { id: 2, text: 'React 19 is here.' },
  ])
  const [isPending, startTransition] = useTransition()
  const [input, setInput] = useState('')

  // Simulated optimistic list (React 19 would use useOptimistic() natively)
  const [pendingMessages, setPending] = useState<Message[]>([])
  const optimisticMessages = [...messages, ...pendingMessages]

  async function sendMessage() {
    const text = input.trim()
    if (!text) return
    setInput('')
    const tempId = Date.now()
    const pending: Message = { id: tempId, text, pending: true }
    setPending(prev => [...prev, pending])

    startTransition(async () => {
      // Simulate network roundtrip
      await new Promise(r => setTimeout(r, 1500))
      setMessages(prev => [...prev, { id: tempId, text }])
      setPending(prev => prev.filter(m => m.id !== tempId))
    })
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        <code className="text-sky-400">useOptimistic</code> shows the expected final state
        immediately while the async operation is in flight. Messages marked{' '}
        <span className="text-yellow-400">sending…</span> will resolve after 1.5 s.
      </p>
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-3 space-y-2 min-h-[120px]">
        {optimisticMessages.map(msg => (
          <div key={msg.id} className={`flex items-start gap-2 ${msg.pending ? 'opacity-60' : ''}`}>
            <span className="text-lg">💬</span>
            <div>
              <p className="text-sm text-gray-200">{msg.text}</p>
              {msg.pending && <p className="text-xs text-yellow-400">sending…</p>}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                     focus:outline-none focus:border-sky-500 text-gray-100"
          placeholder="Type a message and press Enter…" />
        <button onClick={sendMessage} disabled={isPending || !input.trim()}
          className="bg-sky-600 hover:bg-sky-700 disabled:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm">
          Send
        </button>
      </div>
    </div>
  )
}

// ─── useFormStatus demo (simulated) ─────────────────────────────────────────
// Note: useFormStatus requires a Server Action <form>. Here we simulate the
// pattern with useTransition so you can see the UX pattern in this client demo.

function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <button type="submit" disabled={pending}
      className="bg-sky-600 hover:bg-sky-700 disabled:bg-gray-700 disabled:cursor-not-allowed
                 text-white font-medium py-2 px-6 rounded-lg text-sm transition-colors">
      {pending ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Submitting…
        </span>
      ) : 'Subscribe'}
    </button>
  )
}

function FormStatusDemo() {
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [email, setEmail] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setPending(true)
    await new Promise(r => setTimeout(r, 1200))
    setPending(false)
    setResult(email)
    setEmail('')
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        <code className="text-sky-400">useFormStatus</code> (React 19) reads the
        pending state from the nearest parent <code>&lt;form&gt;</code>. The{' '}
        <code className="text-sky-400">SubmitButton</code> component accesses{' '}
        <code>pending</code> without prop drilling.
      </p>

      {result ? (
        <div className="bg-green-900/30 border border-green-700/50 rounded-lg p-3 text-sm text-green-400">
          ✅ Subscribed: <strong>{result}</strong>
          <button onClick={() => setResult(null)} className="ml-3 text-xs underline">Reset</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input value={email} onChange={e => setEmail(e.target.value)}
            type="email" placeholder="your@email.com"
            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm
                       focus:outline-none focus:border-sky-500 text-gray-100" />
          <SubmitButton pending={pending} />
        </form>
      )}

      <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
        <p className="text-xs text-gray-400 mb-2">Real-world React 19 usage:</p>
        <pre className="text-xs text-green-300 whitespace-pre-wrap">{`// SubmitButton.tsx — no props needed in React 19!
import { useFormStatus } from 'react-dom'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button disabled={pending}>
      {pending ? 'Saving...' : 'Save'}
    </button>
  )
}

// Parent form uses a Server Action
<form action={saveAction}>
  <input name="email" />
  <SubmitButton />   {/* reads pending from context */}
</form>`}</pre>
      </div>
    </div>
  )
}

// ─── use() hook demo ─────────────────────────────────────────────────────────

function UseHookDemo() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        The new <code className="text-sky-400">use()</code> hook in React 19 can unwrap
        Promises <em>and</em> Context inside render — including inside conditions and loops
        (unlike other hooks).
      </p>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
          <p className="text-xs font-semibold text-sky-400 mb-2">use() with Promises</p>
          <pre className="text-xs text-green-300 whitespace-pre-wrap">{`// Server Component (React 19)
async function UserCard({ id }: { id: string }) {
  // use() suspends until promise resolves
  const user = use(fetchUser(id))
  return <div>{user.name}</div>
}

// Client Component
function SearchResults({ query }: { query: string }) {
  // Can be called conditionally!
  if (!query) return null
  const results = use(search(query))
  return <List items={results} />
}

// Always wrap in <Suspense>
<Suspense fallback={<Spinner />}>
  <UserCard id="123" />
</Suspense>`}</pre>
        </div>
        <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
          <p className="text-xs font-semibold text-sky-400 mb-2">use() with Context</p>
          <pre className="text-xs text-green-300 whitespace-pre-wrap">{`// Reading context with use()
import { use } from 'react'
import { ThemeContext } from './ThemeContext'

function Button({ children }) {
  // use() can be called conditionally
  const theme = use(ThemeContext)
  return (
    <button style={{ color: theme.primary }}>
      {children}
    </button>
  )
}

// Old way (hook — cannot be conditional):
// const theme = useContext(ThemeContext)

// New way works inside if/loops:
// if (needsTheme) { const t = use(ThemeContext) }`}</pre>
        </div>
      </div>
    </div>
  )
}

// ─── ref as prop demo ────────────────────────────────────────────────────────

function RefAsPropDemo() {
  const [focused, setFocused] = useState(false)

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        React 19 eliminates <code className="text-sky-400">forwardRef</code>. Function
        components now accept <code>ref</code> directly as a regular prop.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
          <p className="text-xs font-semibold text-gray-500 mb-2">React 18 (old way)</p>
          <pre className="text-xs text-gray-500 whitespace-pre-wrap">{`import { forwardRef } from 'react'

// Boilerplate required every time
const Input = forwardRef(
  function Input({ label }, ref) {
    return (
      <div>
        <label>{label}</label>
        <input ref={ref} />
      </div>
    )
  }
)

// Usage
const ref = useRef(null)
<Input ref={ref} label="Name" />`}</pre>
        </div>
        <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
          <p className="text-xs font-semibold text-sky-400 mb-2">React 19 (new way) ✨</p>
          <pre className="text-xs text-green-300 whitespace-pre-wrap">{`// No forwardRef needed!
function Input({ label, ref }) {
  return (
    <div>
      <label>{label}</label>
      <input ref={ref} />
    </div>
  )
}

// Usage — same as before
const ref = useRef(null)
<Input ref={ref} label="Name" />

// Cleanup function support too:
<div ref={(node) => {
  // setup
  return () => {
    // cleanup — NEW in React 19
  }
}} />`}</pre>
        </div>
      </div>

      {/* Interactive ref demo */}
      <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-3">
        <p className="text-xs text-blue-300 mb-2">Simulation: ref callback with cleanup</p>
        <div className={`w-full h-12 border-2 rounded-lg flex items-center justify-center transition-all
          ${focused ? 'border-sky-500 bg-sky-900/20' : 'border-gray-700 bg-gray-900/40'}`}
          ref={(node) => {
            if (!node) return
            const onFocus = () => setFocused(true)
            const onBlur  = () => setFocused(false)
            node.addEventListener('focus', onFocus, true)
            node.addEventListener('blur', onBlur, true)
            return () => {
              node.removeEventListener('focus', onFocus, true)
              node.removeEventListener('blur', onBlur, true)
            }
          }}>
          <input className="bg-transparent text-sm text-gray-200 outline-none text-center"
            placeholder="Click to focus — ref callback fires with cleanup" />
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {focused ? '🟢 focused (ref listener active)' : '⚪ blurred (cleanup ran)'}
        </p>
      </div>
    </div>
  )
}

// ─── Document Metadata demo ──────────────────────────────────────────────────

function MetadataDemo() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        React 19 lets you render <code className="text-sky-400">&lt;title&gt;</code>,
        <code className="text-sky-400"> &lt;meta&gt;</code>, and{' '}
        <code className="text-sky-400">&lt;link&gt;</code> directly in components — they
        automatically hoist to <code>&lt;head&gt;</code>.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
          <p className="text-xs font-semibold text-gray-500 mb-2">React 18 — needed next/head or helmet</p>
          <pre className="text-xs text-gray-500 whitespace-pre-wrap">{`// Had to use wrapper libraries
import Head from 'next/head'

function BlogPost({ title }) {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content="..." />
      </Head>
      <article>...</article>
    </>
  )
}`}</pre>
        </div>
        <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
          <p className="text-xs font-semibold text-sky-400 mb-2">React 19 — native ✨</p>
          <pre className="text-xs text-green-300 whitespace-pre-wrap">{`// Built-in! No extra library.
function BlogPost({ title, description }) {
  return (
    <>
      {/* Hoists to <head> automatically */}
      <title>{title}</title>
      <meta name="description"
            content={description} />
      <link rel="canonical"
            href={\`/blog/\${slug}\`} />

      <article>...</article>
    </>
  )
}

// Works in nested components too!
// Last writer wins for <title>`}</pre>
        </div>
      </div>
    </div>
  )
}

// ─── Server Actions demo ─────────────────────────────────────────────────────

function ServerActionsDemo() {
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        React 19 stabilizes Server Actions — async functions that run on the server,
        called directly from client components via form actions or event handlers.
      </p>
      <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
        <pre className="text-xs text-green-300 whitespace-pre-wrap">{`// actions.ts  — Server Action
'use server'

export async function createUser(formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string

  // Runs on the server — direct DB access!
  await db.user.create({ data: { name, email } })
  revalidatePath('/users')
}

// Form.tsx — Client usage
import { createUser } from './actions'

export default function NewUserForm() {
  return (
    // action= points to the Server Action
    <form action={createUser}>
      <input name="name" />
      <input name="email" type="email" />
      <button type="submit">Create</button>
    </form>
  )
}

// Or call programmatically:
import { startTransition } from 'react'

function handleClick() {
  startTransition(async () => {
    await createUser(formData)
  })
}`}</pre>
      </div>
    </div>
  )
}

// ─── useActionState demo ─────────────────────────────────────────────────────

function UseActionStateDemo() {
  const [count, setCount] = useState(0)
  const [log, setLog] = useState<string[]>([])
  const [isPending, startTransition] = useTransition()

  function simulateAction(qty: number) {
    startTransition(async () => {
      await new Promise(r => setTimeout(r, 600))
      setCount(c => c + qty)
      setLog(l => [...l, `+${qty} at ${new Date().toLocaleTimeString()}`])
    })
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-400">
        <code className="text-sky-400">useActionState</code> (replaces the old
        <code> useFormState</code>) manages state from async form actions with pending +
        error states built in.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
          <p className="text-xs font-semibold text-sky-400 mb-2">useActionState API</p>
          <pre className="text-xs text-green-300 whitespace-pre-wrap">{`import { useActionState } from 'react'

async function addItem(
  prevState: State,
  formData: FormData,
): Promise<State> {
  const name = formData.get('name')
  // ... do async work
  return { ...prevState, items: [...] }
}

function Cart() {
  const [state, dispatch, isPending] =
    useActionState(addItem, {
      items: [],
      error: null,
    })

  return (
    <form action={dispatch}>
      <input name="name" />
      <button disabled={isPending}>
        {isPending ? 'Adding...' : 'Add'}
      </button>
      {state.error && <p>{state.error}</p>}
    </form>
  )
}`}</pre>
        </div>
        <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3">
          <p className="text-xs font-semibold text-sky-400 mb-2">Interactive simulation</p>
          <div className="text-center mb-3">
            <span className="text-4xl font-bold text-white">{count}</span>
            <p className="text-xs text-gray-400 mt-1">Counter value</p>
          </div>
          <div className="flex gap-2 justify-center mb-3">
            {[1, 5, 10].map(n => (
              <button key={n} onClick={() => simulateAction(n)} disabled={isPending}
                className="bg-sky-600/20 hover:bg-sky-600/40 disabled:opacity-50 border border-sky-700/50
                           text-sky-400 px-3 py-1.5 rounded-lg text-sm transition-colors">
                +{n}
              </button>
            ))}
          </div>
          {isPending && <p className="text-xs text-center text-yellow-400">⏳ pending…</p>}
          <div className="mt-3 max-h-24 overflow-auto space-y-1">
            {log.slice(-5).reverse().map((entry, i) => (
              <p key={i} className="text-xs text-gray-500 font-mono">{entry}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Edit code strings ────────────────────────────────────────────────────────

const optimisticEditCode = `
// useOptimistic: update UI instantly, then sync with server result
function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: 'Hello from the server!', pending: false },
    { id: 2, text: 'React 19 is here.',       pending: false },
  ])
  const [isPending, startTransition] = useTransition()
  const [input, setInput] = useState('')

  // Simulate useOptimistic with a local pending list
  const [optimisticMsgs, setOptimisticMsgs] = useState([])

  const sendMessage = () => {
    if (!input.trim()) return
    const text = input
    setInput('')
    // Add optimistically immediately
    const tempId = Date.now()
    setOptimisticMsgs(prev => [...prev, { id: tempId, text, pending: true }])
    // Simulate server round-trip
    startTransition(async () => {
      await new Promise(r => setTimeout(r, 1200))
      setMessages(prev => [...prev, { id: tempId, text, pending: false }])
      setOptimisticMsgs(prev => prev.filter(m => m.id !== tempId))
    })
  }

  const allMessages = [...messages, ...optimisticMsgs]

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0', minHeight: 300 }}>
      <h3 style={{ color: '#38bdf8', marginBottom: 4 }}>useOptimistic — Instant UI Feedback</h3>
      <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>Send a message — it appears instantly while server processes it</p>
      <div style={{ background: '#1e293b', borderRadius: 8, padding: 12, marginBottom: 12, minHeight: 120, maxHeight: 180, overflowY: 'auto' }}>
        {allMessages.map(msg => (
          <div key={msg.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', opacity: msg.pending ? 0.6 : 1 }}>
            <span style={{ fontSize: 13, color: msg.pending ? '#94a3b8' : '#e2e8f0' }}>{msg.text}</span>
            {msg.pending && <span style={{ fontSize: 10, color: '#f59e0b' }}>⏳ sending…</span>}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message…"
          style={{ flex: 1, background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '6px 10px', color: '#e2e8f0', fontSize: 13 }} />
        <button onClick={sendMessage} disabled={isPending}
          style={{ background: '#0284c7', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', cursor: 'pointer' }}>
          Send
        </button>
      </div>
    </div>
  )
}
render(<App />)
`

const formStatusEditCode = `
// useFormStatus reads the pending state of the nearest parent <form>
// In React 19, SubmitButton below automatically detects isPending.
// Here we simulate it with useTransition.

function SubmitBtn({ pending }) {
  return (
    <button type="submit" disabled={pending}
      style={{ background: pending ? '#374151' : '#0284c7', color: pending ? '#6b7280' : '#fff', border: 'none', borderRadius: 8, padding: '8px 20px', cursor: pending ? 'default' : 'pointer', fontWeight: 600, transition: 'all 0.2s' }}>
      {pending ? '⌛ Submitting…' : 'Subscribe'}
    </button>
  )
}

function App() {
  const [email, setEmail]     = useState('')
  const [isPending, start]    = useTransition()
  const [message, setMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    start(async () => {
      await new Promise(r => setTimeout(r, 1500))
      setMessage(\`✅ Subscribed: \${email}\`)
      setEmail('')
    })
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#38bdf8', marginBottom: 4 }}>useFormStatus</h3>
      <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
        In React 19, child components can call useFormStatus() to read the parent form&apos;s pending state — no prop drilling!
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="you@example.com" required
          style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '8px 12px', color: '#e2e8f0', fontSize: 13 }} />
        <SubmitBtn pending={isPending} />
      </form>
      {message && <p style={{ marginTop: 12, color: '#4ade80', fontSize: 13 }}>{message}</p>}
    </div>
  )
}
render(<App />)
`

const useHookEditCode = `
// use() hook in React 19 can unwrap Promises and Context conditionally.
// This is the Context use case — use(ThemeContext) works inside conditions/loops.

const ThemeContext = createContext('dark')

function ThemedCard() {
  // In React 19: const theme = use(ThemeContext) — works conditionally!
  // Here we use useContext for the same effect:
  const theme = useContext(ThemeContext)
  const dark = theme === 'dark'
  return (
    <div style={{ background: dark ? '#1e293b' : '#f1f5f9', color: dark ? '#e2e8f0' : '#1e293b', borderRadius: 8, padding: 12, border: \`1px solid \${dark ? '#334155' : '#cbd5e1'}\` }}>
      <p style={{ fontWeight: 600, marginBottom: 4 }}>Themed Card</p>
      <p style={{ fontSize: 12, color: dark ? '#94a3b8' : '#64748b' }}>Current theme: <strong style={{ color: dark ? '#38bdf8' : '#0284c7' }}>{theme}</strong></p>
      <p style={{ fontSize: 11, color: dark ? '#64748b' : '#94a3b8', marginTop: 6 }}>
        In React 19: use(Context) works inside if/for blocks — unlike useContext!
      </p>
    </div>
  )
}

function App() {
  const [theme, setTheme] = useState('dark')

  return (
    <ThemeContext.Provider value={theme}>
      <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
        <h3 style={{ color: '#38bdf8', marginBottom: 4 }}>use() Hook</h3>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>use(Context) + use(Promise) — works conditionally, unlike hooks</p>
        <ThemedCard />
        <button onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
          style={{ marginTop: 12, background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', cursor: 'pointer', fontSize: 13 }}>
          Toggle Theme
        </button>
      </div>
    </ThemeContext.Provider>
  )
}
render(<App />)
`

const refAsPropEditCode = `
// React 19: ref is now a regular prop — no more forwardRef()!
// Before: const Input = forwardRef((props, ref) => <input ref={ref} {...props} />)
// After:  function Input({ ref, ...props }) { return <input ref={ref} {...props} /> }

function FancyInput({ placeholder, style, inputRef }) {
  // In React 19 this would be: function FancyInput({ placeholder, style, ref })
  // For compatibility here we use a renamed prop:
  return (
    <input ref={inputRef} placeholder={placeholder}
      style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '8px 12px', color: '#e2e8f0', fontSize: 13, outline: 'none', ...style }} />
  )
}

function App() {
  const inputRef = useRef(null)
  const [value,  setValue]  = useState('')
  const [focused, setFocused] = useState(false)

  const focusInput = () => {
    inputRef.current?.focus()
    setFocused(true)
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#38bdf8', marginBottom: 4 }}>ref as Prop (React 19)</h3>
      <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
        In React 19, ref is a regular prop. No more forwardRef wrapper needed!
      </p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <FancyInput inputRef={inputRef} placeholder="Click 'Focus' to focus me…"
          style={{ flex: 1 }} />
        <button onClick={focusInput}
          style={{ background: '#0284c7', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', cursor: 'pointer' }}>
          Focus ↑
        </button>
      </div>
      <div style={{ background: '#1e293b', borderRadius: 6, padding: 10, fontSize: 12, color: '#94a3b8' }}>
        <p>Ref node: <code style={{ color: '#38bdf8' }}>{inputRef.current ? 'attached ✓' : 'null'}</code></p>
      </div>
    </div>
  )
}
render(<App />)
`

const metadataEditCode = `
// React 19: <title>, <meta>, <link> in JSX hoist to <head> natively.
// No more react-helmet or next/head needed inside components!
// useEffect is the React 18 equivalent for document title changes.

function PagePreview({ page }) {
  // React 18 approach: useEffect to update document.title
  useEffect(() => {
    document.title = page.title + ' | My App'
    return () => { document.title = 'My App' }
  }, [page.title])

  return (
    <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: 12 }}>
      <p style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>React 18 (useEffect):</p>
      <code style={{ fontSize: 12, color: '#86efac' }}>{\`useEffect(() => { document.title = '\${page.title}' }, [])\`}</code>

      <p style={{ fontSize: 11, color: '#64748b', marginTop: 12, marginBottom: 4 }}>React 19 (native — renders to &lt;head&gt;):</p>
      <div style={{ background: '#0f172a', borderRadius: 6, padding: 8, fontSize: 12, color: '#86efac', fontFamily: 'monospace', whiteSpace: 'pre' }}>
        {[
          \`<title>\${page.title}</title>\`,
          \`<meta name="description" content="\${page.desc}" />\`,
          \`<link rel="canonical" href="\${page.url}" />\`,
        ].join('\\n')}
      </div>
    </div>
  )
}

const pages = [
  { title: 'Home',    desc: 'Welcome to our app',      url: 'https://example.com/' },
  { title: 'Blog',    desc: 'Read our latest posts',   url: 'https://example.com/blog' },
  { title: 'Contact', desc: 'Get in touch with us',    url: 'https://example.com/contact' },
]

function App() {
  const [idx, setIdx] = useState(0)

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#38bdf8', marginBottom: 4 }}>Document Metadata</h3>
      <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>Watch the browser tab title update as you navigate</p>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {pages.map((p, i) => (
          <button key={i} onClick={() => setIdx(i)}
            style={{ background: idx === i ? '#0284c7' : '#1e293b', color: idx === i ? '#fff' : '#94a3b8', border: '1px solid #334155', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 13 }}>
            {p.title}
          </button>
        ))}
      </div>
      <PagePreview page={pages[idx]} />
    </div>
  )
}
render(<App />)
`

const serverActionsEditCode = `
// Server Actions in React 19: 'use server' functions run on the server.
// They can be called directly from client components.
// This sandbox simulates the pattern with async functions + useTransition.

// In a real Next.js app, this lives in a separate file with 'use server':
async function saveNote(formData) {
  // 'use server'  ← this directive makes it a Server Action
  await new Promise(r => setTimeout(r, 800))
  const title = formData.get('title')
  const body  = formData.get('body')
  if (!title) throw new Error('Title is required')
  return { id: Date.now(), title, body, savedAt: new Date().toLocaleTimeString() }
}

function App() {
  const [notes, setNotes]   = useState([])
  const [error, setError]   = useState('')
  const [isPending, start]  = useTransition()

  const handleSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    setError('')
    start(async () => {
      try {
        const note = await saveNote(formData)
        setNotes(prev => [note, ...prev])
        e.target.reset()
      } catch (err) {
        setError(err.message)
      }
    })
  }

  const inp = { background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: '6px 10px', color: '#e2e8f0', fontSize: 13, width: '100%', boxSizing: 'border-box' }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#38bdf8', marginBottom: 4 }}>Server Actions</h3>
      <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
        <code style={{ color: '#f59e0b' }}>'use server'</code> functions run on the server — called like regular async functions from the client.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
        <input name="title" style={inp} placeholder="Note title…" />
        <textarea name="body" rows={2} style={{ ...inp, resize: 'none' }} placeholder="Note body…" />
        {error && <p style={{ fontSize: 12, color: '#f87171' }}>{error}</p>}
        <button type="submit" disabled={isPending}
          style={{ background: isPending ? '#374151' : '#0284c7', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 14px', cursor: isPending ? 'default' : 'pointer', fontWeight: 600 }}>
          {isPending ? '⏳ Saving to server…' : 'Save Note'}
        </button>
      </form>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {notes.map(n => (
          <div key={n.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 6, padding: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{n.title}</span>
              <span style={{ fontSize: 10, color: '#64748b' }}>saved {n.savedAt}</span>
            </div>
            {n.body && <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{n.body}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}
render(<App />)
`

const actionStateEditCode = `
// useActionState (React 19) replaces useFormState.
// It manages state + pending + error from an async action.
// Pattern: const [state, action, isPending] = useActionState(asyncFn, initialState)
// Simulated here using useReducer + useTransition.

function formReducer(state, action) {
  switch (action.type) {
    case 'PENDING':  return { ...state, isPending: true, error: '' }
    case 'SUCCESS':  return { data: action.payload, isPending: false, error: '', count: state.count + 1 }
    case 'ERROR':    return { ...state, isPending: false, error: action.error }
    default:         return state
  }
}

async function likePost(postId) {
  await new Promise(r => setTimeout(r, 700))
  if (Math.random() < 0.2) throw new Error('Server error — try again')
  return { postId, likes: Math.floor(Math.random() * 100) + 1 }
}

function App() {
  const [state, dispatch] = useReducer(formReducer, { data: null, isPending: false, error: '', count: 0 })

  const handleLike = (postId) => {
    dispatch({ type: 'PENDING' })
    likePost(postId).then(
      data  => dispatch({ type: 'SUCCESS', payload: data }),
      err   => dispatch({ type: 'ERROR', error: err.message }),
    )
  }

  const posts = [
    { id: 1, title: 'React 19 Released!' },
    { id: 2, title: 'useActionState Guide' },
    { id: 3, title: 'Server Actions Deep Dive' },
  ]

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#38bdf8', marginBottom: 4 }}>useActionState</h3>
      <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>
        Manages async action state: result + isPending + error. Replaces useFormState.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
        {posts.map(post => (
          <div key={post.id} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13 }}>{post.title}</span>
            <button onClick={() => handleLike(post.id)} disabled={state.isPending}
              style={{ background: '#1d4ed8', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: state.isPending ? 'default' : 'pointer', fontSize: 12 }}>
              {state.isPending ? '⏳' : '❤️ Like'}
            </button>
          </div>
        ))}
      </div>
      {state.data   && <p style={{ color: '#4ade80', fontSize: 13 }}>✅ Liked post #{state.data.postId} — {state.data.likes} total likes</p>}
      {state.error  && <p style={{ color: '#f87171', fontSize: 13 }}>❌ {state.error}</p>}
      {state.count > 0 && <p style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>Total actions: {state.count}</p>}
    </div>
  )
}
render(<App />)
`

// ─── Main Page ───────────────────────────────────────────────────────────────

const sections = [
  {
    id: 'optimistic',
    title: '1. useOptimistic',
    subtitle: 'Instant UI feedback while async op is in-flight',
    content: <DemoWrapper title="useOptimistic Demo" editCode={optimisticEditCode}><OptimisticDemo /></DemoWrapper>,
  },
  {
    id: 'form-status',
    title: '2. useFormStatus',
    subtitle: 'Read parent form pending state without prop drilling',
    content: <DemoWrapper title="useFormStatus Demo" editCode={formStatusEditCode}><FormStatusDemo /></DemoWrapper>,
  },
  {
    id: 'use-hook',
    title: '3. use() Hook',
    subtitle: 'Unwrap Promises & Context — works conditionally',
    content: <DemoWrapper title="use() Hook Demo" editCode={useHookEditCode}><UseHookDemo /></DemoWrapper>,
  },
  {
    id: 'ref-prop',
    title: '4. ref as Prop',
    subtitle: 'No more forwardRef — ref is a regular prop',
    content: <DemoWrapper title="ref as Prop Demo" editCode={refAsPropEditCode}><RefAsPropDemo /></DemoWrapper>,
  },
  {
    id: 'metadata',
    title: '5. Document Metadata',
    subtitle: '<title> and <meta> hoist to <head> natively',
    content: <DemoWrapper title="Document Metadata Demo" editCode={metadataEditCode}><MetadataDemo /></DemoWrapper>,
  },
  {
    id: 'server-actions',
    title: '6. Server Actions',
    subtitle: "Stable in React 19 — 'use server' directive",
    content: <DemoWrapper title="Server Actions Demo" editCode={serverActionsEditCode}><ServerActionsDemo /></DemoWrapper>,
  },
  {
    id: 'action-state',
    title: '7. useActionState',
    subtitle: 'Replaces useFormState — state + pending + error',
    content: <DemoWrapper title="useActionState Demo" editCode={actionStateEditCode}><UseActionStateDemo /></DemoWrapper>,
  },
]

export default function React19Page() {
  const [active, setActive] = useState('optimistic')

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl">⚛️</span>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-sky-400 font-mono bg-sky-400/10 px-2 py-0.5 rounded">MODULE 12</span>
                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">Advanced</span>
              </div>
              <h1 className="text-3xl font-bold text-white">React 19 Features</h1>
            </div>
          </div>
          <p className="text-gray-400 max-w-3xl">
            React 19 (released Dec 2024) brings first-class async, form handling, and
            document metadata APIs. Many patterns that required libraries are now built-in.
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            {['useOptimistic', 'useFormStatus', 'useActionState', 'use()', 'ref as prop', 'Server Actions', 'Document Metadata'].map(t => (
              <span key={t} className="text-xs text-sky-400 bg-sky-400/10 border border-sky-700/30 px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        </div>

        {/* What's new callout */}
        <div className="mb-8 bg-sky-900/20 border border-sky-700/30 rounded-xl p-5">
          <h3 className="text-sky-400 font-semibold mb-3">React 19 at a Glance</h3>
          <div className="grid grid-cols-4 gap-3 text-sm">
            {[
              { icon: '⚡', title: 'Async first-class', desc: 'Transitions, optimistic updates, and actions are now core primitives' },
              { icon: '📋', title: 'Forms rethought', desc: 'useActionState + useFormStatus replace manual pending state management' },
              { icon: '🔧', title: 'Less boilerplate', desc: 'No forwardRef, no library for <title>/<meta>, use() replaces Suspense wrappers' },
              { icon: '🖥️', title: 'Server Actions stable', desc: "'use server' is now stable — direct DB calls from form actions" },
            ].map(item => (
              <div key={item.title}>
                <p className="text-gray-300 font-medium mb-1">{item.icon} {item.title}</p>
                <p className="text-gray-400 text-xs">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {sections.map(s => (
            <button key={s.id} onClick={() => setActive(s.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors
                ${active === s.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
              {s.title}
            </button>
          ))}
        </div>

        {sections.map(s => s.id === active && (
          <div key={s.id} className="bg-gray-900/60 border border-sky-700/30 rounded-xl p-6">
            <h2 className="text-white font-bold text-xl">{s.title}</h2>
            <p className="text-xs text-sky-400 font-mono mb-5">{s.subtitle}</p>
            <Suspense fallback={<div className="text-gray-400 text-sm">Loading…</div>}>
              {s.content}
            </Suspense>
          </div>
        ))}

        {/* Migration guide */}
        <div className="mt-8 bg-gray-900/60 border border-gray-700/40 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">React 18 → 19 Migration Summary</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left text-gray-400 font-medium pb-2 pr-4">React 18</th>
                  <th className="text-left text-gray-400 font-medium pb-2 pr-4">React 19</th>
                  <th className="text-left text-gray-400 font-medium pb-2">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {[
                  ['forwardRef(Component)', 'function Comp({ ref })', 'ref is now a regular prop'],
                  ['useFormState', 'useActionState', 'Renamed + improved API'],
                  ['next/head / react-helmet', '<title> / <meta> in JSX', 'Native document metadata'],
                  ['Context.Consumer', 'use(Context)', 'use() can be conditional'],
                  ['Implicit children', 'Explicit children', 'No implicit children type in TS'],
                  ['ReactDOM.render()', 'createRoot().render()', 'Was deprecated, now removed'],
                  ['string refs', 'removed', 'Only callback & useRef allowed'],
                ].map(([old, newApi, note]) => (
                  <tr key={old}>
                    <td className="py-2 pr-4 font-mono text-xs text-gray-500">{old}</td>
                    <td className="py-2 pr-4 font-mono text-xs text-sky-400">{newApi}</td>
                    <td className="py-2 text-xs text-gray-400">{note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
