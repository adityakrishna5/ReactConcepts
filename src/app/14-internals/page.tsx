'use client'

import { useState, useEffect, useTransition, useDeferredValue, Suspense } from 'react'
import {
  PageWrapper, SectionHeader, ConceptCard, CodeBlock,
  DemoWrapper, InfoBox, WarningBox, Tabs,
} from '@/components/ui'
import { LiveCodeEditor } from '@/components/LiveCodeEditor'

// ─── Inline Demo: Same component type = state preserved ──────────────────────
function ColoredCounter({ label, bg }: { label: string; bg: string }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    return () => console.log(`${label} unmounted`)
  }, [label])
  return (
    <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-lg text-white text-sm font-mono"
      style={{ background: bg }}>
      <span>{label}: <strong>{n}</strong></span>
      <button
        onClick={() => setN(c => c + 1)}
        className="bg-white/20 hover:bg-white/30 px-2.5 py-0.5 rounded text-xs transition-colors">
        +1
      </button>
    </div>
  )
}

function SameTypeDemo() {
  const [flip, setFlip] = useState(false)
  return (
    <div className="space-y-3 p-4">
      <p className="text-gray-400 text-sm">
        Step 1: click <strong className="text-white">+1</strong> a few times.{' '}
        Step 2: click <strong className="text-white">Toggle Label</strong>.
      </p>
      <div>
        {flip
          ? <ColoredCounter label="Label B" bg="#1d4ed8" />
          : <ColoredCounter label="Label A" bg="#1d4ed8" />}
      </div>
      <button
        onClick={() => setFlip(f => !f)}
        className="bg-indigo-600/80 hover:bg-indigo-500 text-white text-xs px-3 py-1.5 rounded transition-colors">
        Toggle Label (same type)
      </button>
      <p className="text-green-400 text-xs">
        ✅ Count survives! React sees the same component type at the same position → updates props only, no remount.
      </p>
    </div>
  )
}

// ─── Inline Demo: Different component type = full remount ─────────────────────
let mountLog: string[] = []

function SquareBox() {
  const [n, setN] = useState(0)
  useEffect(() => {
    mountLog = [`🔲 SquareBox mounted at ${new Date().toLocaleTimeString()}`, ...mountLog.slice(0, 3)]
    return () => { mountLog = [`🔲 SquareBox unmounted`, ...mountLog.slice(0, 3)] }
  }, [])
  return (
    <div className="inline-flex items-center gap-3 bg-blue-700 px-4 py-2.5 rounded-lg text-white text-sm font-mono">
      <span>■ Square: <strong>{n}</strong></span>
      <button onClick={() => setN(c => c + 1)} className="bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded text-xs">+1</button>
    </div>
  )
}

function CircleBox() {
  const [n, setN] = useState(0)
  useEffect(() => {
    mountLog = [`🔵 CircleBox mounted at ${new Date().toLocaleTimeString()}`, ...mountLog.slice(0, 3)]
    return () => { mountLog = [`🔵 CircleBox unmounted`, ...mountLog.slice(0, 3)] }
  }, [])
  return (
    <div className="inline-flex items-center gap-3 bg-emerald-700 px-4 py-2.5 rounded-full text-white text-sm font-mono">
      <span>● Circle: <strong>{n}</strong></span>
      <button onClick={() => setN(c => c + 1)} className="bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded-full text-xs">+1</button>
    </div>
  )
}

function DiffTypeDemo() {
  const [showSquare, setShowSquare] = useState(true)
  const [, forceRender] = useState(0)
  return (
    <div className="space-y-3 p-4">
      <p className="text-gray-400 text-sm">
        Step 1: click <strong className="text-white">+1</strong> a few times.{' '}
        Step 2: click <strong className="text-white">Switch Shape</strong>.
      </p>
      <div>
        {showSquare ? <SquareBox /> : <CircleBox />}
      </div>
      <button
        onClick={() => { setShowSquare(s => !s); forceRender(n => n + 1) }}
        className="bg-purple-600/80 hover:bg-purple-500 text-white text-xs px-3 py-1.5 rounded transition-colors">
        Switch Shape ({showSquare ? 'Square → Circle' : 'Circle → Square'})
      </button>
      {mountLog.length > 0 && (
        <div className="bg-gray-900 rounded-lg p-3 space-y-1">
          {mountLog.map((msg, i) => (
            <p key={i} className="text-xs font-mono text-gray-400">{msg}</p>
          ))}
        </div>
      )}
      <p className="text-red-400 text-xs">
        ✘ Count resets! Different component type → React unmounts the old tree and mounts a fresh one.
      </p>
    </div>
  )
}

// ─── Inline Demo: useTransition ───────────────────────────────────────────────
function buildHeavyList(q: string): string[] {
  const out: string[] = []
  for (let i = 0; i < 3000; i++) {
    const name = `item-${i}`
    if (!q || name.includes(q.toLowerCase())) out.push(name)
  }
  return out.slice(0, 60)
}

function TransitionDemo() {
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [isPending, startTransition] = useTransition()
  const results = buildHeavyList(query)

  return (
    <div className="p-4 space-y-3">
      <p className="text-gray-400 text-sm">
        Type quickly — the input updates in an <strong className="text-white">urgent lane</strong>,
        the list filters in a <strong className="text-white">transition lane</strong>.
      </p>
      <input
        value={input}
        onChange={e => {
          const val = e.target.value
          setInput(val)                        // urgent
          startTransition(() => setQuery(val)) // low-priority
        }}
        placeholder="Filter 3 000 items…"
        className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-100 focus:outline-none focus:border-indigo-500"
      />
      <div className="h-5 text-xs font-mono text-yellow-400">
        {isPending ? '⏳ rendering list in transition lane…' : ''}
      </div>
      <div className="flex gap-3 text-xs font-mono">
        <span className="text-indigo-400">input (urgent): <span className="text-white">"{input}"</span></span>
        <span className="text-emerald-400">query (transition): <span className="text-white">"{query}"</span></span>
      </div>
      <div className="max-h-48 overflow-auto rounded-lg border border-gray-700">
        {results.map(item => (
          <div key={item} className="px-3 py-1 text-xs text-gray-300 border-b border-gray-800 font-mono">{item}</div>
        ))}
      </div>
    </div>
  )
}

// ─── Inline Demo: useDeferredValue ────────────────────────────────────────────
function DeferredValueDemo() {
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query)
  const isStale = deferred !== query
  const results = buildHeavyList(deferred)

  return (
    <div className="p-4 space-y-3">
      <p className="text-gray-400 text-sm">
        <code className="text-cyan-400">useDeferredValue</code> gives you a "lagging copy" of a value.
        React renders with the old value first, then re-renders with the new one when capacity allows.
      </p>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Type to search…"
        className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-100 focus:outline-none focus:border-cyan-500"
      />
      <div className="flex flex-wrap gap-4 text-xs font-mono">
        <span className="text-cyan-400">query: <span className="text-white">"{query}"</span></span>
        <span className={isStale ? 'text-yellow-400' : 'text-emerald-400'}>
          deferred: <span className="text-white">"{deferred}"</span>
          {isStale && <span className="ml-1 text-yellow-500">(stale — pending…)</span>}
        </span>
      </div>
      <div className={`max-h-48 overflow-auto rounded-lg border border-gray-700 transition-opacity ${isStale ? 'opacity-60' : 'opacity-100'}`}>
        {results.map(item => (
          <div key={item} className="px-3 py-1 text-xs text-gray-300 border-b border-gray-800 font-mono">{item}</div>
        ))}
      </div>
    </div>
  )
}

// ─── Live Editor Code Strings (noInline = all must end with render()) ─────────

const KEYS_CODE = `
const COLORS = ['#1d4ed8','#15803d','#7c3aed','#b45309','#be185d']

function Item({ id, label, color }) {
  const [n, setN] = useState(0)
  return (
    <div style={{
      padding: '7px 12px', background: color, borderRadius: 6,
      color: '#fff', display: 'flex', alignItems: 'center',
      gap: 10, marginBottom: 5, fontSize: 13
    }}>
      <span style={{ flex: 1 }}>{label}</span>
      <span style={{
        background: 'rgba(0,0,0,0.3)', padding: '1px 8px',
        borderRadius: 4, fontSize: 12
      }}>👆 {n}</span>
      <button
        onClick={() => setN(c => c + 1)}
        style={{
          background: 'rgba(255,255,255,0.2)', border: 'none',
          color: 'white', padding: '2px 8px', borderRadius: 4, cursor: 'pointer'
        }}>+</button>
    </div>
  )
}

function Demo() {
  const [items, setItems] = useState([
    { id: 'apple',  label: '🍎 Apple'  },
    { id: 'banana', label: '🍌 Banana' },
    { id: 'cherry', label: '🍒 Cherry' },
    { id: 'date',   label: '🌴 Date'   },
  ])
  const [useKeys, setUseKeys] = useState(true)

  const shuffle  = () => setItems(arr => [...arr].sort(() => Math.random() - 0.5))
  const prepend  = () => setItems(arr => [{ id: 'new-' + Date.now(), label: '🆕 New Item' }, ...arr])

  return (
    <div style={{ fontFamily: 'system-ui', padding: 14 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
        <button onClick={shuffle}
          style={{ background: '#4f46e5', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 5, cursor: 'pointer', fontSize: 12 }}>
          Shuffle
        </button>
        <button onClick={prepend}
          style={{ background: '#0369a1', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 5, cursor: 'pointer', fontSize: 12 }}>
          Prepend
        </button>
        <button onClick={() => setUseKeys(k => !k)}
          style={{ background: useKeys ? '#15803d' : '#b91c1c', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 5, cursor: 'pointer', fontSize: 12 }}>
          Keys: {useKeys ? 'ON ✓' : 'OFF ✗'}
        </button>
      </div>

      <p style={{ color: '#9ca3af', fontSize: 12, marginBottom: 8 }}>
        {useKeys
          ? '✅ key=id — click + to set counts, then shuffle. Counts follow their item!'
          : '⚠️  No keys — counts are tied to DOM position, not item identity. Shuffle to break things.'}
      </p>

      {useKeys
        ? items.map((item, i) => (
            <Item key={item.id} id={item.id} label={item.label} color={COLORS[i % COLORS.length]} />
          ))
        : items.map((item, i) => (
            <Item label={item.label} color={COLORS[i % COLORS.length]} />
          ))
      }
    </div>
  )
}
render(<Demo />)
`.trim()

const TRANSITION_CODE = `
function buildList(query) {
  const list = []
  for (let i = 0; i < 3000; i++) {
    const name = 'item-' + i
    if (!query || name.includes(query.toLowerCase())) list.push(name)
  }
  return list.slice(0, 60)
}

function Demo() {
  const [input, setInput]         = useState('')
  const [filterQ, setFilterQ]     = useState('')
  const [isPending, startTx]      = useTransition()

  const handleChange = (e) => {
    const val = e.target.value
    setInput(val)                     // urgent lane — input updates instantly
    startTx(() => setFilterQ(val))    // transition lane — list can be interrupted
  }

  const results = buildList(filterQ)

  return (
    <div style={{ fontFamily: 'system-ui', padding: 14 }}>
      <p style={{ color: '#9ca3af', fontSize: 12, margin: '0 0 8px' }}>
        Type quickly — the input field is in the <strong style={{ color: '#a78bfa' }}>urgent</strong> lane.
        The list render is in a <strong style={{ color: '#fbbf24' }}>transition</strong> lane and can be interrupted.
      </p>

      <input
        value={input}
        onChange={handleChange}
        placeholder="Filter 3 000 items…"
        style={{
          width: '100%', padding: '8px 12px', borderRadius: 6,
          border: '1px solid #374151', background: '#111827',
          color: '#f9fafb', fontSize: 13, marginBottom: 8, boxSizing: 'border-box'
        }}
      />

      <div style={{ height: 22, color: '#fbbf24', fontSize: 12, marginBottom: 6 }}>
        {isPending && '⏳ Updating list in transition lane…'}
      </div>

      <div style={{ display: 'flex', gap: 16, fontSize: 12, fontFamily: 'monospace', marginBottom: 8 }}>
        <span style={{ color: '#a78bfa' }}>input: <span style={{ color: '#fff' }}>"{input}"</span></span>
        <span style={{ color: '#fbbf24' }}>filterQ: <span style={{ color: '#fff' }}>"{filterQ}"</span></span>
      </div>

      <div style={{ maxHeight: 200, overflow: 'auto', border: '1px solid #374151', borderRadius: 6 }}>
        {results.map(item => (
          <div key={item} style={{
            padding: '3px 10px', color: '#d1d5db',
            fontSize: 12, borderBottom: '1px solid #1f2937'
          }}>{item}</div>
        ))}
      </div>
    </div>
  )
}
render(<Demo />)
`.trim()

const DEFERRED_CODE = `
function HeavyList({ query }) {
  const items = []
  for (let i = 0; i < 2000; i++) {
    const name = 'entry-' + i
    if (!query || name.includes(query.toLowerCase())) items.push(name)
  }
  return (
    <div style={{ maxHeight: 150, overflow: 'auto', border: '1px solid #374151', borderRadius: 6 }}>
      {items.slice(0, 40).map(it => (
        <div key={it} style={{
          padding: '3px 10px', color: '#d1d5db',
          fontSize: 12, borderBottom: '1px solid #1f2937'
        }}>{it}</div>
      ))}
    </div>
  )
}

function Demo() {
  const [query,    setQuery]    = useState('')
  const deferred  = useDeferredValue(query)
  const isStale   = deferred !== query

  return (
    <div style={{ fontFamily: 'system-ui', padding: 14 }}>
      <p style={{ color: '#9ca3af', fontSize: 12, margin: '0 0 8px' }}>
        useDeferredValue returns a lagging copy of the value. React shows your
        old results (dimmed) while re-rendering with new ones in the background.
      </p>

      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Type to search 2 000 entries…"
        style={{
          width: '100%', padding: '8px 12px', borderRadius: 6,
          border: '1px solid #374151', background: '#111827',
          color: '#f9fafb', fontSize: 13, marginBottom: 8, boxSizing: 'border-box'
        }}
      />

      <div style={{ display: 'flex', gap: 16, fontSize: 12, fontFamily: 'monospace', marginBottom: 8 }}>
        <span style={{ color: '#67e8f9' }}>
          query: <span style={{ color: '#fff' }}>"{query}"</span>
        </span>
        <span style={{ color: isStale ? '#fbbf24' : '#4ade80' }}>
          deferred: <span style={{ color: '#fff' }}>"{deferred}"</span>
          {isStale && <span> ← stale</span>}
        </span>
      </div>

      <div style={{ opacity: isStale ? 0.55 : 1, transition: 'opacity 0.2s' }}>
        <HeavyList query={deferred} />
      </div>

      <p style={{ color: '#6b7280', fontSize: 11, marginTop: 6 }}>
        Try removing the deferred wrapper and passing query directly — notice the jank!
      </p>
    </div>
  )
}
render(<Demo />)
`.trim()

const RECONCILER_CODE = `
const OLD_TREE = [
  { type: 'div', key: null, props: 'className=container',         status: null },
  { type: 'h1',  key: null, props: 'children=Hello',              status: null },
  { type: 'p',   key: null, props: 'children=World',              status: null },
  { type: 'ul',  key: null, props: '',                            status: null },
  { type: 'li',  key: 'a',  props: 'Apple',                       status: null },
  { type: 'li',  key: 'b',  props: 'Banana',                      status: null },
]

const NEW_TREE = [
  { type: 'div', key: null, props: 'className=container updated', status: 'update' },
  { type: 'h1',  key: null, props: 'children=Hello React',        status: 'update' },
  { type: 'p',   key: null, props: 'children=World',              status: 'same'   },
  { type: 'ul',  key: null, props: '',                            status: 'same'   },
  { type: 'li',  key: 'b',  props: 'Banana',                      status: 'move'   },
  { type: 'li',  key: 'c',  props: 'Cherry',                      status: 'create' },
]

const STATUS_CFG = {
  update: { bg: '#1d4ed8', label: 'UPDATE', icon: 'U' },
  same:   { bg: '#15803d', label: 'SKIP',   icon: '-' },
  create: { bg: '#166534', label: 'CREATE', icon: '+' },
  move:   { bg: '#92400e', label: 'MOVE',   icon: 'M' },
}

function NodeRow({ node, statusKey, index }) {
  const cfg = STATUS_CFG[statusKey]
  const tag = '<' + node.type + '>'
  const keyLabel = node.key ? 'key=' + node.key : ''
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '5px 10px', borderBottom: '1px solid #1f2937', fontSize: 12
    }}>
      {cfg && (
        <span style={{
          background: cfg.bg, color: '#fff', borderRadius: 4,
          padding: '1px 6px', fontSize: 11, minWidth: 56, textAlign: 'center',
          flexShrink: 0
        }}>
          {cfg.icon} {cfg.label}
        </span>
      )}
      <span style={{ color: '#67e8f9', fontFamily: 'monospace', flexShrink: 0 }}>{tag}</span>
      {keyLabel && (
        <span style={{ color: '#f472b6', fontFamily: 'monospace', flexShrink: 0 }}>{keyLabel}</span>
      )}
      <span style={{ color: '#9ca3af', fontSize: 11, flex: 1 }}>{node.props}</span>
    </div>
  )
}

function Demo() {
  const [show, setShow] = useState('diff')
  const tabs = ['diff', 'before', 'after']
  const headings = {
    diff:   "Reconciler output (O(n) comparison)",
    before: "Previous render — old Fiber tree",
    after:  "New render — updated Fiber tree",
  }
  const tree = show === 'before' ? OLD_TREE : NEW_TREE

  return (
    <div style={{ fontFamily: 'system-ui', padding: 14 }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        {tabs.map(tab => (
          <button key={tab} onClick={() => setShow(tab)}
            style={{
              background: show === tab ? '#4f46e5' : '#1f2937',
              color: '#fff', border: 'none', padding: '5px 12px',
              borderRadius: 5, cursor: 'pointer', fontSize: 12
            }}>
            {tab}
          </button>
        ))}
      </div>

      <div style={{ border: '1px solid #374151', borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ background: '#1f2937', padding: '6px 10px', fontSize: 11, color: '#6b7280' }}>
          {headings[show]}
        </div>

        {show === 'diff'
          ? NEW_TREE.map((node, i) => (
              <NodeRow key={i} node={node} statusKey={node.status} index={i} />
            ))
          : tree.map((node, i) => (
              <NodeRow key={i} node={node} statusKey={null} index={i} />
            ))
        }
      </div>

      <p style={{ color: '#6b7280', fontSize: 11, marginTop: 8 }}>
        Diff tab shows what React does: UPDATE props, SKIP unchanged nodes, MOVE keyed items, CREATE new nodes.
      </p>
    </div>
  )
}
render(<Demo />)
`.trim()

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function InternalsPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="⚛️"
        title="React Internals"
        subtitle="Diffing Algorithm · Fiber Reconciler · Rendering Lanes · useTransition · useDeferredValue"
        level="Expert / Staff"
      />

      {/* ── Overview ─────────────────────────────────────────────────────────── */}
      <InfoBox title="What this module covers">
        React's performance model rests on two pillars:{' '}
        <strong className="text-blue-200">the diffing algorithm</strong> (how React decides
        which DOM nodes to update) and{' '}
        <strong className="text-blue-200">rendering lanes</strong> (how React 18 prioritises
        concurrent work so high-priority updates — like a text input — are never blocked by
        slow, low-priority renders).
      </InfoBox>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 1 — DIFFING ALGORITHM
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader
        emoji="🔍"
        title="The Diffing Algorithm"
        subtitle="How React compares two virtual DOM trees in O(n) time"
        level="Advanced"
      />

      <Tabs tabs={[
        {
          label: 'Overview',
          content: (
            <div className="space-y-4">
              <InfoBox title="O(n) heuristic — 3 rules">
                A naive tree-diff is O(n³). React gets to O(n) by making three assumptions:
                <ol className="mt-2 ml-4 space-y-1 list-decimal text-blue-200">
                  <li>Two elements of <strong>different types</strong> produce completely different trees → destroy &amp; rebuild.</li>
                  <li>Two elements of the <strong>same type</strong> at the same position → update props &amp; recurse into children.</li>
                  <li>Developer-supplied <strong>keys</strong> hint which list children are stable across renders.</li>
                </ol>
              </InfoBox>
              <CodeBlock code={`// React's internal reconcileChildFibers pseudocode
function reconcile(current, workInProgress) {
  if (current.type !== workInProgress.type) {
    // Rule 1 — different type → unmount everything below current
    unmountFiberTree(current)
    return createFiberFromElement(workInProgress)
  }

  // Rule 2 — same type → clone fiber, patch props
  const fiber = cloneFiber(current)
  fiber.pendingProps = workInProgress.props
  return fiber
}

// Rule 3 — keyed list reconciliation
function reconcileChildrenArray(current, newChildren) {
  const existingByKey = mapRemainingChildren(current)
  return newChildren.map(child =>
    child.key
      ? existingByKey.get(child.key) ?? createFiberFromElement(child) // reuse or create
      : createFiberFromElement(child)                                  // no key → positional
  )
}`} />
            </div>
          ),
        },
        {
          label: 'Fiber Tree',
          content: (
            <div className="space-y-4">
              <InfoBox title="Fiber: React's unit of work">
                Each component instance is a <strong className="text-blue-200">Fiber node</strong> —
                a plain JS object with a type, props, state refs, effect flags, and
                pointers to <code className="text-blue-300">child</code>,{' '}
                <code className="text-blue-300">sibling</code>, and{' '}
                <code className="text-blue-300">return</code> (parent). React walks this
                linked tree during reconciliation.
              </InfoBox>
              <CodeBlock code={`// Simplified Fiber node
interface Fiber {
  type:         string | Function        // 'div', MyComponent, …
  key:          string | null
  pendingProps: object
  memoizedProps: object
  memoizedState: object | null
  flags:        number                  // effectTag — Update | Placement | Deletion
  // tree links
  child:   Fiber | null
  sibling: Fiber | null
  return:  Fiber | null                 // parent
  // alternate: double-buffering
  alternate: Fiber | null              // previous committed Fiber
}`} />
              <p className="text-gray-400 text-sm">
                React maintains <strong className="text-white">two trees</strong> at all times
                (double buffering): the <em>current</em> tree (what's on screen) and the
                <em> work-in-progress</em> tree (the next render). When work finishes the
                trees are swapped atomically in the commit phase.
              </p>
            </div>
          ),
        },
        {
          label: 'Commit Phases',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// React commit phase — three sub-phases
// 1. Before mutation  → getSnapshotBeforeUpdate, useLayoutEffect cleanup
// 2. Mutation         → apply DOM insertions / updates / deletions
// 3. Layout           → useLayoutEffect, DOM measurements

// "render" phase (interruptible by Scheduler)
//   → runs reconciler, builds work-in-progress tree, computes effects
//   → no side effects, can be paused / restarted

// "commit" phase (synchronous, never interrupted)
//   → flushes effect list to DOM
//   → calls layout effects synchronously`} />
              <InfoBox>
                The <strong className="text-blue-200">render phase</strong> is pure and
                interruptible — React 18 uses this for concurrent features. The{' '}
                <strong className="text-blue-200">commit phase</strong> is always synchronous
                so the user never sees a half-updated UI.
              </InfoBox>
            </div>
          ),
        },
      ]} />

      {/* ── Rule 1: Same type ──────────────────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-green-400">Rule 1</span> — Same component type → state preserved
        </h2>
        <p className="text-gray-400 text-sm leading-relaxed">
          When React sees the same component type at the same tree position across
          two renders it reuses the existing Fiber. Only props change — the component
          is not remounted, so <code className="text-green-400">useState</code>,{' '}
          <code className="text-green-400">useRef</code>, and subscriptions survive.
        </p>
        <DemoWrapper title="Same component type → state is preserved">
          <SameTypeDemo />
        </DemoWrapper>
      </div>

      {/* ── Rule 1b: Different type ────────────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-red-400">Rule 1 (flip side)</span> — Different type → full remount
        </h2>
        <p className="text-gray-400 text-sm leading-relaxed">
          Swap a <code className="text-red-400">SquareBox</code> for a{' '}
          <code className="text-red-400">CircleBox</code> at the same position and React
          tears down the entire subtree: cleanup effects run, state is lost, and a fresh
          instance is created.
        </p>
        <WarningBox title="Common pitfall — defining components inside render">
          If you define a component{' '}
          <em>inside</em> another component's function body, it gets a new reference on
          every parent render. React treats each reference as a different type → it
          unmounts and remounts the child on <strong>every single parent render</strong>.
          Always define components at the module top level.
        </WarningBox>
        <DemoWrapper title="Different component type → count resets (remount)">
          <DiffTypeDemo />
        </DemoWrapper>
      </div>

      {/* ── Rule 3: Keys ──────────────────────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-yellow-400">Rule 3</span> — Keys in lists
        </h2>
        <p className="text-gray-400 text-sm leading-relaxed">
          Without keys React reconciles lists <em>positionally</em>: index&nbsp;0 of
          the old tree maps to index&nbsp;0 of the new tree, regardless of which item is
          actually there. Adding a stable <code className="text-yellow-400">key</code>{' '}
          lets React match items by identity, enabling moves instead of destroy-and-recreate.
        </p>

        <ConceptCard
          title="When to use array index as key"
          description="Using array index as a key is only safe when the list is static and never reordered."
          level="advanced"
        >
          <CodeBlock code={`// ✅ Fine — static, never reordered, never filtered
const TABS = ['Overview', 'Details', 'Settings']
tabs.map((t, i) => <Tab key={i} label={t} />)

// ✘ Dangerous — reorderable list
todos.map((todo, i) => <TodoItem key={i} todo={todo} />) // use todo.id instead!

// ✘ Dangerous — filtered list (indexes shift when items are removed)
filtered.map((item, i) => <Item key={i} item={item} />)  // use item.id`} />
        </ConceptCard>

        <p className="text-gray-400 text-sm">
          Use the interactive editor below — toggle keys on/off, increment counters,
          then shuffle to see the difference:
        </p>

        <Suspense fallback={<div className="p-8 text-center text-gray-500 text-sm">Loading editor…</div>}>
          <LiveCodeEditor
            code={KEYS_CODE}
            title="keys-in-lists.jsx — toggle keys, shuffle, see the diff"
            height={440}
          />
        </Suspense>
      </div>

      {/* ── Reconciler Visualizer ──────────────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Reconciler output visualizer</h2>
        <p className="text-gray-400 text-sm">
          Compare a before/after virtual DOM tree and see exactly what React marks
          as UPDATE, SKIP, MOVE, or CREATE:
        </p>
        <Suspense fallback={<div className="p-8 text-center text-gray-500 text-sm">Loading editor…</div>}>
          <LiveCodeEditor
            code={RECONCILER_CODE}
            title="reconciler-visualiser.jsx — before · after · diff"
            height={480}
          />
        </Suspense>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 2 — RENDERING LANES
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader
        emoji="🛣️"
        title="Rendering Lanes"
        subtitle="React 18 Concurrent Rendering — priority queues for UI work"
        level="Expert"
      />

      <Tabs tabs={[
        {
          label: 'What are Lanes?',
          content: (
            <div className="space-y-4">
              <InfoBox title="Lane model (React 18+)">
                React 18 represents work priority as a 31-bit bitmask called{' '}
                <strong className="text-blue-200">lanes</strong>. Each bit represents a
                priority tier. During scheduling React picks the highest-priority lane
                and renders it first. Lower lanes can be deferred, batched, or even
                interrupted if something more urgent arrives.
              </InfoBox>
              <CodeBlock code={`// Simplified lane constants (react-reconciler/src/ReactFiberLane.js)
const SyncLane            = 0b0000000000000000000000000000001  // priority 1 (highest)
const InputContinuousLane = 0b0000000000000000000000000000100  // keyboard / pointer
const DefaultLane         = 0b0000000000000000000000000010000  // normal setState
const TransitionLane1     = 0b0000000000000000000000001000000  // startTransition
const IdleLane            = 0b0100000000000000000000000000000  // background work

// When you call startTransition(() => setState(...))
// React schedules the update on TransitionLane1 instead of DefaultLane
// → the Scheduler can postpone it if SyncLane work is pending`} />
            </div>
          ),
        },
        {
          label: 'Lane Priority Table',
          content: (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
                    <th className="text-left py-2 pr-4">API / trigger</th>
                    <th className="text-left py-2 pr-4">Lane</th>
                    <th className="text-left py-2 pr-4">Interruptible?</th>
                    <th className="text-left py-2">Use case</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300">
                  {[
                    ['ReactDOM.flushSync', 'SyncLane', '✘ No', 'Must commit before browser paints'],
                    ['Input / pointer events', 'InputContinuousLane', '✘ No', 'Cursor, scroll, drag'],
                    ['Normal setState', 'DefaultLane', '✘ No (batched)', 'General updates'],
                    ['startTransition / useTransition', 'TransitionLane', '✅ Yes', 'Navigation, search, tab switches'],
                    ['useDeferredValue', 'TransitionLane', '✅ Yes', 'Derived expensive renders'],
                    ['Suspense / lazy', 'Retry Lane', '✅ Yes', 'Data / code fetching'],
                  ].map(([api, lane, interrupt, uc], i) => (
                    <tr key={i} className="border-b border-gray-800">
                      <td className="py-2 pr-4 font-mono text-cyan-400 text-xs">{api}</td>
                      <td className="py-2 pr-4 text-purple-300 text-xs">{lane}</td>
                      <td className="py-2 pr-4 text-xs">{interrupt}</td>
                      <td className="py-2 text-gray-400 text-xs">{uc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ),
        },
        {
          label: 'Батching changes',
          content: (
            <div className="space-y-4">
              <InfoBox title="Automatic batching (React 18)">
                React 18 batches <em>all</em> state updates in a single event — including
                those inside Promises, setTimeout, and native event handlers — into a
                single re-render, regardless of where they occur. Previously, only
                React synthetic event handlers were batched.
              </InfoBox>
              <CodeBlock code={`// React 17 — only batched inside React event handlers
setTimeout(() => {
  setA(1)  // render 1
  setB(2)  // render 2  ← two separate renders!
}, 1000)

// React 18 — batched everywhere by default
setTimeout(() => {
  setA(1)
  setB(2)  // ← single re-render (batched)
}, 1000)

// Opt out with flushSync when you need immediate DOM access
import { flushSync } from 'react-dom'
flushSync(() => setA(1))  // forces synchronous render before continuing`} />
            </div>
          ),
        },
      ]} />

      {/* ── useTransition live demo ────────────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <code className="text-indigo-400 text-base">useTransition</code>
          <span className="text-gray-400 text-sm font-normal">— mark updates as non-urgent</span>
        </h2>
        <p className="text-gray-400 text-sm leading-relaxed">
          <code className="text-indigo-300">startTransition</code> wraps state updates
          that don&apos;t need to happen <em>right now</em>. React schedules them on a
          lower-priority lane. If a higher-priority update arrives (e.g. another keystroke)
          the transition is interrupted and restarted after the urgent work finishes.
        </p>

        <ConceptCard
          title="useTransition signature"
          description="Returns [isPending, startTransition] — isPending is true while the transition render is in-flight."
          level="advanced"
        >
          <CodeBlock code={`const [isPending, startTransition] = useTransition()

function handleSearch(e) {
  const val = e.target.value
  setInputValue(val)              // urgent   — renders immediately
  startTransition(() => {
    setSearchQuery(val)            // non-urgent — yields to higher-priority work
  })
}

// isPending === true while React is re-rendering the transition work
{isPending && <Spinner />}        // show loading indicator`} />
        </ConceptCard>

        <DemoWrapper
          title="useTransition — live preview"
          editCode={TRANSITION_CODE}
        >
          <TransitionDemo />
        </DemoWrapper>

        <Suspense fallback={<div className="p-8 text-center text-gray-500 text-sm">Loading editor…</div>}>
          <LiveCodeEditor
            code={TRANSITION_CODE}
            title="useTransition.jsx — edit live"
            height={450}
          />
        </Suspense>
      </div>

      {/* ── useDeferredValue live demo ─────────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <code className="text-cyan-400 text-base">useDeferredValue</code>
          <span className="text-gray-400 text-sm font-normal">— deferred derived state</span>
        </h2>
        <p className="text-gray-400 text-sm leading-relaxed">
          <code className="text-cyan-300">useDeferredValue</code> accepts a value and
          returns a version of it that &ldquo;lags behind&rdquo; by one render. React will
          re-render with the old value while scheduling a background re-render with the new
          one. Unlike <code className="text-indigo-300">useTransition</code>, you don&apos;t
          need to own the state update — useful when you receive a prop or context value
          that drives an expensive child.
        </p>

        <Tabs tabs={[
          {
            label: 'vs useTransition',
            content: (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
                      <th className="text-left py-2 pr-4">Feature</th>
                      <th className="text-left py-2 pr-4">useTransition</th>
                      <th className="text-left py-2">useDeferredValue</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-300 text-xs">
                    {[
                      ['Own the state update?', '✅ Yes — wraps setState', '✘ No — wraps any value'],
                      ['API', 'startTransition(() => setState(…))', 'const d = useDeferredValue(val)'],
                      ['isPending flag', '✅ Built-in', '✘ Must compare val !== d manually'],
                      ['Best for', 'Navigation, tab switches, search inputs', 'Expensive child renders receiving props'],
                    ].map(([f, t, d], i) => (
                      <tr key={i} className="border-b border-gray-800">
                        <td className="py-2 pr-4 text-gray-400">{f}</td>
                        <td className="py-2 pr-4 text-indigo-300">{t}</td>
                        <td className="py-2 text-cyan-300">{d}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ),
          },
          {
            label: 'Code pattern',
            content: (
              <CodeBlock code={`// Pattern: defer rendering of an expensive child component
function SearchPage({ query }) {
  const deferredQuery = useDeferredValue(query)
  const isStale = deferredQuery !== query

  return (
    <>
      <SearchInput value={query} />                {/* always current */}
      <div style={{ opacity: isStale ? 0.6 : 1 }}> {/* dim stale results */}
        <ExpensiveResultList query={deferredQuery} /> {/* lags one render */}
      </div>
    </>
  )
}

// Pair with memo so the list doesn't re-render until deferredQuery changes
const ExpensiveResultList = memo(({ query }) => {
  // heavy computation …
})`} />
            ),
          },
        ]} />

        <DemoWrapper
          title="useDeferredValue — live preview"
          editCode={DEFERRED_CODE}
        >
          <DeferredValueDemo />
        </DemoWrapper>

        <Suspense fallback={<div className="p-8 text-center text-gray-500 text-sm">Loading editor…</div>}>
          <LiveCodeEditor
            code={DEFERRED_CODE}
            title="useDeferredValue.jsx — edit live"
            height={420}
          />
        </Suspense>
      </div>

      {/* ── Key takeaways ─────────────────────────────────────────────────── */}
      <div className="grid md:grid-cols-2 gap-4">
        <InfoBox title="Diffing — quick rules">
          <ul className="mt-1 space-y-1 text-sm">
            <li>• Same type at same position → update, not remount</li>
            <li>• Different type → destroy subtree &amp; rebuild</li>
            <li>• Always use stable IDs as keys, never array index in dynamic lists</li>
            <li>• Never define component functions inside render — they get a new reference every render</li>
          </ul>
        </InfoBox>
        <InfoBox title="Lanes — quick rules">
          <ul className="mt-1 space-y-1 text-sm">
            <li>• Wrap non-urgent setState in <code className="text-blue-300">startTransition</code></li>
            <li>• Show <code className="text-blue-300">isPending</code> to give user feedback</li>
            <li>• Use <code className="text-blue-300">useDeferredValue</code> when you don&apos;t own the state</li>
            <li>• Pair deferred value with <code className="text-blue-300">memo</code> to avoid redundant renders</li>
            <li>• Use <code className="text-blue-300">flushSync</code> only when you truly need synchronous DOM access</li>
          </ul>
        </InfoBox>
      </div>
    </PageWrapper>
  )
}
