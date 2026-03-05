'use client'

import { useState, Component, ReactNode, useRef, useEffect, ErrorInfo, Suspense, useId } from 'react'
import { createPortal } from 'react-dom'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, WarningBox, Tabs, ResourceLinks } from '@/components/ui'
import { Shield, TestTube2, Globe, Layers, Accessibility, Lock, Cpu, Rocket } from 'lucide-react'

// ─── Error Boundary Demo ────────────────────────────────────────────────────
class ErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log to error monitoring (Sentry, Datadog, etc.)
    console.error('Caught by ErrorBoundary:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-red-600/10 border border-red-800/40 rounded-lg p-4">
          <h4 className="text-red-400 font-semibold text-sm">Something went wrong</h4>
          <p className="text-red-300/70 text-xs mt-1">{this.state.error?.message}</p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-2 text-xs text-red-400 underline"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function BombComponent({ shouldExplode }: { shouldExplode: boolean }) {
  if (shouldExplode) throw new Error('💥 Component crashed!')
  return <div className="bg-green-600/20 border border-green-800/40 rounded-lg p-3 text-green-400 text-sm">✅ Component is healthy</div>
}

function ErrorBoundaryDemo() {
  const [explode, setExplode] = useState(false)
  return (
    <div className="space-y-3">
      <ErrorBoundary fallback={<div />}>
        <BombComponent shouldExplode={explode} />
      </ErrorBoundary>
      <button
        onClick={() => setExplode(e => !e)}
        className={`text-xs px-3 py-1.5 rounded border transition-colors ${explode ? 'bg-green-600/20 text-green-400 border-green-800/50' : 'bg-red-600/20 text-red-400 border-red-800/50'}`}
      >
        {explode ? '↩ Reset' : '💥 Trigger Error'}
      </button>
    </div>
  )
}

// ─── Portal Demo ─────────────────────────────────────────────────────────────
function PortalDemo() {
  const [open, setOpen] = useState(false)
  const portalRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const div = document.createElement('div')
    div.id = 'portal-demo'
    document.body.appendChild(div)
    portalRef.current = div
    return () => { document.body.removeChild(div) }
  }, [])

  return (
    <div className="space-y-3">
      <div className="overflow-hidden bg-gray-800 rounded-lg p-3 border border-gray-700">
        <p className="text-xs text-gray-500 mb-2">This container has overflow:hidden — a regular absolute element would be clipped:</p>
        <button
          onClick={() => setOpen(o => !o)}
          className="text-xs bg-red-600/20 text-red-400 border border-red-800/50 px-3 py-1.5 rounded"
        >
          Open Portal Modal
        </button>
      </div>
      {open && portalRef.current && createPortal(
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setOpen(false)}>
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-sm mx-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-white font-bold mb-2">Portal Modal</h3>
            <p className="text-gray-400 text-sm mb-4">Rendered outside the component tree in document.body. Escapes overflow:hidden, z-index stacking contexts, etc.</p>
            <button onClick={() => setOpen(false)} className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded">Close</button>
          </div>
        </div>,
        portalRef.current
      )}
    </div>
  )
}

// ─── Edit code strings ────────────────────────────────────────────────────────
const errorBoundaryEditCode = `
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ background: '#450a0a', border: '1px solid #7f1d1d', borderRadius: 8, padding: 12 }}>
          <p style={{ color: '#f87171', fontWeight: 600 }}>💥 Something went wrong!</p>
          <p style={{ color: '#fca5a5', fontSize: 12, marginTop: 4 }}>{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false, error: null })}
            style={{ marginTop: 8, fontSize: 12, color: '#f87171', background: 'transparent', border: '1px solid #7f1d1d', borderRadius: 4, padding: '4px 10px', cursor: 'pointer' }}>
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function BombComponent({ shouldExplode }) {
  if (shouldExplode) throw new Error('Component crashed!')
  return (
    <div style={{ background: '#052e16', border: '1px solid #14532d', borderRadius: 8, padding: 12, color: '#4ade80' }}>
      ✅ Component is healthy — no errors thrown
    </div>
  )
}

function App() {
  const [explode, setExplode] = useState(false)

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#f87171', marginBottom: 12 }}>Error Boundary Demo</h3>
      <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 12 }}>
        getDerivedStateFromError catches render errors. componentDidCatch logs them.
        Click the button to trigger a crash — the boundary catches it gracefully.
      </p>
      <div style={{ marginBottom: 10 }}>
        <ErrorBoundary>
          <BombComponent shouldExplode={explode} />
        </ErrorBoundary>
      </div>
      <button onClick={() => setExplode(e => !e)}
        style={{
          padding: '6px 14px', borderRadius: 6, border: '1px solid', cursor: 'pointer', fontSize: 12,
          background:  explode ? '#052e16' : '#450a0a',
          color:       explode ? '#4ade80' : '#f87171',
          borderColor: explode ? '#14532d' : '#7f1d1d',
        }}>
        {explode ? '↩ Reset Component' : '💥 Trigger Error'}
      </button>
    </div>
  )
}
render(<App />)
`

const portalEditCode = `
// createPortal renders children outside the parent DOM tree.
// This demo simulates a modal that would normally use createPortal
// to escape overflow:hidden and z-index stacking contexts.

function Modal({ onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}
      onClick={onClose}>
      <div style={{ background: '#111827', border: '1px solid #374151', borderRadius: 12, padding: 24, maxWidth: 320, margin: '0 16px' }}
        onClick={e => e.stopPropagation()}>
        <h3 style={{ color: '#fff', fontWeight: 700, marginBottom: 8 }}>Portal Modal</h3>
        <p style={{ color: '#9ca3af', fontSize: 14, marginBottom: 16 }}>
          createPortal renders this into document.body — outside any overflow:hidden
          or z-index stacking context. Click the backdrop or Close to dismiss.
        </p>
        <button onClick={onClose}
          style={{ fontSize: 12, background: '#374151', color: '#fff', border: 'none', borderRadius: 6, padding: '6px 14px', cursor: 'pointer' }}>
          Close ✕
        </button>
      </div>
    </div>
  )
}

function App() {
  const [open, setOpen] = useState(false)

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ marginBottom: 12 }}>Portal Demo</h3>
      <div style={{ overflow: 'hidden', background: '#1e293b', borderRadius: 8, padding: 12, border: '1px solid #334155' }}>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>This container has overflow:hidden</p>
        <button onClick={() => setOpen(true)}
          style={{ fontSize: 12, background: '#450a0a', color: '#f87171', border: '1px solid #7f1d1d', borderRadius: 6, padding: '6px 14px', cursor: 'pointer' }}>
          Open Portal Modal
        </button>
      </div>
      {open && <Modal onClose={() => setOpen(false)} />}
    </div>
  )
}
render(<App />)
`

export default function AdvancedPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🎓"
        title="Staff Engineer Level"
        subtitle="Error Boundaries, Portals, Testing, TypeScript advanced patterns, Accessibility, i18n, Micro-frontends & Architecture"
        level="Expert"
      />

      <InfoBox title="Staff Engineer Mindset">
        Beyond correctness, staff engineers think about <strong>scalability, maintainability, DX, and system design</strong>.
        This module covers the topics that separate senior from staff: robust error handling, accessibility, testing strategy,
        internationalization, and architectural patterns for large applications.
      </InfoBox>

      <div className="space-y-4">
        <ConceptCard
          title="Error Boundaries — Granular Error Handling"
          description="Error Boundaries catch JavaScript errors in child component trees, log them, and display fallback UIs instead of crashing the whole app."
          level="advanced"
          resources={[
            { label: 'Error Boundaries Docs', url: 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary', type: 'docs' },
            { label: 'react-error-boundary', url: 'https://github.com/bvaughn/react-error-boundary', type: 'github' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Error Boundary Demo" editCode={errorBoundaryEditCode}><ErrorBoundaryDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Error Boundaries — Class + react-error-boundary lib"
                    code={`// ─ react-error-boundary (recommended library) ─
import { ErrorBoundary, useErrorBoundary } from 'react-error-boundary'

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" className="error-container">
      <h2>Something went wrong</h2>
      <pre className="text-red-400 text-sm">{error.message}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  )
}

// Usage — granular: wrap individual features
<ErrorBoundary
  FallbackComponent={ErrorFallback}
  onError={(error, info) => Sentry.captureException(error, { extra: info })}
  onReset={() => queryClient.resetQueries({ queryKey: ['dashboard'] })}
>
  <Dashboard />
</ErrorBoundary>

// ─ useErrorBoundary — throw errors from event handlers ─
// (Event handler errors are NOT caught automatically)
function AsyncForm() {
  const { showBoundary } = useErrorBoundary()
  
  const handleSubmit = async () => {
    try {
      await submitForm()
    } catch (err) {
      showBoundary(err) // manually trigger nearest error boundary
    }
  }
}

// ─ Async errors with TanStack Query + ErrorBoundary ─
const { data } = useQuery({
  queryKey: ['data'],
  queryFn: fetchData,
  throwOnError: true, // throw to nearest ErrorBoundary
})

<ErrorBoundary FallbackComponent={ErrorFallback}>
  <Suspense fallback={<Loading />}>
    <DataComponent />
  </Suspense>
</ErrorBoundary>`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Portals — Render Outside Component Hierarchy"
          description="Portals render children into a DOM node outside the parent component's tree. Essential for modals, tooltips, dropdowns that need to escape overflow/z-index constraints."
          level="advanced"
          resources={[
            { label: 'createPortal API', url: 'https://react.dev/reference/react-dom/createPortal', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Portal Modal — click to see" editCode={portalEditCode}><PortalDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="React Portals"
                    code={`import { createPortal } from 'react-dom'

// ─ Modal Portal ─
function Modal({ isOpen, onClose, children }: ModalProps) {
  // Keyboard handling
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])
  
  // Scroll lock
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [isOpen])
  
  if (!isOpen) return null
  
  return createPortal(
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Modal dialog"
    >
      <FocusTrap>
        <div onClick={e => e.stopPropagation()}>
          {children}
        </div>
      </FocusTrap>
    </div>,
    document.body  // render into body, not the component's parent
  )
}

// ─ Tooltip Portal ─
function Tooltip({ anchor, content }: { anchor: DOMRect; content: string }) {
  return createPortal(
    <div
      style={{
        position: 'fixed',
        top: anchor.top - 32,
        left: anchor.left + anchor.width / 2,
        transform: 'translateX(-50%)',
      }}
      role="tooltip"
    >
      {content}
    </div>,
    document.getElementById('tooltip-root')!
  )
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Testing — React Testing Library + Vitest"
          description="Test user behavior, not implementation details. Write tests that closely resemble how users interact with your app. The Testing Trophy: mostly integration tests."
          level="advanced"
          resources={[
            { label: 'React Testing Library', url: 'https://testing-library.com/docs/react-testing-library/intro/', type: 'docs' },
            { label: 'Vitest', url: 'https://vitest.dev/', type: 'docs' },
            { label: 'Kent C. Dodds — Testing Trophies', url: 'https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications', type: 'article' },
            { label: 'Playwright — E2E', url: 'https://playwright.dev/', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="React Testing Library — Comprehensive Patterns"
            code={`// ─ Setup: vitest.config.ts ─
import { defineConfig } from 'vitest/config'
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    globals: true,
  },
})

// src/test/setup.ts
import '@testing-library/jest-dom'

// ─ Component Test ─
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'

describe('LoginForm', () => {
  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup()
    render(<LoginForm onLogin={vi.fn()} />)
    
    await user.click(screen.getByRole('button', { name: /log in/i }))
    
    expect(screen.getByText(/email is required/i)).toBeInTheDocument()
    expect(screen.getByText(/password is required/i)).toBeInTheDocument()
  })
  
  it('calls onLogin with credentials on valid submit', async () => {
    const user = userEvent.setup()
    const handleLogin = vi.fn()
    render(<LoginForm onLogin={handleLogin} />)
    
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com')
    await user.type(screen.getByLabelText(/password/i), 'password123')
    await user.click(screen.getByRole('button', { name: /log in/i }))
    
    expect(handleLogin).toHaveBeenCalledWith({
      email: 'alice@example.com',
      password: 'password123',
    })
  })
})

// ─ Testing with React Query ─
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
}

// ─ Testing with Redux ─
import { renderWithProviders } from '@/test/utils' // custom render with store
it('increments counter', async () => {
  const { store } = renderWithProviders(<Counter />)
  await userEvent.click(screen.getByRole('button', { name: '+' }))
  expect(store.getState().counter.value).toBe(1)
})

// ─ Mocking ─
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))
vi.mock('@/lib/api', () => ({ fetchUser: vi.fn().mockResolvedValue({ id: 1, name: 'Alice' }) }))`}
          />
        </ConceptCard>

        <ConceptCard
          title="TypeScript Advanced Patterns"
          description="Generic components, discriminated unions, conditional types, template literals, satisfies operator, infer keyword — patterns that make component APIs bulletproof."
          level="expert"
          resources={[
            { label: 'React TypeScript Cheatsheet', url: 'https://react-typescript-cheatsheet.netlify.app/', type: 'docs' },
            { label: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/intro.html', type: 'docs' },
            { label: 'TypeScript Playground', url: 'https://www.typescriptlang.org/play', type: 'playground' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Advanced TypeScript Patterns in React"
            code={`// ─ Generic components ─
interface TableProps<T extends object> {
  data: T[]
  columns: { key: keyof T; header: string; render?: (value: T[keyof T], row: T) => ReactNode }[]
  onRowClick?: (row: T) => void
}

function Table<T extends object>({ data, columns, onRowClick }: TableProps<T>) {
  return (
    <table>
      <thead><tr>{columns.map(c => <th key={String(c.key)}>{c.header}</th>)}</tr></thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i} onClick={() => onRowClick?.(row)}>
            {columns.map(c => (
              <td key={String(c.key)}>{c.render ? c.render(row[c.key], row) : String(row[c.key])}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// ─ Discriminated unions for variant components ─
type ButtonProps =
  | { variant: 'primary'; onClick: () => void; label: string }
  | { variant: 'submit'; form: string }
  | { variant: 'link'; href: string; external?: boolean }

function Button(props: ButtonProps) {
  if (props.variant === 'primary') return <button onClick={props.onClick}>{props.label}</button>
  if (props.variant === 'submit') return <button type="submit" form={props.form} />
  return <a href={props.href} target={props.external ? '_blank' : undefined} />
}

// ─ Polymorphic 'as' prop ─
type PolymorphicProps<C extends ElementType> = {
  as?: C
  children?: ReactNode
} & ComponentPropsWithoutRef<C>

function Box<C extends ElementType = 'div'>({ as, children, ...props }: PolymorphicProps<C>) {
  const Component = as ?? 'div'
  return <Component {...props}>{children}</Component>
}
// <Box as="section" id="hero"> — fully typed!

// ─ satisfies operator (TS 4.9+) ─
const routes = {
  home: '/',
  blog: '/blog',
  about: '/about',
} satisfies Record<string, string>

// ─ Template literal types ─
type EventNames = 'click' | 'hover' | 'focus'
type HandlerNames = \`on\${Capitalize<EventNames>}\` // "onClick" | "onHover" | "onFocus"

// ─ Conditional types for component libraries ─
type ExtractProps<T> = T extends React.ComponentType<infer P> ? P : never
type ButtonProps = ExtractProps<typeof Button>

// ─ Brand types to prevent primitive mix-ups ─
type UserId = string & { readonly _brand: 'UserId' }
type PostId = string & { readonly _brand: 'PostId' }
const toUserId = (id: string): UserId => id as UserId
// fetchUser(postId) — TypeScript error! Correct.`}
          />
        </ConceptCard>

        <ConceptCard
          title="Accessibility (a11y)"
          description="Semantic HTML, ARIA attributes, keyboard navigation, focus management, screen reader support. Accessibility is not optional — it's a legal requirement in many jurisdictions."
          level="advanced"
          resources={[
            { label: 'MDN ARIA Docs', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA', type: 'docs' },
            { label: 'axe DevTools', url: 'https://www.deque.com/axe/devtools/', type: 'docs' },
            { label: 'React A11y Checklist', url: 'https://www.a11yproject.com/checklist/', type: 'article' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Accessibility Patterns"
            code={`// ─ Semantic HTML first ─
// ❌ <div onClick={...}> <span>Submit</span> </div>
// ✅ <button type="button">Submit</button>

// ─ ARIA attributes ─
function Modal({ isOpen, title, children, onClose }) {
  const titleId = useId()
  
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby="modal-desc"
    >
      <h2 id={titleId}>{title}</h2>
      <p id="modal-desc">...</p>
      <button aria-label="Close dialog" onClick={onClose}>✕</button>
    </div>
  )
}

// ─ Focus management ─
function Dropdown({ items, onSelect }) {
  const listRef = useRef<HTMLUListElement>(null)
  
  const handleKeyDown = (e: KeyboardEvent) => {
    const items = listRef.current?.querySelectorAll('[role="option"]')
    const current = document.activeElement
    const index = Array.from(items ?? []).indexOf(current as Element)
    
    if (e.key === 'ArrowDown') items?.[index + 1]?.focus()
    if (e.key === 'ArrowUp') items?.[Math.max(0, index - 1)]?.focus()
    if (e.key === 'Escape') close()
  }
  
  return (
    <ul role="listbox" ref={listRef} onKeyDown={handleKeyDown}>
      {items.map(item => (
        <li
          key={item.id}
          role="option"
          aria-selected={selected === item.id}
          tabIndex={0}
          onClick={() => onSelect(item)}
          onKeyDown={e => e.key === 'Enter' && onSelect(item)}
        >
          {item.label}
        </li>
      ))}
    </ul>
  )
}

// ─ Live regions for dynamic content ─
<div aria-live="polite" aria-atomic="true" className="sr-only">
  {statusMessage} {/* Screen reader announces changes */}
</div>

// ─ Skip navigation ─
<a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
  Skip to content
</a>

// ─ Color contrast ─
// Use tools: https://webaim.org/resources/contrastchecker/
// WCAG AA: 4.5:1 for normal text, 3:1 for large text
// Tailwind audit: all gray-400 on gray-900 ≈ 7:1 ✅`}
          />
        </ConceptCard>

        <ConceptCard
          title="Internationalization (i18n) with next-intl"
          description="Multi-language support, pluralization, number/date formatting, RTL layouts. next-intl is the gold standard for Next.js App Router i18n."
          level="expert"
          resources={[
            { label: 'next-intl Docs', url: 'https://next-intl-docs.vercel.app/', type: 'docs' },
            { label: 'react-i18next', url: 'https://react.i18next.com/', type: 'docs' },
            { label: 'RTL Styling Guide', url: 'https://rtlstyling.com/', type: 'article' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Internationalization with next-intl"
            code={`// ─ File structure ─
// messages/en.json
{
  "nav": { "home": "Home", "about": "About" },
  "cart": {
    "title": "Shopping Cart",
    "items": "{count, plural, =0 {No items} one {# item} other {# items}}",
    "total": "Total: {price, number, ::currency/USD}"
  }
}

// ─ next.config.js ─
const withNextIntl = require('next-intl/plugin')
module.exports = withNextIntl('./i18n.ts')()

// ─ i18n.ts ─
import { getRequestConfig } from 'next-intl/server'
export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(\`./messages/\${locale}.json\`)).default,
}))

// ─ app/[locale]/layout.tsx ─
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'

export default async function LocaleLayout({ children, params: { locale } }) {
  const messages = await getMessages()
  return (
    <html lang={locale} dir={locale === 'ar' || locale === 'he' ? 'rtl' : 'ltr'}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

// ─ Usage in Server Component ─
import { useTranslations, useFormatter } from 'next-intl'

export default function Page() {
  const t = useTranslations('cart')
  const format = useFormatter()
  
  return (
    <div>
      <h1>{t('title')}</h1>
      <p>{t('items', { count: 3 })}</p>  {/* "3 items" */}
      <p>{format.number(49.99, { style: 'currency', currency: 'USD' })}</p>
    </div>
  )
}

// ─ RTL-aware Tailwind ─
// Tailwind v3: logical properties
<div className="ms-4 pe-6"> {/* margin-start, padding-end — works in RTL! */}`}
          />
        </ConceptCard>

        <ConceptCard
          title="Architecture — Large-Scale React Applications"
          description="Folder structure, feature-sliced design, module federation for micro-frontends, monorepo setup, and team conventions that scale to hundreds of engineers."
          level="expert"
          resources={[
            { label: 'Feature-Sliced Design', url: 'https://feature-sliced.design/', type: 'article' },
            { label: 'Bulletproof React', url: 'https://github.com/alan2207/bulletproof-react', type: 'github' },
            { label: 'Turborepo Monorepo', url: 'https://turbo.build/repo', type: 'docs' },
            { label: 'Module Federation', url: 'https://webpack.js.org/concepts/module-federation/', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="bash"
            title="Scalable Architecture Patterns"
            code={`# ─ Feature-Sliced Design (FSD) folder structure ─
src/
├── app/              # App-wide config (routing, store, providers)
├── pages/            # Next.js pages/routes — thin wrappers
├── widgets/          # Self-contained page sections (Header, Sidebar)
├── features/         # User interactions (auth, cart, comments)
│   └── auth/
│       ├── api/      # API calls for this feature
│       ├── model/    # State (Redux slice / Zustand store)
│       ├── ui/       # Components for this feature
│       └── index.ts  # Public API — only export what's needed
├── entities/         # Business objects (User, Post, Product)
├── shared/           # Reusable primitives (Button, Input, hooks, utils)
└── __tests__/

# ─ Turborepo Monorepo structure ─
packages/
├── ui/               # Shared component library
├── config/           # Shared tsconfig, eslint, tailwind presets
├── utils/            # Shared utilities
apps/
├── web/              # Main Next.js app
├── admin/            # Admin Next.js app
└── mobile/           # React Native app`}
          />
          <CodeBlock
            language="tsx"
            title="Module Boundaries & Public APIs"
            code={`// ─ Feature public API — features/auth/index.ts ─
// Only export what other features need to import
export { LoginForm } from './ui/LoginForm'
export { useAuthUser } from './model/hooks'
export { isAuthenticated } from './model/selectors'
// Don't export: internal components, implementation details

// ─ Barrel imports — features/cart/index.ts ─
export * from './ui'
export * from './model'
export type { CartItem, CartState } from './model/types'

// ─ Cross-feature communication ─
// BAD: features importing from each other directly
import { useCartStore } from '../cart/model/store' // ❌ tight coupling

// GOOD: communicate via shared entities or events
import { addItemEvent } from '@/shared/events'
dispatch(addItemEvent({ productId, qty })) // ✅

// ─ Environment-aware configuration ─
const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000',
  sentryDsn: process.env.SENTRY_DSN,
  featureFlags: {
    newCheckout: process.env.NEXT_PUBLIC_FF_NEW_CHECKOUT === 'true',
  },
} as const

// ─ Error monitoring setup ─
// _app.tsx or instrumentation.ts (Next.js)
import * as Sentry from '@sentry/nextjs'
Sentry.init({
  dsn: config.sentryDsn,
  tracesSampleRate: 0.1,
  environment: process.env.NODE_ENV,
  beforeSend: (event) => {
    if (process.env.NODE_ENV === 'development') return null
    return event
  },
})`}
          />
        </ConceptCard>
      </div>

      {/* ── Security ── */}
      <ConceptCard
        title="Security — XSS, CSP & Safe Rendering"
        description="Preventing common web vulnerabilities in React and Next.js: XSS via dangerouslySetInnerHTML, Content Security Policy headers, CSRF, and dependency auditing."
        level="expert"
      >
        <Tabs tabs={[
          {
            label: 'XSS & dangerouslySetInnerHTML',
            content: (
              <CodeBlock language="tsx" title="XSS prevention" code={`// ✅ Never trust raw HTML from users or APIs without sanitisation
import DOMPurify from 'dompurify'

function RichText({ html }: { html: string }) {
  // DOMPurify strips <script>, onerror=, javascript: hrefs etc.
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  })
  return <div dangerouslySetInnerHTML={{ __html: clean }} />
}

// ❌ Never do this with untrusted content:
// <div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ React auto-escapes JSX expressions — safe by default:
// <div>{userInput}</div>   ← this is always safe`} />
            ),
          },
          {
            label: 'Next.js Security Headers',
            content: (
              <CodeBlock language="js" title="next.config.js — security headers" code={`// next.config.js
const securityHeaders = [
  // Prevent clickjacking
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  // Block MIME sniffing
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Force HTTPS for 2 years
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  // Referrer leakage
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Permissions policy
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Content Security Policy
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'",  // relax for Next.js
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' blob: data:",
      "font-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
]

module.exports = {
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },
}`} />
            ),
          },
          {
            label: 'Input Validation & CSRF',
            content: (
              <CodeBlock language="tsx" title="Server-side validation + CSRF" code={`// app/api/contact/route.ts — always validate on the server!
import { z } from 'zod'
import { headers } from 'next/headers'

const schema = z.object({
  email: z.string().email(),
  message: z.string().min(10).max(2000),
})

export async function POST(req: Request) {
  // CSRF: verify origin header matches your domain
  const origin = headers().get('origin')
  if (origin !== process.env.NEXT_PUBLIC_APP_URL) {
    return Response.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const result = schema.safeParse(body)
  if (!result.success) {
    return Response.json({ error: result.error.flatten() }, { status: 400 })
  }

  // Safe to use result.data — typed and validated
  return Response.json({ ok: true })
}

// npm audit — check for known CVEs in dependencies
// npx better-npm-audit audit --level=high`} />
            ),
          },
        ]} />
        <ResourceLinks links={[
          { label: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', type: 'article' },
          { label: 'DOMPurify', url: 'https://github.com/cure53/DOMPurify', type: 'github' },
          { label: 'Next.js Security Headers', url: 'https://nextjs.org/docs/app/building-your-application/configuring/content-security-policy', type: 'docs' },
          { label: 'MDN CSP Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP', type: 'docs' },
        ]} />
      </ConceptCard>

      {/* ── React Internals ── */}
      <ConceptCard
        title="React Internals — Fiber, Reconciliation & Rendering"
        description="How React works under the hood: the Fiber architecture, reconciliation algorithm, render vs commit phase, priority lanes, and why the key prop matters so much."
        level="expert"
      >
        <Tabs tabs={[
          {
            label: 'Fiber & Reconciliation',
            content: (
              <CodeBlock language="tsx" title="How React reconciles the tree" code={`// React maintains two trees:
//   current tree  — what's on screen right now
//   work-in-progress tree — the next render being computed

// ─ Render phase (interruptible, pure, no side-effects) ─
// React traverses the component tree, calls render/function body,
// builds a new work-in-progress Fiber tree and calculates a "diff".

// ─ Commit phase (synchronous, applies DOM changes) ─
// React flushes the diff to the DOM in three sub-phases:
//   1. beforeMutation  — reads DOM layout (getSnapshotBeforeUpdate)
//   2. mutation        — inserts / updates / deletes DOM nodes
//   3. layout          — runs useLayoutEffect, componentDidMount/Update

// ─ Each component = a Fiber node ─
interface Fiber {
  type: string | Function       // 'div' | MyComponent
  key: string | null
  stateNode: HTMLElement | null // the actual DOM node (leaf fibers)
  child: Fiber | null           // first child
  sibling: Fiber | null         // next sibling
  return: Fiber | null          // parent
  pendingProps: object
  memoizedState: Hook | null    // linked list of hooks
  flags: number                 // side-effect bitmask (Placement, Update, Deletion…)
  lanes: number                 // priority lanes (SyncLane, DefaultLane, etc.)
}`} />
            ),
          },
          {
            label: 'Why key Matters',
            content: (
              <CodeBlock language="tsx" title="Key-based reconciliation" code={`// React uses key to identify which items changed in a list.
// Without a stable key, React may reuse the wrong Fiber.

// ❌ Using index as key — breaks on reorder/insert/delete
items.map((item, i) => <Row key={i} item={item} />)

// ✅ Use a stable, unique ID
items.map(item => <Row key={item.id} item={item} />)

// 🔑 Key is also a escape hatch to force full remount
// Change key → React destroys old Fiber + creates new one
// Useful to reset component state without unmounting parent:
<UserProfile key={userId} />
//  ^ changing userId discards all state and effects instantly

// 🔑 Same key across different positions = preserved state
// Different key at same position = fresh component`} />
            ),
          },
          {
            label: 'Concurrent Mode & Lanes',
            content: (
              <CodeBlock language="tsx" title="Priority lanes & interruptible rendering" code={`// React 18 Concurrent Mode: render phase is interruptible.
// React can pause a low-priority render to handle urgent user input.

// Priority Lanes (simplified):
//  SyncLane          — ReactDOM.flushSync, legacy mode
//  InputContinuousLane — continuous events (mousemove, scroll)
//  DefaultLane       — normal setState calls
//  TransitionLane    — startTransition / useTransition
//  IdleLane          — offscreen, speculative pre-rendering

import { useTransition, useDeferredValue } from 'react'

function SearchPage() {
  const [query, setQuery] = useState('')
  const [isPending, startTransition] = useTransition()
  const deferred = useDeferredValue(query)   // lags behind intentionally

  const handleInput = (val: string) => {
    setQuery(val)                        // SyncLane — updates input immediately
    startTransition(() => {             // TransitionLane — can yield to browser
      setSearchResults(search(val))
    })
  }
  // isPending === true while the transition is computing
}`} />
            ),
          },
          {
            label: 'Hooks Internals',
            content: (
              <CodeBlock language="tsx" title="How hooks are stored on the Fiber" code={`// Each Fiber has a memoizedState linked list — one node per hook call.
// ORDER matters: React matches hooks by position on every render.

// Simplified hook queue for: useState → useEffect → useState
//
//  fiber.memoizedState → { queue: countQueue,  next:
//                        { deps: [...],        next:
//                        { queue: nameQueue,   next: null }}}

// This is why hooks must never be called conditionally:
function BrokenComponent({ show }: { show: boolean }) {
  if (show) {
    const [a] = useState(0)   // ❌ hook 1 only sometimes!
  }
  const [b] = useState('')    // React thinks this is always hook 1
  // → "Rendered more hooks than during the previous render"
}

// React DevTools "hooks" inspector reads this linked list and
// labels each node using its call-site (via source maps).`} />
            ),
          },
        ]} />
        <ResourceLinks links={[
          { label: 'React Fiber Architecture (acdlite)', url: 'https://github.com/acdlite/react-fiber-architecture', type: 'github' },
          { label: 'React Source — ReactFiber.js', url: 'https://github.com/facebook/react/blob/main/packages/react-reconciler/src/ReactFiber.js', type: 'github' },
          { label: 'Inside Fiber (in-depth overview)', url: 'https://blog.ag-grid.com/inside-fiber-an-in-depth-overview-of-the-new-reconciliation-algorithm-in-react/', type: 'article' },
          { label: 'React Working Group — Concurrent', url: 'https://github.com/reactwg/react-18/discussions', type: 'github' },
        ]} />
      </ConceptCard>

      {/* ── CI/CD & DevOps ── */}
      <ConceptCard
        title="CI/CD & DevOps — Shipping React at Scale"
        description="GitHub Actions pipelines, Docker multi-stage builds, bundle analysis, environment management, and next build optimisations for production-grade deployments."
        level="expert"
      >
        <Tabs tabs={[
          {
            label: 'GitHub Actions Pipeline',
            content: (
              <CodeBlock language="yaml" title=".github/workflows/ci.yml" code={`name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - run: npm ci                         # locked install

      - run: npx tsc --noEmit               # type-check
      - run: npm run lint                    # ESLint
      - run: npm test -- --coverage          # Vitest / Jest
      - run: npm run build                   # next build (catches runtime errors)

  deploy:
    needs: ci
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm run build
      # Deploy to Vercel / Cloud Run / etc.
      - run: npx vercel --prod --token \${{ secrets.VERCEL_TOKEN }}`} />
            ),
          },
          {
            label: 'Docker Multi-Stage',
            content: (
              <CodeBlock language="docker" title="Dockerfile" code={`# Stage 1 — deps
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# Stage 2 — builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3 — runner (minimal image, ~200MB vs ~1GB)
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Next.js standalone output (no node_modules needed in runner!)
# next.config.js → output: 'standalone'
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]`} />
            ),
          },
          {
            label: 'Bundle Analysis',
            content: (
              <CodeBlock language="js" title="next.config.js — bundle analyser" code={`// npm install --save-dev @next/bundle-analyzer
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

/** @type {import('next').NextConfig} */
module.exports = withBundleAnalyzer({
  output: 'standalone',           // shrinks Docker image dramatically
  compress: true,                  // gzip static assets
  poweredByHeader: false,          // don't leak server info

  // Code-split at the route level (default in App Router)
  // For heavy libs, prefer dynamic imports:
  // const HeavyChart = dynamic(() => import('recharts'), { ssr: false })

  experimental: {
    optimizePackageImports: [       // tree-shake icon/component libs
      'lucide-react',
      '@radix-ui/react-icons',
    ],
  },
})

// Run with:  ANALYZE=true npm run build
// Opens client.html + server.html showing every module's size`} />
            ),
          },
          {
            label: 'Env Management',
            content: (
              <CodeBlock language="bash" title="Environment variable strategy" code={`# .env.local          — local dev secrets, never committed
# .env.development     — committed dev defaults
# .env.production      — committed prod defaults (no secrets)
# .env.test            — test-specific overrides

# Next.js env rules:
#  NEXT_PUBLIC_*  → exposed to browser bundle (baked at build time)
#  Everything else → server-only (safe for DB passwords, API keys)

# Validate all env vars at startup — crash fast with a clear message:
# lib/env.ts
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL:            z.string().url(),
  NEXTAUTH_SECRET:         z.string().min(32),
  NEXT_PUBLIC_API_URL:     z.string().url(),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
})

export const env = envSchema.parse(process.env)
// ^ throws at startup if any required var is missing or malformed
// import { env } from '@/lib/env' everywhere instead of process.env`} />
            ),
          },
        ]} />
        <ResourceLinks links={[
          { label: 'GitHub Actions Docs', url: 'https://docs.github.com/en/actions', type: 'docs' },
          { label: 'Next.js Standalone Output', url: 'https://nextjs.org/docs/app/api-reference/next-config-js/output', type: 'docs' },
          { label: '@next/bundle-analyzer', url: 'https://www.npmjs.com/package/@next/bundle-analyzer', type: 'docs' },
          { label: 'Dockerfile best practices', url: 'https://docs.docker.com/build/building/best-practices/', type: 'docs' },
          { label: 't3-env — type-safe env vars', url: 'https://env.t3.gg/', type: 'github' },
        ]} />
      </ConceptCard>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">🎓 Staff Engineer Resources</h3>
        <ResourceLinks links={[
          { label: 'Bulletproof React (GitHub)', url: 'https://github.com/alan2207/bulletproof-react', type: 'github' },
          { label: 'React TypeScript Cheatsheet', url: 'https://react-typescript-cheatsheet.netlify.app/', type: 'docs' },
          { label: 'React Testing Library', url: 'https://testing-library.com/docs/react-testing-library/intro/', type: 'docs' },
          { label: 'Feature-Sliced Design', url: 'https://feature-sliced.design/', type: 'article' },
          { label: 'a11y Project Checklist', url: 'https://www.a11yproject.com/checklist/', type: 'article' },
          { label: 'next-intl Docs', url: 'https://next-intl-docs.vercel.app/', type: 'docs' },
          { label: 'Turborepo Monorepo Docs', url: 'https://turbo.build/repo/docs', type: 'docs' },
          { label: 'Kent C. Dodds — Epic Web Dev', url: 'https://www.epicweb.dev/', type: 'article' },
          { label: 'Josh Comeau — CSS for JS Devs', url: 'https://css-for-js.dev/', type: 'article' },
          { label: 'Dan Abramov\'s Overreacted Blog', url: 'https://overreacted.io/', type: 'article' },
          { label: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/', type: 'article' },
          { label: 'React Fiber Architecture', url: 'https://github.com/acdlite/react-fiber-architecture', type: 'github' },
          { label: 'GitHub Actions', url: 'https://docs.github.com/en/actions', type: 'docs' },
        ]} />
      </div>
    </PageWrapper>
  )
}
