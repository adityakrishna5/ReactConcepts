'use client'

import { useState, useMemo, useCallback, memo, lazy, Suspense, startTransition, useTransition, useDeferredValue, useRef, ReactNode } from 'react'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, WarningBox, Tabs, ResourceLinks } from '@/components/ui'
import { Zap, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react'

// ─── Memo + useCallback Demo ──────────────────────────────────────────────────
const ExpensiveChild = memo(function ExpensiveChild({ count, onClick }: { count: number; onClick: () => void }) {
  // Simulate expensive render
  const start = performance.now()
  while (performance.now() - start < 2) {} // 2ms artificial delay
  return (
    <div className="bg-gray-800 rounded-lg px-3 py-2 flex items-center justify-between">
      <span className="text-sm text-gray-300">Child render #{count}</span>
      <button onClick={onClick} className="text-xs text-red-400 hover:text-red-300">Click</button>
    </div>
  )
})

function MemoDemo() {
  const [value, setValue] = useState('')
  const [count, setCount] = useState(0)
  const renderCount = useRef(0)
  renderCount.current++

  // Stable callback — wrapped in useCallback
  const handleClick = useCallback(() => setCount(c => c + 1), [])

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">Parent renders: <span className="text-white font-mono">{renderCount.current}</span></p>
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="Type here — child won't re-render"
        className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-red-500"
      />
      <ExpensiveChild count={count} onClick={handleClick} />
      <p className="text-xs text-gray-600">memo() prevents re-render when parent causes unrelated state change</p>
    </div>
  )
}

// ─── useMemo Demo ─────────────────────────────────────────────────────────────
function UseMemoDemo() {
  const [count, setCount] = useState(1)
  const [dark, setDark] = useState(false)

  // useMemo — expensive calc, only recomputes when `count` changes
  const fibonacci = useMemo(() => {
    const fib = (n: number): number => n <= 1 ? n : fib(n - 1) + fib(n - 2)
    return fib(Math.min(count + 20, 35))
  }, [count])

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button onClick={() => setCount(c => Math.max(1, c - 1))} className="text-sm bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-white">−</button>
        <span className="text-white font-mono text-sm">fib({count + 20})</span>
        <button onClick={() => setCount(c => Math.min(15, c + 1))} className="text-sm bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-white">+</button>
      </div>
      <div className={`rounded-lg p-3 transition-colors ${dark ? 'bg-gray-700' : 'bg-blue-600/20'}`}>
        <p className="text-xs text-gray-400">Result (memoized): <span className="text-white font-mono">{fibonacci.toLocaleString()}</span></p>
      </div>
      <button onClick={() => setDark(d => !d)} className="text-xs text-gray-500 hover:text-gray-400">
        Toggle theme (no fib recalc)
      </button>
    </div>
  )
}

// ─── useTransition / Deferred Demo ────────────────────────────────────────────
function TransitionDemo() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [isPending, startTransition] = useTransition()

  const [filter, setFilter] = useState('')

  // Simulate expensive filtered list
  const results = useMemo(() => {
    if (!deferredQuery) return []
    return Array.from({ length: 200 }, (_, i) => `Item ${i + 1}`)
      .filter(item => item.toLowerCase().includes(deferredQuery.toLowerCase()))
  }, [deferredQuery])

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs text-gray-500 mb-1">useDeferredValue — search input stays responsive</p>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search items..."
          className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-1.5 text-sm text-white focus:outline-none focus:border-red-500"
        />
        <p className="text-xs text-gray-600 mt-1">{results.length} results {query !== deferredQuery && <span className="text-yellow-400">(updating...)</span>}</p>
        <div className="max-h-24 overflow-y-auto space-y-1 mt-2">
          {results.slice(0, 10).map(r => (
            <div key={r} className={`text-xs text-gray-300 bg-gray-800 rounded px-2 py-0.5 opacity-${query !== deferredQuery ? '50' : '100'}`}>{r}</div>
          ))}
          {results.length > 10 && <p className="text-xs text-gray-600">+{results.length - 10} more</p>}
        </div>
      </div>
    </div>
  )
}

// ─── Edit code snippets ──────────────────────────────────────────────────────

const memoEditCode = `const Child = React.memo(function Child({ label, onClick }) {
  const renders = useRef(0)
  renders.current++
  return (
    <div style={{background:'#1f2937',borderRadius:8,padding:'8px 12px',display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
      <span style={{color:'#d1d5db',fontSize:13}}>{label}</span>
      <div style={{display:'flex',alignItems:'center',gap:8}}>
        <span style={{color:'#f472b6',fontSize:11}}>renders: {renders.current}</span>
        <button onClick={onClick} style={{background:'#2563eb',border:'none',borderRadius:6,color:'white',padding:'2px 10px',cursor:'pointer',fontSize:12}}>+</button>
      </div>
    </div>
  )
})

function App() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState('')
  const increment = useCallback(() => setCount(c => c + 1), [])
  return (
    <div style={{padding:16}}>
      <p style={{color:'#9ca3af',fontSize:12,marginBottom:8}}>Type in the input — see that Child render count stays the same:</p>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Type here (causes parent re-render)..."
        style={{width:'100%',background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:13,boxSizing:'border-box',marginBottom:12}}
      />
      <Child label={'Count: ' + count} onClick={increment} />
      <p style={{color:'#4b5563',fontSize:11,marginTop:4}}>React.memo + useCallback = no re-render unless props change</p>
    </div>
  )
}
render(<App />)`

const useMemoFibEditCode = `function fib(n) {
  if (n <= 1) return n
  return fib(n - 1) + fib(n - 2)
}

function App() {
  const [n, setN] = useState(5)
  const [theme, setTheme] = useState(false)

  const result = useMemo(() => fib(n + 20), [n])

  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:12}}>
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <button onClick={() => setN(n => Math.max(1, n - 1))} style={{width:32,height:32,borderRadius:'50%',background:'#374151',border:'none',color:'white',cursor:'pointer',fontSize:16}}>-</button>
        <span style={{color:'#67e8f9',fontFamily:'monospace',fontSize:16,minWidth:80,textAlign:'center'}}>fib({n + 20})</span>
        <button onClick={() => setN(n => Math.min(15, n + 1))} style={{width:32,height:32,borderRadius:'50%',background:'#2563eb',border:'none',color:'white',cursor:'pointer',fontSize:16}}>+</button>
      </div>
      <div style={{background:'#111827',borderRadius:8,padding:12}}>
        <p style={{color:'#4ade80',fontSize:22,fontWeight:'bold',fontFamily:'monospace',margin:0}}>= {result}</p>
        <p style={{color:'#6b7280',fontSize:12,marginTop:4}}>Cached by useMemo — only recomputes when n changes</p>
      </div>
      <button
        onClick={() => setTheme(t => !t)}
        style={{background:theme?'#374151':'#1f2937',border:'1px solid #374151',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer',alignSelf:'flex-start',fontSize:13}}
      >Toggle theme ({theme ? 'dark' : 'light'}) — no recompute!</button>
    </div>
  )
}
render(<App />)`

const deferredEditCode = `function Results({ query }) {
  const deferred = useDeferredValue(query)
  const isStale = query !== deferred
  const items = Array.from({ length: 500 }, (_, i) => 'Concept #' + (i + 1) + ': ' + ['useState','useEffect','useMemo','useCallback','useReducer','useContext','useRef','useId','useTransition','useDeferredValue'][i % 10])
  const filtered = items.filter(i => deferred === '' || i.toLowerCase().includes(deferred.toLowerCase()))
  return (
    <div style={{height:150,overflow:'auto',background:'#111827',borderRadius:8,padding:8,opacity:isStale ? 0.5 : 1,transition:'opacity 0.2s'}}>
      {filtered.slice(0, 30).map(item => (
        <p key={item} style={{color:'#d1d5db',fontSize:12,margin:'2px 0'}}>{item}</p>
      ))}
      {filtered.length > 30 && <p style={{color:'#4b5563',fontSize:12}}>...and {filtered.length - 30} more</p>}
      {filtered.length === 0 && <p style={{color:'#4b5563',fontSize:12}}>No matches</p>}
      {isStale && <p style={{color:'#fbbf24',fontSize:11}}>Updating...</p>}
    </div>
  )
}

function App() {
  const [query, setQuery] = useState('')
  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:12}}>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search 500 items (type fast — input stays responsive)..."
        style={{background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:14}}
      />
      <p style={{color:'#6b7280',fontSize:12,margin:0}}>useDeferredValue defers the expensive list re-render, keeping input smooth.</p>
      <Results query={query} />
    </div>
  )
}
render(<App />)`

export default function PerformancePage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="⚡"
        title="React Performance"
        subtitle="React.memo, useMemo, useCallback, virtualization, code splitting, Profiler, Web Vitals & bundle optimization"
        level="Expert"
      />

      <InfoBox title="The Golden Rule of React Optimization">
        <strong>Don&apos;t optimize prematurely.</strong> Measure first with React DevTools Profiler and browser performance tools.
        Most apps are fast enough without optimization. The three main categories:{' '}
        <strong>reduce renders</strong> (memo/useCallback),{' '}
        <strong>reduce work per render</strong> (useMemo), and{' '}
        <strong>reduce bundle size</strong> (code splitting).
      </InfoBox>

      <div className="space-y-4">
        <ConceptCard
          title="React.memo — Skip Re-renders of Unchanged Components"
          description="memo() wraps a component so it only re-renders if its props change. Pair with useCallback to stabilize function props."
          level="intermediate"
          resources={[
            { label: 'React.memo API', url: 'https://react.dev/reference/react/memo', type: 'docs' },
            { label: 'When to useMemo / useCallback', url: 'https://kentcdodds.com/blog/usememo-and-usecallback', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="memo() + useCallback" editCode={memoEditCode}><MemoDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="React.memo + useCallback — Referential Equality"
                    code={`// ─ Problem: child re-renders on every parent render ─
function Parent() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState('')
  
  // ❌ New function reference every render!
  const handleSave = () => saveData(count)
  
  return <>
    <input onChange={e => setText(e.target.value)} />
    <ExpensiveChild onSave={handleSave} /> {/* re-renders on every keystroke! */}
  </>
}

// ─ Solution ─
const ExpensiveChild = memo(function ExpensiveChild({ onSave }: { onSave: () => void }) {
  console.log('ExpensiveChild rendered')
  return <button onClick={onSave}>Save</button>
})

function Parent() {
  const [count, setCount] = useState(0)
  const [text, setText] = useState('')
  
  // ✅ Stable reference — only changes when count changes
  const handleSave = useCallback(() => saveData(count), [count])
  
  return <>
    <input onChange={e => setText(e.target.value)} />
    <ExpensiveChild onSave={handleSave} /> {/* only re-renders when count changes */}
  </>
}

// ─ Custom comparison function ─
const MemoItem = memo(UserItem, (prevProps, nextProps) => {
  // Return true to skip re-render (props are "equal")
  return prevProps.user.id === nextProps.user.id &&
         prevProps.user.name === nextProps.user.name
})

// ─ When NOT to use memo ─
// ✓ Use when: component is expensive, renders often with same props
// ✗ Skip when: component is simple, props change almost every render`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="useMemo — Memoize Expensive Calculations"
          description="Cache the result of an expensive computation between renders. Only recompute when dependencies change. Don't overuse — the comparison itself has a cost."
          level="intermediate"
          resources={[
            { label: 'useMemo API', url: 'https://react.dev/reference/react/useMemo', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useMemo — Fibonacci" editCode={useMemoFibEditCode}><UseMemoDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useMemo — When and How"
                    code={`// ─ Expensive computation ─
const sortedUsers = useMemo(
  () => [...users].sort((a, b) => a.name.localeCompare(b.name)),
  [users] // only re-sort when users array changes
)

// ─ Expensive filter + map ─
const filteredAndMapped = useMemo(
  () =>
    rawData
      .filter(item => item.status === 'active' && item.score > threshold)
      .map(item => ({ ...item, displayName: formatName(item) })),
  [rawData, threshold]
)

// ─ Stable object reference (prevents child re-render) ─
const config = useMemo(() => ({
  theme: 'dark',
  locale: lang,
  features,
}), [lang, features]) // Without memo, new object every render

// ─ Create context value with memo to avoid consumer re-renders ─
function ThemeProvider({ children, theme }) {
  const value = useMemo(
    () => ({ theme, toggle: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }),
    [theme]
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// ─ Rules & Caveats ─
// ✓ useMemo for: O(n log n) or higher operations, stable references to avoid child re-renders
// ✗ Skip when: simple operations like string concatenation, boolean checks
// ⚠️ useMemo is not a semantic guarantee — React may discard the cache!`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="useTransition & useDeferredValue — Concurrent Mode"
          description="Mark state updates as non-urgent so React can interrupt them to handle urgent updates (typing, clicking). Keeps UI responsive during heavy re-renders."
          level="advanced"
          resources={[
            { label: 'useTransition API', url: 'https://react.dev/reference/react/useTransition', type: 'docs' },
            { label: 'useDeferredValue API', url: 'https://react.dev/reference/react/useDeferredValue', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useDeferredValue — Responsive Search" editCode={deferredEditCode}><TransitionDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useTransition vs useDeferredValue"
                    code={`// ─ useTransition — non-urgent state transitions ─
const [isPending, startTransition] = useTransition()

function handleTabChange(tab: string) {
  // Urgent: immediately update the selected tab button
  setSelectedTab(tab)
  
  // Non-urgent: defer the expensive tab content render
  startTransition(() => {
    setTabContent(tab) // React can interrupt this if user clicks again
  })
}

<TabButton onClick={() => handleTabChange('components')}>
  Components {isPending && <Spinner />}
</TabButton>

// ─ useDeferredValue — defer derived state ─
// Use when you DON'T own the state update (e.g., parent prop, user input)
function SearchResults({ query }: { query: string }) {
  const deferredQuery = useDeferredValue(query)
  const isStale = query !== deferredQuery
  
  const results = useMemo(
    () => heavyFilter(items, deferredQuery),
    [deferredQuery] // fires after urgent updates
  )
  
  return (
    <div style={{ opacity: isStale ? 0.7 : 1, transition: 'opacity 0.2s' }}>
      {results.map(r => <ResultItem key={r.id} item={r} />)}
    </div>
  )
}

// ─ startTransition (without hook) ─
import { startTransition } from 'react'
startTransition(() => setPage(nextPage))

// ─ useTransition vs useDeferredValue ─
// useTransition: you control the state setter → use startTransition
// useDeferredValue: you receive the value as prop → use useDeferredValue`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Code Splitting — lazy() & Suspense"
          description="Dynamically import components to split your bundle. React.lazy() + Suspense enables route-level and component-level splitting with zero boilerplate."
          level="intermediate"
          resources={[
            { label: 'lazy API', url: 'https://react.dev/reference/react/lazy', type: 'docs' },
            { label: 'Code Splitting (Create React App)', url: 'https://create-react-app.dev/docs/code-splitting/', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Code Splitting with lazy() & Suspense"
            code={`import { lazy, Suspense } from 'react'
import { useRouter } from 'next/navigation'

// ─ Lazy-load heavy components ─
const HeavyChart = lazy(() => import('@/components/HeavyChart'))
const PdfViewer = lazy(() =>
  import('@/components/PdfViewer').then(m => ({ default: m.PdfViewer }))
)

// ─ Usage with Suspense ─
function Dashboard() {
  return (
    <div>
      <Suspense fallback={<ChartSkeleton />}>
        <HeavyChart data={chartData} />
      </Suspense>
    </div>
  )
}

// ─ Route-level splitting (Next.js does this automatically) ─
// Each page.tsx in App Router is auto-split

// ─ Dynamic imports for conditional features ─
async function handleExport() {
  const { exportToCsv } = await import('@/utils/exportToCsv')
  exportToCsv(data)
}

// ─ Preload on hover ─
const preloadChart = () => import('@/components/HeavyChart')

<button onMouseEnter={preloadChart} onClick={openChart}>
  View Chart
</button>

// ─ Bundle analysis ─
// Next.js: add to next.config.js:
// const withBundleAnalyzer = require('@next/bundle-analyzer')({ enabled: process.env.ANALYZE === 'true' })
// Run: ANALYZE=true npm run build`}
          />
        </ConceptCard>

        <ConceptCard
          title="Virtualization — Render Only Visible Items"
          description="For large lists (1,000+ items), only render what's visible in the viewport. Use TanStack Virtual (formerly react-virtual) for best-in-class virtualization."
          level="advanced"
          resources={[
            { label: 'TanStack Virtual', url: 'https://tanstack.com/virtual/latest', type: 'docs' },
            { label: 'react-window', url: 'https://react-window.vercel.app/', type: 'docs' },
            { label: 'Virtual Lists Live Demo', url: 'https://tanstack.com/virtual/latest/docs/framework/react/examples/fixed', type: 'playground' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Virtualization with TanStack Virtual"
            code={`import { useVirtualizer } from '@tanstack/react-virtual'

// ─ Fixed-size list (fastest) ─
function VirtualList({ items }: { items: string[] }) {
  const parentRef = useRef<HTMLDivElement>(null)
  
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 64,        // estimated row height in px
    overscan: 3,                   // render 3 extra rows outside viewport
  })
  
  return (
    <div ref={parentRef} className="h-[400px] overflow-y-auto">
      {/* Total height spacer */}
      <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
        {rowVirtualizer.getVirtualItems().map(virtualRow => (
          <div
            key={virtualRow.index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: virtualRow.size,
              transform: \`translateY(\${virtualRow.start}px)\`,
            }}
          >
            {items[virtualRow.index]}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─ Variable-size with measureElement ─
const rowVirtualizer = useVirtualizer({
  count: posts.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 100,
  measureElement: (el) => el.getBoundingClientRect().height, // measure each row
})

// ─ Grid virtualization ─
const columnVirtualizer = useVirtualizer({ horizontal: true, ... })
const rowVirtualizer = useVirtualizer({ ... })

// Renders only the cells in the intersection of visible rows & columns`}
          />
        </ConceptCard>

        <ConceptCard
          title="React Profiler & Web Vitals"
          description="Use React DevTools Profiler to identify slow renders. Monitor Core Web Vitals (LCP, FID, CLS) to measure real-world performance."
          level="expert"
          resources={[
            { label: 'React DevTools Profiler', url: 'https://react.dev/learn/react-developer-tools', type: 'docs' },
            { label: 'Core Web Vitals', url: 'https://web.dev/articles/vitals', type: 'article' },
            { label: 'Next.js Analytics', url: 'https://nextjs.org/docs/app/building-your-application/optimizing/analytics', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Profiler API & Web Vitals"
            code={`import { Profiler, ProfilerOnRenderCallback } from 'react'

// ─ React Profiler API ─
const onRender: ProfilerOnRenderCallback = (
  id,           // component tree id
  phase,        // 'mount' | 'update' | 'nested-update'
  actualDuration,   // time spent rendering
  baseDuration,     // estimated time without memoization
  startTime,
  commitTime,
) => {
  if (actualDuration > 16) { // > 1 frame (16ms)
    analytics.track('slow_render', { id, actualDuration, phase })
  }
}

<Profiler id="UserList" onRender={onRender}>
  <UserList users={users} />
</Profiler>

// ─ Next.js Web Vitals ─
// app/layout.tsx — built-in reporting
export function reportWebVitals(metric: NextWebVitalsMetric) {
  const { name, value, id } = metric
  
  switch (name) {
    case 'LCP': // Largest Contentful Paint — should be < 2.5s
    case 'FID': // First Input Delay — should be < 100ms
    case 'CLS': // Cumulative Layout Shift — should be < 0.1
    case 'TTFB': // Time to First Byte
    case 'FCP': // First Contentful Paint
      analytics.track(\`web_vital_\${name}\`, { value, id })
  }
}

// ─ Key performance optimizations checklist ─
// ✅ Images: next/image with proper sizes
// ✅ Fonts: next/font (eliminates layout shift)
// ✅ Scripts: next/script with strategy="lazyOnload"
// ✅ Route prefetching: <Link prefetch> (automatic in Next.js)
// ✅ HTTP caching: proper Cache-Control headers
// ✅ ISR: revalidate instead of SSR when possible
// ✅ Bundle: analyze with @next/bundle-analyzer, remove unused deps`}
          />
        </ConceptCard>
      </div>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">⚡ Performance Resources</h3>
        <ResourceLinks links={[
          { label: 'React Performance Docs', url: 'https://react.dev/learn/render-and-commit', type: 'docs' },
          { label: 'Kent C. Dodds — useMemo & useCallback', url: 'https://kentcdodds.com/blog/usememo-and-usecallback', type: 'article' },
          { label: 'TanStack Virtual Docs', url: 'https://tanstack.com/virtual/latest', type: 'docs' },
          { label: 'Web.dev Core Web Vitals', url: 'https://web.dev/articles/vitals', type: 'article' },
          { label: 'Next.js Performance Docs', url: 'https://nextjs.org/docs/app/building-your-application/optimizing', type: 'docs' },
          { label: 'React DevTools (Chrome Extension)', url: 'https://chrome.google.com/webstore/detail/react-developer-tools', type: 'docs' },
          { label: 'StackBlitz — Performance Playground', url: 'https://stackblitz.com/edit/react-performance-demo', type: 'playground' },
        ]} />
      </div>
    </PageWrapper>
  )
}
