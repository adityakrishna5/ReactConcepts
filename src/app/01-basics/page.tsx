'use client'

import { useState, Fragment } from 'react'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, WarningBox, Tabs, ResourceLinks } from '@/components/ui'

// ─── JSX Demo ──────────────────────────────────────────────────────────────────
function JSXDemo() {
  const name = 'React Learner'
  const isLoggedIn = true
  const skills = ['TypeScript', 'React', 'Next.js']

  return (
    <div className="space-y-3">
      {/* JSX Expression */}
      <p className="text-gray-300 text-sm">Hello, <span className="text-blue-400 font-semibold">{name}</span>!</p>

      {/* Conditional rendering */}
      {isLoggedIn ? (
        <span className="badge bg-green-900/50 text-green-400 text-xs px-2 py-1 rounded-full">✓ Logged in</span>
      ) : (
        <span className="badge bg-red-900/50 text-red-400 text-xs px-2 py-1 rounded-full">✗ Logged out</span>
      )}

      {/* List rendering */}
      <div className="flex gap-2 flex-wrap">
        {skills.map((skill) => (
          <span key={skill} className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded">
            {skill}
          </span>
        ))}
      </div>
    </div>
  )
}

// ─── Props Demo ────────────────────────────────────────────────────────────────
interface UserCardProps {
  name: string
  role: string
  avatar?: string
  online?: boolean
}

function UserCard({ name, role, avatar, online = false }: UserCardProps) {
  return (
    <div className="flex items-center gap-3 bg-gray-800 rounded-lg p-3">
      <div className="relative">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
          {avatar ?? name[0]}
        </div>
        {online && (
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-800" />
        )}
      </div>
      <div>
        <p className="text-white text-sm font-medium">{name}</p>
        <p className="text-gray-400 text-xs">{role}</p>
      </div>
    </div>
  )
}

// ─── State Demo ────────────────────────────────────────────────────────────────
function StateDemo() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState('')
  const [color, setColor] = useState('#3b82f6')

  return (
    <div className="space-y-4">
      {/* Numeric state */}
      <div className="flex items-center gap-3">
        <button onClick={() => setCount(c => c - 1)} className="w-8 h-8 bg-gray-700 hover:bg-gray-600 rounded-full text-white font-bold transition-colors">-</button>
        <span className="text-2xl font-bold text-white w-12 text-center">{count}</span>
        <button onClick={() => setCount(c => c + 1)} className="w-8 h-8 bg-blue-600 hover:bg-blue-500 rounded-full text-white font-bold transition-colors">+</button>
        <button onClick={() => setCount(0)} className="text-xs text-gray-500 hover:text-gray-400 transition-colors ml-2">reset</button>
      </div>

      {/* String state */}
      <div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type something..."
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm w-full focus:outline-none focus:border-blue-500 transition-colors"
        />
        {text && <p className="text-gray-400 text-xs mt-1">You typed: <span className="text-white">"{text}"</span> ({text.length} chars)</p>}
      </div>

      {/* Color picker state */}
      <div className="flex items-center gap-3">
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
        <div className="h-4 w-24 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-gray-400 text-xs font-mono">{color}</span>
      </div>
    </div>
  )
}

// ─── Events Demo ─────────────────────────────────────────────────────────────
function EventsDemo() {
  const [lastEvent, setLastEvent] = useState('')
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [dragCount, setDragCount] = useState(0)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setLastEvent('onClick fired!')}
          className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          Click me
        </button>
        <button
          onDoubleClick={() => setLastEvent('onDoubleClick fired!')}
          className="text-sm bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg transition-colors"
        >
          Double click
        </button>
        <input
          onFocus={() => setLastEvent('onFocus – input focused')}
          onBlur={() => setLastEvent('onBlur – input lost focus')}
          onChange={(e) => setLastEvent(`onChange: "${e.target.value}"`)}
          onKeyDown={(e) => setLastEvent(`onKeyDown: ${e.key}`)}
          placeholder="Focus / type here"
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-green-500"
        />
      </div>
      <div
        className="bg-gray-800 rounded-lg p-3 h-16 flex items-center justify-center text-xs text-gray-400 border border-dashed border-gray-700 cursor-crosshair"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          setPosition({ x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) })
          setLastEvent(`onMouseMove: (${Math.round(e.clientX - rect.left)}, ${Math.round(e.clientY - rect.top)})`)
        }}
      >
        Move mouse here — ({position.x}, {position.y})
      </div>
      {lastEvent && (
        <p className="text-green-400 text-xs font-mono bg-gray-900 px-3 py-2 rounded-lg border border-gray-800">
          ▶ {lastEvent}
        </p>
      )}
    </div>
  )
}

// ─── Forms Demo ─────────────────────────────────────────────────────────────
function FormsDemo() {
  const [formData, setFormData] = useState({ username: '', email: '', role: 'developer', agree: false })
  const [submitted, setSubmitted] = useState(false)

  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement
    setFormData(prev => ({
      ...prev,
      [target.name]: target.type === 'checkbox' ? target.checked : target.value,
    }))
  }

  if (submitted) {
    return (
      <div className="bg-green-950/30 border border-green-800/50 rounded-lg p-4">
        <p className="text-green-400 font-medium text-sm mb-2">✓ Form Submitted!</p>
        <pre className="text-green-300 text-xs">{JSON.stringify(formData, null, 2)}</pre>
        <button onClick={() => setSubmitted(false)} className="mt-3 text-xs text-green-500 hover:text-green-400">Reset</button>
      </div>
    )
  }

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); setSubmitted(true) }}
      className="space-y-3"
    >
      <input
        name="username"
        value={formData.username}
        onChange={handle}
        placeholder="Username"
        required
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
      />
      <input
        name="email"
        type="email"
        value={formData.email}
        onChange={handle}
        placeholder="Email"
        required
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
      />
      <select
        name="role"
        value={formData.role}
        onChange={handle}
        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
      >
        <option value="developer">Developer</option>
        <option value="designer">Designer</option>
        <option value="manager">Manager</option>
      </select>
      <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
        <input
          name="agree"
          type="checkbox"
          checked={formData.agree}
          onChange={handle}
          className="w-4 h-4 rounded accent-blue-600"
        />
        I agree to the terms
      </label>
      <button
        type="submit"
        disabled={!formData.agree}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium py-2 rounded-lg transition-colors"
      >
        Submit Form
      </button>
    </form>
  )
}

// ─── Fragments & Keys Demo ─────────────────────────────────────────────────────
function FragmentsDemo() {
  const items = ['Apple 🍎', 'Banana 🍌', 'Cherry 🍒', 'Mango 🥭']
  return (
    <Fragment>
      {/* Fragment avoids extra DOM wrapper */}
      <p className="text-gray-400 text-xs mb-2">Fragment wraps these without adding a DOM element:</p>
      <ul className="space-y-1">
        {items.map((item, index) => (
          // key must be on the outermost element in the loop
          <li key={item} className="flex items-center gap-2 text-sm text-gray-300">
            <span className="text-gray-600 font-mono text-xs w-4">{index}</span>
            {item}
          </li>
        ))}
      </ul>
    </Fragment>
  )
}

// ─── Edit code snippets (react-live, plain JS, must end with render(<.../>)) ──

const jsxEditCode = `function App() {
  const name = 'React Learner'
  const isLoggedIn = true
  const skills = ['TypeScript', 'React', 'Next.js']

  return (
    <div style={{display:'flex',flexDirection:'column',gap:12,padding:16}}>
      <p style={{color:'#93c5fd',margin:'0 0 4px'}}>
        Hello, <strong style={{color:'white'}}>{name}</strong>!
      </p>
      {isLoggedIn
        ? <span style={{background:'#14532d',color:'#4ade80',borderRadius:999,padding:'2px 10px',fontSize:12}}>✓ Logged in</span>
        : <span style={{background:'#450a0a',color:'#f87171',borderRadius:999,padding:'2px 10px',fontSize:12}}>✗ Logged out</span>
      }
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
        {skills.map(skill => (
          <span key={skill} style={{background:'#1f2937',color:'#d1d5db',borderRadius:6,padding:'2px 8px',fontSize:12}}>
            {skill}
          </span>
        ))}
      </div>
    </div>
  )
}
render(<App />)`

const propsEditCode = `function UserCard({ name, role, online }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:12,background:'#1f2937',borderRadius:8,padding:12,marginBottom:8}}>
      <div style={{position:'relative'}}>
        <div style={{
          width:40,height:40,borderRadius:'50%',
          background:'linear-gradient(135deg,#3b82f6,#9333ea)',
          display:'flex',alignItems:'center',justifyContent:'center',
          color:'white',fontWeight:'bold',fontSize:14
        }}>{name[0]}</div>
        {online && (
          <span style={{
            position:'absolute',bottom:-2,right:-2,
            width:12,height:12,background:'#22c55e',
            borderRadius:'50%',border:'2px solid #1f2937'
          }} />
        )}
      </div>
      <div>
        <p style={{color:'white',fontSize:14,fontWeight:500,margin:0}}>{name}</p>
        <p style={{color:'#9ca3af',fontSize:12,margin:0}}>{role}</p>
      </div>
    </div>
  )
}

function App() {
  return (
    <div style={{padding:8}}>
      <UserCard name="Alice Chen" role="Senior Engineer" online={true} />
      <UserCard name="Bob Smith" role="Designer" online={false} />
      <UserCard name="Carol Jones" role="Product Manager" online={true} />
    </div>
  )
}
render(<App />)`

const stateEditCode = `function App() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState('')
  const [color, setColor] = useState('#3b82f6')

  return (
    <div style={{display:'flex',flexDirection:'column',gap:16,padding:16}}>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <button
          onClick={() => setCount(c => c - 1)}
          style={{width:32,height:32,borderRadius:'50%',background:'#374151',border:'none',color:'white',fontSize:18,cursor:'pointer'}}
        >-</button>
        <span style={{color:'white',fontSize:24,fontWeight:'bold',minWidth:40,textAlign:'center'}}>{count}</span>
        <button
          onClick={() => setCount(c => c + 1)}
          style={{width:32,height:32,borderRadius:'50%',background:'#2563eb',border:'none',color:'white',fontSize:18,cursor:'pointer'}}
        >+</button>
        <button
          onClick={() => setCount(0)}
          style={{background:'none',border:'1px solid #4b5563',borderRadius:6,color:'#9ca3af',padding:'2px 10px',cursor:'pointer',fontSize:12}}
        >reset</button>
      </div>
      <div>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Type something..."
          style={{background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:14,width:'100%',boxSizing:'border-box'}}
        />
        {text && (
          <p style={{color:'#9ca3af',fontSize:12,marginTop:4}}>
            You typed: <span style={{color:'white'}}>&quot;{text}&quot;</span> ({text.length} chars)
          </p>
        )}
      </div>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{width:32,height:32,borderRadius:4,cursor:'pointer',border:'none'}} />
        <div style={{height:16,width:96,borderRadius:999,background:color}} />
        <span style={{color:'#9ca3af',fontSize:12,fontFamily:'monospace'}}>{color}</span>
      </div>
    </div>
  )
}
render(<App />)`

const eventsEditCode = `function App() {
  const [log, setLog] = useState([])
  const addLog = (msg) => setLog(prev => [msg, ...prev].slice(0, 5))

  return (
    <div style={{display:'flex',flexDirection:'column',gap:12,padding:16}}>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
        <button
          onClick={() => addLog('Clicked!')}
          style={{background:'#2563eb',borderRadius:8,border:'none',color:'white',padding:'8px 16px',cursor:'pointer'}}
        >Click Me</button>
        <input
          onChange={e => addLog('Typed: "' + e.target.value + '"')}
          placeholder="Type here..."
          style={{background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:14}}
        />
        <button
          onMouseEnter={() => addLog('Mouse enter')}
          onMouseLeave={() => addLog('Mouse leave')}
          style={{background:'#7c3aed',borderRadius:8,border:'none',color:'white',padding:'8px 16px',cursor:'pointer'}}
        >Hover Me</button>
      </div>
      <div style={{background:'#111827',borderRadius:8,padding:12,minHeight:80}}>
        {log.length === 0
          ? <p style={{color:'#4b5563',fontSize:12,margin:0}}>No events yet...</p>
          : log.map((entry, i) => (
              <p key={i} style={{color:'#d1d5db',fontSize:12,margin:'2px 0',opacity:1 - i * 0.15}}>{entry}</p>
            ))
        }
      </div>
    </div>
  )
}
render(<App />)`

const formsEditCode = `function App() {
  const [form, setForm] = useState({ name: '', email: '', role: 'developer' })
  const [submitted, setSubmitted] = useState(null)

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))
  const handleSubmit = (e) => { e.preventDefault(); setSubmitted({ ...form }) }

  const input = {
    width:'100%',background:'#1f2937',border:'1px solid #374151',
    borderRadius:8,padding:'8px 12px',color:'white',fontSize:14,boxSizing:'border-box'
  }

  if (submitted) return (
    <div style={{padding:16}}>
      <div style={{background:'#14532d',borderRadius:8,padding:12,marginBottom:12}}>
        <p style={{color:'#4ade80',fontWeight:600,margin:'0 0 4px'}}>Submitted!</p>
        <p style={{color:'#86efac',fontSize:13,margin:0}}>Name: {submitted.name}</p>
        <p style={{color:'#86efac',fontSize:13,margin:0}}>Email: {submitted.email}</p>
        <p style={{color:'#86efac',fontSize:13,margin:0}}>Role: {submitted.role}</p>
      </div>
      <button onClick={() => setSubmitted(null)} style={{background:'#374151',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer'}}>
        Reset
      </button>
    </div>
  )

  return (
    <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:12,padding:16}}>
      <input value={form.name} onChange={update('name')} placeholder="Full name" required style={input} />
      <input value={form.email} onChange={update('email')} placeholder="Email" type="email" required style={input} />
      <select value={form.role} onChange={update('role')} style={{...input,cursor:'pointer'}}>
        <option value="developer">Developer</option>
        <option value="designer">Designer</option>
        <option value="manager">Manager</option>
      </select>
      <button type="submit" style={{background:'#2563eb',border:'none',borderRadius:8,color:'white',padding:'10px 20px',cursor:'pointer',fontWeight:600}}>
        Submit
      </button>
    </form>
  )
}
render(<App />)`

const fragmentsEditCode = `function App() {
  const products = [
    { id: 1, name: 'TypeScript', category: 'Language', tag: 'Free' },
    { id: 2, name: 'React', category: 'Library', tag: 'Free' },
    { id: 3, name: 'Next.js', category: 'Framework', tag: 'Free' },
    { id: 4, name: 'Tailwind CSS', category: 'Styling', tag: 'Free' },
  ]

  return (
    <div style={{padding:12}}>
      <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
        <thead>
          <tr>
            {['Name', 'Category', 'Tag'].map(h => (
              <th key={h} style={{color:'#6b7280',textAlign:'left',padding:'4px 8px',borderBottom:'1px solid #374151'}}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <Fragment key={p.id}>
              <tr>
                <td style={{color:'white',padding:'6px 8px'}}>{p.name}</td>
                <td style={{color:'#93c5fd',padding:'6px 8px'}}>{p.category}</td>
                <td style={{color:'#4ade80',padding:'6px 8px'}}>{p.tag}</td>
              </tr>
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}
render(<App />)`

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function BasicsPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🧱"
        title="React Basics"
        subtitle="The fundamental building blocks every React developer must master"
        level="Beginner"
      />

      <InfoBox title="What is React?">
        React is a declarative, component-based JavaScript library for building user interfaces.
        It uses a Virtual DOM to perform minimal DOM updates, making UIs fast. 
        Key principle: <strong>UI = f(state)</strong> — your UI is a pure function of your state.
      </InfoBox>

      <div className="space-y-4">
        {/* ── JSX ─────────────────────────────────────── */}
        <ConceptCard
          title="JSX — JavaScript XML"
          description="JSX is syntactic sugar for React.createElement(). It lets you write HTML-like syntax inside JavaScript. Babel transpiles it to regular JS."
          level="beginner"
          resources={[
            { label: 'JSX Docs', url: 'https://react.dev/learn/writing-markup-with-jsx', type: 'docs' },
            { label: 'JSX in Depth', url: 'https://legacy.reactjs.org/docs/jsx-in-depth.html', type: 'article' },
            { label: 'Try JSX', url: 'https://babeljs.io/repl', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              {
                label: 'Live Demo',
                content: <DemoWrapper title="JSX Features" editCode={jsxEditCode}><JSXDemo /></DemoWrapper>,
              },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="JSX — Key Rules"
                    code={`// 1. JSX must return a single root element (use Fragment <>...</> if needed)
// 2. Use {} to embed any JavaScript expression
// 3. className instead of class, htmlFor instead of for
// 4. Self-close empty tags: <br /> <img />
// 5. camelCase for attributes: onClick, onChange, tabIndex

const name = 'World'
const isLoggedIn = true
const skills = ['React', 'TS']

function Component() {
  return (
    <>
      {/* Expression in braces */}
      <h1>Hello, {name.toUpperCase()}!</h1>

      {/* Conditional rendering */}
      {isLoggedIn && <p>Welcome back!</p>}
      {isLoggedIn ? <p>Logged in</p> : <p>Please login</p>}

      {/* List with key prop */}
      <ul>
        {skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      {/* Style as object */}
      <div style={{ color: 'blue', fontSize: 16 }}>Styled</div>
    </>
  )
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── Components & Props ──────────────────────── */}
        <ConceptCard
          title="Components & Props"
          description="Components are the building blocks of React UIs. Props are read-only inputs passed from parent to child — think of them as function parameters."
          level="beginner"
          resources={[
            { label: 'Components & Props', url: 'https://react.dev/learn/passing-props-to-a-component', type: 'docs' },
            { label: 'Component Playground', url: 'https://codesandbox.io/s/react-props-xkx8g', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              {
                label: 'Live Demo',
                content: (
                  <DemoWrapper title="Props Demo" editCode={propsEditCode}>
                    <div className="space-y-2">
                      <UserCard name="Alice Chen" role="Senior Engineer" online={true} />
                      <UserCard name="Bob Smith" role="Designer" />
                      <UserCard name="Carol Jones" role="Product Manager" online={true} />
                    </div>
                  </DemoWrapper>
                ),
              },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Props with TypeScript"
                    code={`// 1. Define props interface for type safety
interface UserCardProps {
  name: string          // required
  role: string          // required
  avatar?: string       // optional (?)
  online?: boolean      // optional with default
}

// 2. Destructure props in function signature
function UserCard({ name, role, avatar, online = false }: UserCardProps) {
  return (
    <div className="card">
      <img src={avatar ?? generateAvatar(name)} alt={name} />
      <h3>{name}</h3>
      <p>{role}</p>
      {online && <span className="online-badge">●</span>}
    </div>
  )
}

// 3. Use the component
<UserCard name="Alice" role="Engineer" online />
<UserCard name="Bob" role="Designer" avatar="/bob.jpg" />

// ─ Children prop ─
interface CardProps {
  title: string
  children: React.ReactNode  // anything renderable
}

function Card({ title, children }: CardProps) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <div>{children}</div>  {/* slot for any content */}
    </div>
  )
}

// Usage:
<Card title="My Card">
  <p>Any content here</p>
  <button>Click me</button>
</Card>`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── State ────────────────────────────────────── */}
        <ConceptCard
          title="State — useState"
          description="State is data that changes over time and causes re-renders when updated. useState returns a tuple: [currentValue, setter]. Never mutate state directly."
          level="beginner"
          resources={[
            { label: 'useState Docs', url: 'https://react.dev/reference/react/useState', type: 'docs' },
            { label: 'State: A Component\'s Memory', url: 'https://react.dev/learn/state-a-components-memory', type: 'article' },
            { label: 'Try it', url: 'https://stackblitz.com/edit/react-usestate-demo', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              {
                label: 'Live Demo',
                content: <DemoWrapper title="useState Examples" editCode={stateEditCode}><StateDemo /></DemoWrapper>,
              },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useState — All Patterns"
                    code={`import { useState } from 'react'

// ─ Primitive state ─
const [count, setCount] = useState(0)
const [name, setName] = useState('')
const [isDark, setIsDark] = useState(false)

// ─ Object state ─ (spread the whole object, never mutate directly!)
const [user, setUser] = useState({ name: 'Alice', age: 25 })
// ✅ Correct: create new object
setUser(prev => ({ ...prev, age: 26 }))
// ❌ Wrong: mutating directly (no re-render)
// user.age = 26

// ─ Array state ─
const [items, setItems] = useState<string[]>([])
// Add
setItems(prev => [...prev, 'new item'])
// Remove
setItems(prev => prev.filter(item => item !== 'remove me'))
// Update
setItems(prev => prev.map(item => item === 'old' ? 'new' : item))

// ─ Functional update (when new state depends on previous) ─
setCount(prevCount => prevCount + 1)  // ✅ Safe
setCount(count + 1)                   // ⚠️ Stale closure risk in async

// ─ Lazy initialization (expensive computation) ─
const [data] = useState(() => expensiveComputation())

// ─ Type inference ─
const [user2, setUser2] = useState<{ name: string } | null>(null)`}
                  />
                ),
              },
            ]}
          />
          <WarningBox title="Common Mistake: Direct Mutation">
            Never mutate state directly (<code className="text-xs bg-gray-800 px-1 rounded">state.count++</code>).
            React uses Object.is() comparison — mutated objects have the same reference so React won&apos;t re-render.
            Always return a new value.
          </WarningBox>
        </ConceptCard>

        {/* ── Events ───────────────────────────────────── */}
        <ConceptCard
          title="Event Handling"
          description="React uses SyntheticEvents which wrap native browser events for cross-browser compatibility. Event handlers are camelCase and receive the event as an argument."
          level="beginner"
          resources={[
            { label: 'Event Handling Docs', url: 'https://react.dev/learn/responding-to-events', type: 'docs' },
            { label: 'SyntheticEvent API', url: 'https://react.dev/reference/react-dom/components/common#react-event-object', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Event Demos" editCode={eventsEditCode}><EventsDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Event Handling Patterns"
                    code={`// ─ Inline vs named handler ─
// Inline (simple, but re-created each render)
<button onClick={() => setCount(c => c + 1)}>+</button>

// Named (better for complex logic, pass as prop)
const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.preventDefault()
  e.stopPropagation()  // stop event bubbling
  setCount(c => c + 1)
}
<button onClick={handleClick}>+</button>

// ─ Input change ─
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setValue(e.target.value)         // text inputs
  setChecked(e.target.checked)     // checkboxes
  setFile(e.target.files?.[0])     // file inputs
}

// ─ Form submit ─
const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()  // prevent page reload!
  // process form data...
}
<form onSubmit={handleSubmit}>...</form>

// ─ Passing data to handlers ─
// Use closure:
const handleDelete = (id: number) => () => deleteItem(id)
<button onClick={handleDelete(item.id)}>Delete</button>

// ─ Keyboard events ─
const handleKeyDown = (e: React.KeyboardEvent) => {
  if (e.key === 'Enter') submit()
  if (e.key === 'Escape') cancel()
  if (e.ctrlKey && e.key === 's') save()
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── Forms ───────────────────────────────────── */}
        <ConceptCard
          title="Forms — Controlled vs Uncontrolled"
          description="Controlled components store form data in React state (recommended). Uncontrolled components use refs to access DOM values directly."
          level="beginner"
          resources={[
            { label: 'Forms Docs', url: 'https://react.dev/learn/sharing-state-between-components', type: 'docs' },
            { label: 'React Hook Form', url: 'https://react-hook-form.com', type: 'docs' },
            { label: 'Forms Playground', url: 'https://codesandbox.io/s/react-forms', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Controlled Form" editCode={formsEditCode}><FormsDemo /></DemoWrapper> },
              {
                label: 'Controlled',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Controlled Form — React state drives input values"
                    code={`// ─ CONTROLLED: value comes from state ─
const [value, setValue] = useState('')

<input
  value={value}         // React controls the value
  onChange={(e) => setValue(e.target.value)}
/>

// ─ Generic handler for multiple fields ─
const [form, setForm] = useState({ name: '', email: '', role: 'dev' })

const handleChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
) => {
  setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
}

<input name="name"  value={form.name}  onChange={handleChange} />
<input name="email" value={form.email} onChange={handleChange} />
<select name="role" value={form.role}  onChange={handleChange}>
  <option value="dev">Developer</option>
</select>`}
                  />
                ),
              },
              {
                label: 'Uncontrolled',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Uncontrolled Form — refs access DOM directly"
                    code={`import { useRef } from 'react'

function UncontrolledForm() {
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log(nameRef.current?.value)   // read when needed
    console.log(emailRef.current?.value)
  }

  return (
    <form onSubmit={handleSubmit}>
      <input ref={nameRef} defaultValue="Alice" />
      <input ref={emailRef} type="email" />
      <button type="submit">Submit</button>
    </form>
  )
}

// ─ When to use uncontrolled ─
// • File inputs (always uncontrolled)
// • Integrating with non-React libraries
// • Performance-critical forms (avoid re-renders)`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── Lists & Keys ──────────────────────────────── */}
        <ConceptCard
          title="Lists, Keys & Fragments"
          description="Use .map() to render lists. The key prop helps React identify which items changed. Use Fragment (<></>) to avoid unnecessary wrapper divs."
          level="beginner"
          resources={[
            { label: 'Rendering Lists', url: 'https://react.dev/learn/rendering-lists', type: 'docs' },
            { label: 'Fragments', url: 'https://react.dev/reference/react/Fragment', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Fragments & Keys" editCode={fragmentsEditCode}><FragmentsDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Lists, Keys & Fragments"
                    code={`// ─ Keys ─
// ✅ Use stable unique IDs (from your data)
items.map(item => <Item key={item.id} {...item} />)

// ⚠️ Index as key — only OK for static lists that never reorder
items.map((item, index) => <Item key={index} {...item} />)

// ❌ Random keys — breaks reconciliation!
items.map(item => <Item key={Math.random()} {...item} />)

// ─ Fragments ─
// ❌ Extra div wrapper
function TableRow() {
  return <div><td>Name</td><td>Age</td></div>
}

// ✅ Fragment — no extra DOM element
function TableRow() {
  return (
    <>
      <td>Name</td>
      <td>Age</td>
    </>
  )
}

// ✅ Keyed Fragment (when mapping inside table rows)
{data.map(row => (
  <Fragment key={row.id}>
    <dt>{row.term}</dt>
    <dd>{row.description}</dd>
  </Fragment>
))}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        {/* ── Component Composition ─────────────────────── */}
        <ConceptCard
          title="Component Composition"
          description="Build complex UIs by composing simple components. Prefer composition over inheritance. The children prop, render props, and slot patterns enable powerful composition."
          level="intermediate"
          resources={[
            { label: 'Composition vs Inheritance', url: 'https://react.dev/learn/thinking-in-react', type: 'docs' },
            { label: 'Component Composition', url: 'https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children', type: 'article' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Composition Patterns"
            code={`// ─ 1. Children composition ─
function Card({ children }: { children: React.ReactNode }) {
  return <div className="card">{children}</div>
}

function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="card-header">{children}</div>
}

function CardBody({ children }: { children: React.ReactNode }) {
  return <div className="card-body">{children}</div>
}

// Compose:
<Card>
  <CardHeader><h2>Title</h2></CardHeader>
  <CardBody><p>Content</p></CardBody>
</Card>

// ─ 2. Named slots ─
interface LayoutProps {
  header: React.ReactNode
  sidebar: React.ReactNode
  children: React.ReactNode
}

function Layout({ header, sidebar, children }: LayoutProps) {
  return (
    <div>
      <header>{header}</header>
      <aside>{sidebar}</aside>
      <main>{children}</main>
    </div>
  )
}

// ─ 3. Conditional children ─
function ConditionalWrapper({
  condition,
  wrapper,
  children,
}: {
  condition: boolean
  wrapper: (c: React.ReactNode) => React.ReactElement
  children: React.ReactNode
}) {
  return condition ? <>{wrapper(children)}</> : <>{children}</>
}

// Usage:
<ConditionalWrapper
  condition={isAdmin}
  wrapper={(c) => <AdminBadge>{c}</AdminBadge>}
>
  <UserName />
</ConditionalWrapper>`}
          />
        </ConceptCard>
      </div>

      {/* Resources section */}
      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">📚 React Basics Resources</h3>
        <ResourceLinks links={[
          { label: 'react.dev — Official Tutorial', url: 'https://react.dev/learn', type: 'docs' },
          { label: 'React Playground (CodeSandbox)', url: 'https://codesandbox.io/s/new?template=react-ts', type: 'playground' },
          { label: 'React Devtools (Chrome)', url: 'https://chrome.google.com/webstore/detail/react-developer-tools', type: 'article' },
          { label: 'StackBlitz React TS', url: 'https://stackblitz.com/fork/react-ts', type: 'playground' },
          { label: 'React in 100 Seconds (Fireship)', url: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM', type: 'video' },
          { label: 'Full React Tutorial — Net Ninja', url: 'https://www.youtube.com/watch?v=j942wKiXFu8&list=PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d', type: 'video' },
          { label: 'React source code', url: 'https://github.com/facebook/react', type: 'github' },
          { label: 'Thinking in React', url: 'https://react.dev/learn/thinking-in-react', type: 'article' },
        ]} />
      </div>
    </PageWrapper>
  )
}
