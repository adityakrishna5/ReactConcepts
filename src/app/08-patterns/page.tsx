'use client'

import { useState, createContext, useContext, useRef, cloneElement, Children, ReactNode, ComponentType, ReactElement } from 'react'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, Tabs, ResourceLinks } from '@/components/ui'
import { ChevronDown } from 'lucide-react'

// ─── HOC Demo ────────────────────────────────────────────────────────────────
function withLoading<T extends object>(WrappedComponent: ComponentType<T>) {
  return function WithLoadingWrapper(props: T & { isLoading?: boolean }) {
    const { isLoading, ...rest } = props
    if (isLoading) return <div className="animate-pulse h-8 bg-gray-700 rounded w-full" />
    return <WrappedComponent {...(rest as T)} />
  }
}

function UserCard({ name, email }: { name: string; email: string }) {
  return (
    <div className="bg-gray-800 rounded-lg px-3 py-2">
      <p className="text-white text-sm font-medium">{name}</p>
      <p className="text-gray-400 text-xs">{email}</p>
    </div>
  )
}

const UserCardWithLoading = withLoading(UserCard)

function HOCDemo() {
  const [loading, setLoading] = useState(false)
  return (
    <div className="space-y-3">
      <button
        onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500) }}
        className="text-xs bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded transition-colors"
      >
        Simulate Loading
      </button>
      <UserCardWithLoading isLoading={loading} name="Alice Johnson" email="alice@example.com" />
    </div>
  )
}

// ─── Compound Components Demo ───────────────────────────────────────────────
const TabsContext = createContext<{ active: string; setActive: (v: string) => void } | null>(null)

function AccordionGroup({ children, defaultOpen }: { children: ReactNode; defaultOpen?: string }) {
  const [active, setActive] = useState(defaultOpen ?? '')
  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <div className="space-y-1">{children}</div>
    </TabsContext.Provider>
  )
}

function AccordionItem({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const ctx = useContext(TabsContext)!
  const open = ctx.active === id
  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700">
      <button
        onClick={() => ctx.setActive(open ? '' : id)}
        className="w-full flex items-center justify-between px-3 py-2 text-sm text-white text-left"
      >
        {title}
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-3 pb-3 text-xs text-gray-400">{children}</div>}
    </div>
  )
}

function CompoundDemo() {
  return (
    <AccordionGroup defaultOpen="a">
      <AccordionItem id="a" title="What is Compound Components?">
        A pattern where a parent component shares implicit state with its children via Context.
        Children are aware of the parent&apos;s state without prop drilling.
      </AccordionItem>
      <AccordionItem id="b" title="When should I use it?">
        When building complex UI components like Accordion, Tabs, Select, Dropdowns, TreeViews.
        Gives consumers flexibility in composing the sub-components.
      </AccordionItem>
      <AccordionItem id="c" title="Alternatives?">
        Render Props or children-as-function pattern. Compound components are usually cleaner for JSX-heavy APIs.
      </AccordionItem>
    </AccordionGroup>
  )
}

// ─── Render Props Demo ────────────────────────────────────────────────────────
function MouseTracker({ render }: { render: (pos: { x: number; y: number }) => ReactNode }) {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  return (
    <div
      onMouseMove={e => {
        const rect = e.currentTarget.getBoundingClientRect()
        setPos({ x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) })
      }}
      className="h-24 bg-gray-800 rounded-lg border border-gray-700 cursor-crosshair relative select-none"
    >
      {render(pos)}
    </div>
  )
}

function RenderPropsDemo() {
  return (
    <MouseTracker
      render={({ x, y }) => (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-gray-400 text-xs font-mono">x: {x}, y: {y}</p>
          <div
            className="absolute w-3 h-3 bg-red-500 rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2"
            style={{ left: x, top: y }}
          />
        </div>
      )}
    />
  )
}

// ─── Edit code snippets ──────────────────────────────────────────────────────

const hocEditCode = `function withLoading(WrappedComponent) {
  return function WithLoadingWrapper({ isLoading, ...props }) {
    if (isLoading) return (
      <div style={{height:40,background:'#374151',borderRadius:8,
        animation:'pulse 1.5s ease-in-out infinite',opacity:0.7}} />
    )
    return <WrappedComponent {...props} />
  }
}

function UserCard({ name, email }) {
  return (
    <div style={{background:'#1f2937',borderRadius:8,padding:'10px 14px'}}>
      <p style={{color:'white',fontSize:14,fontWeight:500,margin:0}}>{name}</p>
      <p style={{color:'#9ca3af',fontSize:12,margin:0}}>{email}</p>
    </div>
  )
}

const UserCardWithLoading = withLoading(UserCard)

function App() {
  const [loading, setLoading] = useState(false)
  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:12}}>
      <button
        onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500) }}
        style={{background:'#374151',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer',alignSelf:'flex-start',fontSize:13}}
      >Simulate Loading (1.5s)</button>
      <UserCardWithLoading isLoading={loading} name="Alice Johnson" email="alice@example.com" />
    </div>
  )
}
render(<App />)`

const compoundEditCode = `const AccordionCtx = createContext({ active: '', setActive: () => {} })

function Accordion({ children, defaultOpen }) {
  const [active, setActive] = useState(defaultOpen || '')
  return (
    <AccordionCtx.Provider value={{ active, setActive }}>
      <div style={{display:'flex',flexDirection:'column',gap:4}}>{children}</div>
    </AccordionCtx.Provider>
  )
}

function Item({ id, title, children }) {
  const { active, setActive } = useContext(AccordionCtx)
  const open = active === id
  return (
    <div style={{background:'#1f2937',borderRadius:8,overflow:'hidden',border:'1px solid #374151'}}>
      <button
        onClick={() => setActive(open ? '' : id)}
        style={{width:'100%',padding:'10px 14px',background:'none',border:'none',color:'white',cursor:'pointer',textAlign:'left',fontSize:13,fontWeight:500,display:'flex',justifyContent:'space-between',alignItems:'center'}}
      >
        <span>{title}</span>
        <span style={{color:'#6b7280',fontSize:11}}>{open ? '▲' : '▼'}</span>
      </button>
      {open && <div style={{padding:'0 14px 12px',color:'#9ca3af',fontSize:13,lineHeight:1.6}}>{children}</div>}
    </div>
  )
}

function App() {
  return (
    <div style={{padding:16}}>
      <Accordion defaultOpen="a">
        <Item id="a" title="What is React?">A declarative, component-based JavaScript library for building UIs using a virtual DOM.</Item>
        <Item id="b" title="What are Hooks?">Functions that let you use state and lifecycle features in function components.</Item>
        <Item id="c" title="What is the Context API?">A way to pass data through the component tree without prop drilling at every level.</Item>
      </Accordion>
    </div>
  )
}
render(<App />)`

const renderPropsEditCode = `function MouseTracker({ children }) {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  return (
    <div
      onMouseMove={e => {
        const rect = e.currentTarget.getBoundingClientRect()
        setPos({ x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) })
      }}
      style={{background:'#111827',borderRadius:8,padding:16,minHeight:120,cursor:'crosshair',position:'relative'}}
    >
      {children(pos)}
    </div>
  )
}

function App() {
  return (
    <div style={{padding:16}}>
      <p style={{color:'#6b7280',fontSize:12,marginBottom:8}}>Move your mouse inside the box:</p>
      <MouseTracker>
        {({ x, y }) => (
          <div>
            <p style={{color:'#67e8f9',fontFamily:'monospace',fontSize:15,margin:0}}>x: {x}, y: {y}</p>
            <p style={{color:'#9ca3af',fontSize:12,marginTop:8}}>The render prop pattern passes data via a function prop. The parent controls data, children control rendering.</p>
          </div>
        )}
      </MouseTracker>
    </div>
  )
}
render(<App />)`

export default function PatternsPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🏛️"
        title="React Design Patterns"
        subtitle="HOC, Render Props, Compound Components, Container/Presentational, Observer, Provider patterns & more"
        level="Expert"
      />

      <InfoBox title="Why Patterns Matter">
        Design patterns solve recurring problems in maintainable, reusable, and testable ways.
        At the staff engineer level, choosing the right pattern — and knowing when NOT to use a pattern — is what separates
        great component APIs from confusing ones.
      </InfoBox>

      <div className="space-y-4">
        <ConceptCard
          title="1. Higher-Order Components (HOC)"
          description="A function that takes a component and returns an enhanced component. Classic pattern for cross-cutting concerns like auth, analytics, error handling, loading states."
          level="intermediate"
          resources={[
            { label: 'React HOC Docs (Legacy)', url: 'https://legacy.reactjs.org/docs/higher-order-components.html', type: 'docs' },
            { label: 'Patterns.dev — HOC', url: 'https://www.patterns.dev/react/hoc-pattern', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="HOC Demo — withLoading" editCode={hocEditCode}><HOCDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Higher-Order Components"
                    code={`// ─ 1. withLoading — add loading skeleton to any component ─
function withLoading<T extends object>(WrappedComponent: ComponentType<T>) {
  const displayName = WrappedComponent.displayName ?? WrappedComponent.name
  
  function WithLoading({ isLoading, ...props }: T & { isLoading?: boolean }) {
    if (isLoading) return <Skeleton />
    return <WrappedComponent {...(props as T)} />
  }
  
  WithLoading.displayName = \`withLoading(\${displayName})\`
  return WithLoading
}

// ─ 2. withAuth — redirect if not authenticated ─
function withAuth<T extends object>(Component: ComponentType<T>) {
  return function AuthGuard(props: T) {
    const { user, loading } = useAuth()
    if (loading) return <Spinner />
    if (!user) { redirect('/login'); return null }
    return <Component {...props} />
  }
}

// ─ 3. withErrorBoundary ─
function withErrorBoundary<T extends object>(
  Component: ComponentType<T>,
  fallback: ReactNode
) {
  return function WithErrorBoundary(props: T) {
    return (
      <ErrorBoundary fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    )
  }
}

// Usage:
const ProtectedDashboard = withAuth(withErrorBoundary(Dashboard, <Error />))

// ⚠️ HOC Pitfalls:
// - Wrapper hell (multiple HOCs → deeply nested DevTools)
// - Static method hoisting: use hoist-non-react-statics
// - Ref forwarding: use React.forwardRef
// - Modern alternative: custom hooks (for logic), slots pattern (for UI)`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="2. Compound Components"
          description="A parent component shares implicit state with children via Context. Consumers compose sub-components rather than configuring a monolithic API."
          level="advanced"
          resources={[
            { label: 'Patterns.dev — Compound Components', url: 'https://www.patterns.dev/react/compound-pattern', type: 'article' },
            { label: 'Kent C. Dodds — Compound Components', url: 'https://kentcdodds.com/blog/compound-components-with-react-hooks', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Compound Accordion" editCode={compoundEditCode}><CompoundDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Compound Components Pattern"
                    code={`// ─ Context shared across compound sub-components ─
const SelectContext = createContext<SelectContextType | null>(null)
const useSelectContext = () => {
  const ctx = useContext(SelectContext)
  if (!ctx) throw new Error('Must be used within Select')
  return ctx
}

// ─ Parent manages state ─
function Select({ children, defaultValue, onChange }: SelectProps) {
  const [value, setValue] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  
  const handleSelect = (v: string) => {
    setValue(v)
    setOpen(false)
    onChange?.(v)
  }
  
  return (
    <SelectContext.Provider value={{ value, open, setOpen, handleSelect }}>
      <div className="relative">{children}</div>
    </SelectContext.Provider>
  )
}

// ─ Sub-components consume context ─
function SelectTrigger({ children }: { children: ReactNode }) {
  const { value, open, setOpen } = useSelectContext()
  return <button onClick={() => setOpen(!open)}>{children ?? value}</button>
}

function SelectContent({ children }: { children: ReactNode }) {
  const { open } = useSelectContext()
  if (!open) return null
  return <div className="dropdown">{children}</div>
}

function SelectItem({ value, children }: { value: string; children: ReactNode }) {
  const { handleSelect, value: selected } = useSelectContext()
  return (
    <div
      onClick={() => handleSelect(value)}
      className={selected === value ? 'bg-blue-500' : ''}
    >
      {children}
    </div>
  )
}

// Attach sub-components (optional — namespace them)
Select.Trigger = SelectTrigger
Select.Content = SelectContent
Select.Item = SelectItem

// ─ Consumer API — very clean ─
<Select defaultValue="react" onChange={console.log}>
  <Select.Trigger />
  <Select.Content>
    <Select.Item value="react">React</Select.Item>
    <Select.Item value="vue">Vue</Select.Item>
    <Select.Item value="svelte">Svelte</Select.Item>
  </Select.Content>
</Select>`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="3. Render Props"
          description="Pass a function as a prop that returns JSX. The component provides state/behavior; the consumer controls rendering. Superseded by hooks for logic, still useful for UI inversion."
          level="intermediate"
          resources={[
            { label: 'React Render Props', url: 'https://legacy.reactjs.org/docs/render-props.html', type: 'docs' },
            { label: 'Patterns.dev — Render Props', url: 'https://www.patterns.dev/react/render-props-pattern', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Render Props — Mouse Tracker (move mouse inside)" editCode={renderPropsEditCode}><RenderPropsDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Render Props & children-as-function"
                    code={`// ─ Classic render prop ─
function DataFetcher<T>({
  url,
  render,
}: {
  url: string
  render: (state: { data: T | null; loading: boolean; error: Error | null }) => ReactNode
}) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  
  useEffect(() => {
    fetch(url)
      .then(r => r.json())
      .then(data => setState({ data, loading: false, error: null }))
      .catch(error => setState({ data: null, loading: false, error }))
  }, [url])
  
  return <>{render(state)}</>
}

// Usage:
<DataFetcher
  url="/api/users"
  render={({ data, loading }) =>
    loading ? <Spinner /> : <UserList users={data} />
  }
/>

// ─ children-as-function (same idea) ─
<Toggle defaultOn>
  {({ on, toggle }) => (
    <button onClick={toggle}>{on ? '🌙' : '☀️'}</button>
  )}
</Toggle>

// ─ Modern equivalent with custom hook ─
function useMousePosition() {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const ref = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const handler = (e: MouseEvent) => setPos({ x: e.offsetX, y: e.offsetY })
    el.addEventListener('mousemove', handler)
    return () => el.removeEventListener('mousemove', handler)
  }, [])
  
  return { ref, pos }
}

// Custom hook is cleaner — use render props when you need UI inversion`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="4. Container / Presentational Pattern"
          description="Separate data-fetching/business logic (smart containers) from rendering (dumb presentational). Promotes testability and reusability."
          level="beginner"
          resources={[
            { label: 'Dan Abramov — Presentational & Container', url: 'https://medium.com/@dan_abramov/smart-and-dumb-components-7ca2f9a7c7d0', type: 'article' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Container / Presentational"
            code={`// ─ Presentational (dumb) — pure rendering, no data logic ─
interface UserProfileProps {
  user: User
  onFollow: () => void
  isFollowing: boolean
  isLoading: boolean
}

function UserProfile({ user, onFollow, isFollowing, isLoading }: UserProfileProps) {
  return (
    <div className="card">
      <Avatar src={user.avatar} />
      <h2>{user.name}</h2>
      <p>{user.bio}</p>
      <button onClick={onFollow} disabled={isLoading}>
        {isFollowing ? 'Unfollow' : 'Follow'}
      </button>
    </div>
  )
}

// ─ Container (smart) — data fetching, state, side effects ─
function UserProfileContainer({ userId }: { userId: string }) {
  const { data: user, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
  })
  
  const followMutation = useMutation({ mutationFn: toggleFollow })
  const isFollowing = useAppSelector(state => state.follows.includes(userId))
  
  if (isLoading || !user) return <UserProfileSkeleton />
  
  return (
    <UserProfile
      user={user}
      onFollow={() => followMutation.mutate(userId)}
      isFollowing={isFollowing}
      isLoading={followMutation.isPending}
    />
  )
}

// ─ Modern take with hooks ─
// The container/presentational split is less strict with hooks.
// Extract logic into custom hooks instead:
function useUserProfile(userId: string) {
  const { data: user } = useQuery({ queryKey: ['user', userId], queryFn: () => fetchUser(userId) })
  const dispatch = useAppDispatch()
  const isFollowing = useAppSelector(state => state.follows.includes(userId))
  const follow = () => dispatch(toggleFollow(userId))
  return { user, isFollowing, follow }
}`}
          />
        </ConceptCard>

        <ConceptCard
          title="5. Provider Pattern & Dependency Injection"
          description="Use Context + custom hooks to inject behavior throughout the component tree. Enables swappable implementations (great for testing)."
          level="advanced"
          resources={[
            { label: 'Patterns.dev — Provider', url: 'https://www.patterns.dev/react/provider-pattern', type: 'article' },
            { label: 'Dependency Injection in React', url: 'https://tkdodo.eu/blog/react-query-and-type-safety', type: 'article' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Provider Pattern — Dependency Injection"
            code={`// ─ Abstract interface ─
interface AnalyticsService {
  track: (event: string, props?: Record<string, unknown>) => void
  identify: (userId: string) => void
}

const AnalyticsContext = createContext<AnalyticsService | null>(null)

export const useAnalytics = () => {
  const ctx = useContext(AnalyticsContext)
  if (!ctx) throw new Error('Must be inside AnalyticsProvider')
  return ctx
}

// ─ Real implementation ─
const segmentAnalytics: AnalyticsService = {
  track: (event, props) => window.analytics.track(event, props),
  identify: (id) => window.analytics.identify(id),
}

// ─ Mock for testing ─
const mockAnalytics: AnalyticsService = {
  track: jest.fn(),
  identify: jest.fn(),
}

// ─ Provider ─
export function AnalyticsProvider({ children }: { children: ReactNode }) {
  return (
    <AnalyticsContext.Provider value={segmentAnalytics}>
      {children}
    </AnalyticsContext.Provider>
  )
}

// ─ Consume anywhere ─
function BuyButton({ product }: { product: Product }) {
  const analytics = useAnalytics()
  
  return (
    <button onClick={() => {
      addToCart(product)
      analytics.track('Product Added', { productId: product.id, price: product.price })
    }}>
      Add to Cart
    </button>
  )
}

// ─ Test ─
render(
  <AnalyticsContext.Provider value={mockAnalytics}>
    <BuyButton product={...} />
  </AnalyticsContext.Provider>
)
expect(mockAnalytics.track).toHaveBeenCalledWith('Product Added', { ... })`}
          />
        </ConceptCard>

        <ConceptCard
          title="6. Builder & Factory Patterns (TypeScript)"
          description="Builder pattern constructs complex objects step-by-step. Factory pattern creates objects without specifying their exact class. Both are essential in form builders, query builders, test data factories."
          level="expert"
          resources={[
            { label: 'TypeScript Design Patterns', url: 'https://refactoring.guru/design-patterns/typescript', type: 'article' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Builder & Factory Patterns in React/TypeScript"
            code={`// ─ Builder Pattern — Query Builder ─
class QueryBuilder<T> {
  private _endpoint = ''
  private _filters: Record<string, unknown> = {}
  private _pagination = { page: 1, limit: 10 }
  private _sort: { field: keyof T; order: 'asc' | 'desc' } | null = null
  
  endpoint(url: string) { this._endpoint = url; return this }
  where(field: keyof T, value: unknown) { this._filters[field as string] = value; return this }
  paginate(page: number, limit = 10) { this._pagination = { page, limit }; return this }
  orderBy(field: keyof T, order: 'asc' | 'desc' = 'asc') { this._sort = { field, order }; return this }
  
  build() {
    const params = new URLSearchParams({
      ...this._filters as Record<string, string>,
      page: String(this._pagination.page),
      limit: String(this._pagination.limit),
      ...(this._sort && { sortBy: String(this._sort.field), order: this._sort.order }),
    })
    return { url: \`\${this._endpoint}?\${params}\` }
  }
}

// Usage:
const query = new QueryBuilder<User>()
  .endpoint('/api/users')
  .where('role', 'admin')
  .where('active', true)
  .paginate(2, 20)
  .orderBy('createdAt', 'desc')
  .build()
// { url: '/api/users?role=admin&active=true&page=2&limit=20&sortBy=createdAt&order=desc' }

// ─ Factory Pattern — Test Data Factories ─
type FactoryFn<T> = (overrides?: Partial<T>) => T

function createFactory<T>(defaults: T): FactoryFn<T> {
  let id = 1
  return (overrides = {}) => ({
    ...defaults,
    id: id++ as unknown as T[keyof T],
    ...overrides,
  })
}

const createUser = createFactory<User>({
  id: 0, name: 'John Doe', email: 'john@example.com',
  role: 'user', avatar: '/default.png', createdAt: new Date(),
})

// Tests:
const admin = createUser({ role: 'admin' })
const users = Array.from({ length: 5 }, () => createUser())`}
          />
        </ConceptCard>
      </div>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">🏛️ Patterns Resources</h3>
        <ResourceLinks links={[
          { label: 'Patterns.dev', url: 'https://www.patterns.dev/', type: 'docs' },
          { label: 'Kent C. Dodds Blog', url: 'https://kentcdodds.com/blog', type: 'article' },
          { label: 'Dan Abramov — Presentational & Container', url: 'https://medium.com/@dan_abramov/smart-and-dumb-components-7ca2f9a7c7d0', type: 'article' },
          { label: 'Refactoring.guru TypeScript', url: 'https://refactoring.guru/design-patterns/typescript', type: 'article' },
          { label: 'StackBlitz Patterns Playground', url: 'https://stackblitz.com/edit/react-design-patterns', type: 'playground' },
          { label: 'React Bits — Patterns & Techniques', url: 'https://vasanthk.gitbooks.io/react-bits/', type: 'article' },
        ]} />
      </div>
    </PageWrapper>
  )
}
