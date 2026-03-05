'use client'

import { useState, Suspense } from 'react'
import {
  PageWrapper, SectionHeader, ConceptCard, CodeBlock,
  InfoBox, WarningBox, Tabs, DemoWrapper,
} from '@/components/ui'
import { LiveCodeEditor } from '@/components/LiveCodeEditor'

// ─── Mini interactive demos ────────────────────────────────────────────────────

function PyramidDemo() {
  const [active, setActive] = useState<string | null>(null)
  const layers = [
    {
      id: 'e2e',
      label: 'E2E Tests',
      width: 'w-44',
      bg: 'bg-red-700/70 hover:bg-red-600/80',
      badge: '~10%',
      desc: 'Playwright / Cypress — simulate real user flows end-to-end in a real browser. Slowest, most expensive, highest confidence.',
      tools: ['Playwright', 'Cypress', 'Puppeteer'],
      cost: 'Minutes per run',
      count: 'Fewest',
    },
    {
      id: 'integration',
      label: 'Integration Tests',
      width: 'w-64',
      bg: 'bg-yellow-700/70 hover:bg-yellow-600/80',
      badge: '~30%',
      desc: 'React Testing Library — render several components together, mock the network. Medium speed & cost.',
      tools: ['React Testing Library', 'MSW', 'Vitest'],
      cost: 'Seconds per run',
      count: 'Some',
    },
    {
      id: 'unit',
      label: 'Unit Tests',
      width: 'w-80',
      bg: 'bg-green-700/70 hover:bg-green-600/80',
      badge: '~60%',
      desc: 'Jest / Vitest — test a single function, hook, or component in isolation. Fastest, cheapest, most numerous.',
      tools: ['Jest', 'Vitest', 'testing-library/react-hooks'],
      cost: 'Milliseconds',
      count: 'Most',
    },
  ]
  const info = active ? layers.find(l => l.id === active) : null

  return (
    <div className="p-4 space-y-4">
      <p className="text-gray-400 text-sm">Click a layer to learn more:</p>
      <div className="flex flex-col items-center gap-1.5">
        {layers.map(l => (
          <button
            key={l.id}
            onClick={() => setActive(active === l.id ? null : l.id)}
            className={`${l.width} ${l.bg} ${active === l.id ? 'ring-2 ring-white/40' : ''} text-white text-xs font-semibold py-2.5 rounded-lg transition-all flex items-center justify-between px-4`}
          >
            <span>{l.label}</span>
            <span className="opacity-70">{l.badge}</span>
          </button>
        ))}
      </div>
      {info && (
        <div className="bg-gray-900 rounded-lg border border-gray-700 p-4 space-y-2">
          <p className="text-white text-sm font-semibold">{info.label}</p>
          <p className="text-gray-400 text-sm">{info.desc}</p>
          <div className="flex flex-wrap gap-2">
            {info.tools.map(t => (
              <span key={t} className="text-xs bg-gray-800 text-gray-300 border border-gray-700 px-2 py-0.5 rounded">{t}</span>
            ))}
          </div>
          <div className="flex gap-6 text-xs text-gray-500">
            <span>⏱ {info.cost}</span>
            <span>📊 {info.count}</span>
          </div>
        </div>
      )}
    </div>
  )
}

function QueryCheatsheet() {
  const [filter, setFilter] = useState<'all' | 'preferred' | 'avoid'>('all')
  const queries = [
    { name: 'getByRole',         type: 'preferred', a11y: true,  async: false, desc: 'Finds by ARIA role. Best choice — mirrors how assistive tech works.' },
    { name: 'getByLabelText',    type: 'preferred', a11y: true,  async: false, desc: 'Finds form fields by their <label>. Forces accessible markup.' },
    { name: 'getByPlaceholderText', type: 'ok',     a11y: false, async: false, desc: 'Finds input by placeholder. OK when label is not feasible.' },
    { name: 'getByText',         type: 'preferred', a11y: false, async: false, desc: 'Finds visible text. Great for buttons, headings, paragraphs.' },
    { name: 'getByDisplayValue', type: 'ok',        a11y: false, async: false, desc: 'Finds selected value of input/select/textarea.' },
    { name: 'getByAltText',      type: 'preferred', a11y: true,  async: false, desc: 'Finds image by alt text.' },
    { name: 'getByTitle',        type: 'ok',        a11y: false, async: false, desc: 'Finds by title attribute. Only use when unavoidable.' },
    { name: 'getByTestId',       type: 'avoid',     a11y: false, async: false, desc: 'Last resort. data-testid is invisible to users — prefer role/label.' },
    { name: 'findByRole',        type: 'preferred', a11y: true,  async: true,  desc: 'Async version of getByRole — returns a Promise. Use for data that loads.' },
    { name: 'queryByRole',       type: 'preferred', a11y: true,  async: false, desc: 'Returns null instead of throwing when element is absent. Use for asserting absence.' },
  ]
  const badge: Record<string, string> = {
    preferred: 'bg-green-900/60 text-green-400 border-green-800/50',
    ok:        'bg-yellow-900/60 text-yellow-400 border-yellow-800/50',
    avoid:     'bg-red-900/60 text-red-400 border-red-800/50',
  }
  const visible = queries.filter(q => filter === 'all' || q.type === filter || (filter === 'preferred' && q.type === 'preferred'))

  return (
    <div className="p-4 space-y-3">
      <div className="flex gap-2 flex-wrap">
        {(['all', 'preferred', 'avoid'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1 rounded border transition-colors ${filter === f ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-gray-700 text-gray-400 hover:text-white'}`}>
            {f}
          </button>
        ))}
      </div>
      <div className="space-y-1.5 max-h-80 overflow-auto">
        {visible.map(q => (
          <div key={q.name} className="flex items-start gap-3 bg-gray-900 rounded-lg px-3 py-2.5 border border-gray-800">
            <code className="text-cyan-400 text-xs font-mono shrink-0 mt-0.5 w-44">{q.name}</code>
            <span className={`text-xs px-1.5 py-0.5 rounded border shrink-0 ${badge[q.type]}`}>{q.type}</span>
            {q.async && <span className="text-xs px-1.5 py-0.5 rounded border bg-purple-900/60 text-purple-400 border-purple-800/50 shrink-0">async</span>}
            <p className="text-gray-400 text-xs">{q.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function MatcherExplorer() {
  const [cat, setCat] = useState('equality')
  const groups: Record<string, { matcher: string; example: string; note: string }[]> = {
    equality: [
      { matcher: 'toBe',            example: "expect(2 + 2).toBe(4)",                              note: 'Strict equality (===). Use for primitives.' },
      { matcher: 'toEqual',         example: "expect({a:1}).toEqual({a:1})",                        note: 'Deep equality. Use for objects/arrays.' },
      { matcher: 'toStrictEqual',   example: "expect(obj).toStrictEqual(expected)",                 note: 'Like toEqual but checks undefined properties & class instances.' },
    ],
    truthiness: [
      { matcher: 'toBeTruthy',      example: "expect('hello').toBeTruthy()",                        note: 'Value is truthy.' },
      { matcher: 'toBeFalsy',       example: "expect('').toBeFalsy()",                              note: 'Value is falsy.' },
      { matcher: 'toBeNull',        example: "expect(null).toBeNull()",                             note: 'Strictly null.' },
      { matcher: 'toBeUndefined',   example: "expect(x).toBeUndefined()",                          note: 'Strictly undefined.' },
      { matcher: 'toBeDefined',     example: "expect(x).toBeDefined()",                            note: 'Not undefined.' },
    ],
    numbers: [
      { matcher: 'toBeGreaterThan', example: "expect(5).toBeGreaterThan(3)",                       note: '' },
      { matcher: 'toBeCloseTo',     example: "expect(0.1 + 0.2).toBeCloseTo(0.3, 5)",              note: 'Floating point comparison with decimal precision.' },
    ],
    strings: [
      { matcher: 'toMatch',         example: "expect('hello world').toMatch(/world/)",              note: 'Regex or substring match.' },
      { matcher: 'toContain',       example: "expect(['a','b']).toContain('a')",                    note: 'Array/string contains item.' },
    ],
    dom: [
      { matcher: 'toBeInTheDocument', example: "expect(el).toBeInTheDocument()",                   note: '@testing-library/jest-dom. Element exists in document.' },
      { matcher: 'toBeVisible',     example: "expect(el).toBeVisible()",                           note: 'Not hidden (display, visibility, opacity).' },
      { matcher: 'toBeDisabled',    example: "expect(btn).toBeDisabled()",                         note: 'Form element is disabled.' },
      { matcher: 'toHaveTextContent', example: "expect(el).toHaveTextContent('Submit')",           note: 'Element text includes/matches value.' },
      { matcher: 'toHaveValue',     example: "expect(input).toHaveValue('alice')",                 note: 'Input/select current value.' },
      { matcher: 'toHaveClass',     example: "expect(el).toHaveClass('btn-primary')",              note: 'Element has CSS class.' },
      { matcher: 'toHaveAttribute', example: "expect(link).toHaveAttribute('href', '/home')",      note: 'Element has attribute with optional value.' },
      { matcher: 'toHaveFocus',     example: "expect(input).toHaveFocus()",                        note: 'Element is currently focused.' },
    ],
    mocks: [
      { matcher: 'toHaveBeenCalled',      example: "expect(fn).toHaveBeenCalled()",                note: 'Mock was called at least once.' },
      { matcher: 'toHaveBeenCalledTimes', example: "expect(fn).toHaveBeenCalledTimes(2)",          note: 'Mock called exactly N times.' },
      { matcher: 'toHaveBeenCalledWith',  example: "expect(fn).toHaveBeenCalledWith('arg')",       note: 'Mock called with specific arguments.' },
      { matcher: 'toHaveBeenLastCalledWith', example: "expect(fn).toHaveBeenLastCalledWith(42)",   note: 'Most recent call used these args.' },
    ],
    errors: [
      { matcher: 'toThrow',         example: "expect(() => fn()).toThrow('oops')",                  note: 'Function throws. Must wrap in arrow fn!' },
      { matcher: 'toThrowError',    example: "expect(() => fn()).toThrowError(TypeError)",          note: 'Throws specific error type or message.' },
    ],
  }
  const cats = Object.keys(groups)

  return (
    <div className="p-4 space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {cats.map(c => (
          <button key={c} onClick={() => setCat(c)}
            className={`text-xs px-2.5 py-1 rounded border capitalize transition-colors ${cat === c ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-gray-700 text-gray-400 hover:text-white'}`}>
            {c}
          </button>
        ))}
      </div>
      <div className="space-y-1.5 max-h-80 overflow-auto">
        {(groups[cat] ?? []).map(m => (
          <div key={m.matcher} className="bg-gray-900 rounded-lg px-3 py-2.5 border border-gray-800 space-y-1">
            <code className="text-pink-400 text-xs font-mono">.{m.matcher}()</code>
            <pre className="text-green-300 text-xs font-mono bg-gray-950 rounded px-2 py-1 overflow-x-auto">{m.example}</pre>
            {m.note && <p className="text-gray-500 text-xs">{m.note}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Interview Q&A data ────────────────────────────────────────────────────────
const QA_DATA: { q: string; level: 'beginner' | 'intermediate' | 'advanced' | 'staff'; a: string; code?: string }[] = [
  {
    q: 'What is the difference between unit, integration, and end-to-end tests?',
    level: 'beginner',
    a: 'Unit tests verify a single unit (function/component) in isolation. Integration tests verify multiple units working together (component + API + context). E2E tests drive a real browser against a running app. The Testing Trophy suggests focusing on integration tests — they give the most confidence per maintenance cost.',
  },
  {
    q: 'What does React Testing Library test, and why?',
    level: 'beginner',
    a: 'RTL tests what the user sees: DOM nodes, ARIA roles, text content. It deliberately hides implementation details (state shape, component instance, props). This means tests survive refactors that keep the same visible behavior.',
  },
  {
    q: 'When should you use getBy*, queryBy*, and findBy*?',
    level: 'beginner',
    a: 'getBy* — element must exist right now, throws immediately if absent. queryBy* — element may or may not exist, returns null if absent (use to assert absence). findBy* — element will exist eventually, returns a Promise, throws after timeout.',
    code: `// Assert element IS absent:\nexpect(screen.queryByRole('alert')).not.toBeInTheDocument()\n\n// Wait for async element:\nconst btn = await screen.findByRole('button', { name: /submit/i })`,
  },
  {
    q: 'What is userEvent vs fireEvent? Which should you prefer?',
    level: 'beginner',
    a: 'fireEvent dispatches a single DOM event directly. userEvent simulates full user interactions: a click triggers mouseover, mousedown, focus, mouseup, click, focus events — just like a real browser. Prefer userEvent for more realistic tests. Always call userEvent.setup() to get the properly configured instance.',
    code: `// Prefer:\nconst user = userEvent.setup()\nawait user.type(input, 'hello')    // fires keydown, keypress, input, keyup per char\nawait user.click(button)\n\n// Avoid:\nfireEvent.change(input, { target: { value: 'hello' } })  // fires one input event`,
  },
  {
    q: 'How do you test a component that fetches data on mount?',
    level: 'intermediate',
    a: 'Either mock the fetch/axios with jest.mock() or use MSW to intercept at the network level. MSW is preferred because it tests the real fetch call. Render the component, assert loading state, then await findBy* to confirm data renders. Always mock at the highest abstraction level possible.',
    code: `// With MSW\nit('loads users', async () => {\n  render(<UserList />)\n  expect(screen.getByRole('progressbar')).toBeInTheDocument()\n  const items = await screen.findAllByRole('listitem')\n  expect(items).toHaveLength(3)\n})`,
  },
  {
    q: 'What is act() and when do you need it manually?',
    level: 'intermediate',
    a: 'act() flushes all pending React state updates and effects before you make assertions. RTL\'s render, userEvent, and waitFor already wrap act() — you only need it manually for timer-driven state (jest.advanceTimersByTime), external event emitters (WebSocket, EventEmitter), or manual Promise resolutions.',
    code: `// Manual act() for fake timer\njest.useFakeTimers()\nrender(<AutoDismissAlert />)\nact(() => jest.advanceTimersByTime(3000))\nexpect(screen.queryByRole('status')).not.toBeInTheDocument()`,
  },
  {
    q: 'How do you test a custom hook?',
    level: 'intermediate',
    a: 'Use renderHook() from @testing-library/react. It renders the hook in a minimal wrapper component. Wrap state-changing calls in act(). For hooks that need context, provide a custom wrapper prop.',
    code: `const { result } = renderHook(() => useCounter(0))\nact(() => result.current.increment())\nexpect(result.current.count).toBe(1)`,
  },
  {
    q: 'How do you test components that use React Context?',
    level: 'intermediate',
    a: 'Create a custom render function that wraps the UI in the required Providers. Put it in a test-utils file so every test gets it automatically. Never test context in isolation — test it via the components that consume it.',
    code: `function AllProviders({ children }) {\n  return (\n    <ThemeProvider value="dark">\n      <AuthProvider value={mockUser}>\n        {children}\n      </AuthProvider>\n    </ThemeProvider>\n  )\n}\nexport function render(ui, options) {\n  return rtlRender(ui, { wrapper: AllProviders, ...options })\n}`,
  },
  {
    q: 'What is the difference between jest.fn(), jest.mock(), and jest.spyOn()?',
    level: 'intermediate',
    a: 'jest.fn() creates a standalone mock function. jest.mock(modulePath) replaces an entire module — all exports become jest.fn(). jest.spyOn(obj, method) replaces one method on an object with a mock but keeps the original implementation available (call .mockRestore() in afterEach).',
  },
  {
    q: 'What does jest.resetAllMocks vs jest.clearAllMocks vs jest.restoreAllMocks do?',
    level: 'intermediate',
    a: 'clearAllMocks resets call history (.mock.calls) but keeps implementation. resetAllMocks resets call history AND removes mock implementations (returns undefined). restoreAllMocks restores spyOn mocks to their original implementations. Most projects use resetAllMocks in afterEach.',
  },
  {
    q: 'How do you test asynchronous code with fake timers?',
    level: 'intermediate',
    a: 'Call jest.useFakeTimers() before the test, advance time with jest.advanceTimersByTime(ms) or jest.runAllTimers() — wrapped in act() — then assert. Call jest.useRealTimers() in afterEach to avoid affecting other tests.',
    code: `jest.useFakeTimers()\nrender(<Debounced />)\nconst input = screen.getByRole('textbox')\nawait userEvent.type(input, 'react')\nact(() => jest.advanceTimersByTime(300))  // flush debounce\nawait screen.findByText(/results for: react/i)`,
  },
  {
    q: 'How do you mock a module partially — keep some exports real?',
    level: 'advanced',
    a: 'Use jest.requireActual inside the mock factory to spread real exports, then override specific ones.',
    code: `jest.mock('react-router-dom', () => ({\n  ...jest.requireActual('react-router-dom'), // keep Link, Routes, etc. real\n  useNavigate: jest.fn(),                   // mock only this\n}))`,
  },
  {
    q: 'What is Snapshot Testing? When is it useful and when is it harmful?',
    level: 'advanced',
    a: 'A snapshot serialises component output to a .snap file and fails if it changes. Useful for: catching unexpected changes to complex render output, SVG/CSS-in-JS output. Harmful when: snapshots are too large (>20 lines), reviewers blindly update them. Prefer targeted assertions (toHaveTextContent) over large snapshots. Use inline snapshots (toMatchInlineSnapshot) for small components.',
  },
  {
    q: 'How do you test accessibility?',
    level: 'advanced',
    a: 'RTL queries against ARIA roles by default — using getByRole is already an accessibility test. Add jest-axe for automated rule checking (color contrast, missing labels, landmark structure). Use aria attributes in component under test; test with role, name, and description queries.',
    code: `it('has no accessibility violations', async () => {\n  const { container } = render(<LoginForm />)\n  const results = await axe(container)\n  expect(results).toHaveNoViolations()\n})`,
  },
  {
    q: 'What is MSW and why is it better than mocking fetch directly?',
    level: 'advanced',
    a: 'Mock Service Worker intercepts requests at the Service Worker / Node http level — above fetch, above axios. Tests go through the real fetch/axios stack but never hit the network. Benefits: tests real error handling, works identically in browser and Node, handlers are reusable across tests and Storybook. Downside: slightly more setup (setupServer / setupWorker).',
  },
  {
    q: 'How do you test error boundaries?',
    level: 'advanced',
    a: 'Render a component that throws inside an error boundary, suppress console.error with a spy in beforeEach, then assert the fallback UI appears.',
    code: `beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}))\nafterEach(() => (console.error as jest.Mock).mockRestore())\n\nit('renders fallback on error', () => {\n  render(\n    <ErrorBoundary fallback={<p>Something went wrong</p>}>\n      <BrokenComponent />\n    </ErrorBoundary>\n  )\n  expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()\n})`,
  },
  {
    q: 'How do you test components that use useNavigate / useParams?',
    level: 'advanced',
    a: 'Wrap in MemoryRouter (React Router v6) with an initialEntries array and a Routes tree. Alternatively mock useNavigate with jest.mock(\'react-router-dom\', ...) if you only need to spy on navigation calls.',
    code: `render(\n  <MemoryRouter initialEntries={['/users/42']}>\n    <Routes>\n      <Route path="/users/:id" element={<UserPage />} />\n    </Routes>\n  </MemoryRouter>\n)\nexpect(screen.getByText('User 42')).toBeInTheDocument()`,
  },
  {
    q: 'What is a testing pyramid vs testing trophy?',
    level: 'advanced',
    a: 'Pyramid (old): many unit, fewer integration, few E2E. Trophy (Kent C. Dodds): static analysis at base, then unit (fast isolated logic), large middle of integration (components + network mocks), small E2E at top. The trophy reflects that integration tests give the most confidence-per-cost for React apps.',
  },
  {
    q: 'How do you measure and enforce test coverage?',
    level: 'staff',
    a: 'jest --coverage generates a coverage report (lines, branches, functions, statements). Set thresholds in jest.config: coverageThreshold.global. Track coverage trends in CI with tools like Codecov or SonarQube. 100% coverage does not mean bug-free — focus on critical paths and edge cases, not number chasing.',
    code: `// jest.config.js\ncoverageThreshold: {\n  global: { lines: 80, branches: 70, functions: 80, statements: 80 },\n  './src/payments/': { lines: 95, branches: 90 }\n}`,
  },
  {
    q: 'How would you structure tests for a large React application?',
    level: 'staff',
    a: 'Co-locate tests next to source files (Button.test.tsx). Share a custom render in src/test-utils.tsx. Use factories (fishery, @anatine/zod-mock), fixtures and builders for data. MSW handlers in tests/mocks/. Separate test suites by type: unit/, integration/, e2e/. Run fast unit + integration on every PR, E2E on merge to main. Shard slow suites in CI.',
  },
  {
    q: 'How do you test performance-sensitive components (virtualized lists, memoization)?',
    level: 'staff',
    a: 'For virtualization: render into a container with explicit height, mock IntersectionObserver/ResizeObserver. For memoization: spy on the child component render function and assert it was not called again. Use React Profiler API in integration benchmarks. Consider @testing-library/user-event performance mode for large interaction sequences.',
  },
  {
    q: 'How would you design a testing strategy for a micro-frontend architecture?',
    level: 'staff',
    a: 'Each micro-frontend has its own unit + integration test suite. Add contract tests (Pact) for the host ↔ remote interface. A single E2E suite drives the composed application. Use Module Federation mock boundaries in tests. Centralise MSW handlers in a shared package so teams reuse the same API stubs.',
  },
  {
    q: 'What is the difference between shallow rendering and full rendering? Should you ever use shallow?',
    level: 'staff',
    a: 'Shallow rendering (Enzyme) renders only one level deep, stubbing child components. Full rendering (RTL, mount) renders the full tree. Avoid shallow: it tests implementation (which children are rendered, what props they receive), breaks when you extract components, and is not maintained. RTL full rendering with good queries is always preferable.',
  },
  {
    q: 'How do you test React Server Components?',
    level: 'staff',
    a: 'RSCs are currently tested by rendering them to a string/stream and asserting the HTML output — not via traditional RTL which requires a client environment. Use @testing-library/react with the experimental server renderer, or Playwright which evaluates the full SSR output in a real browser. Next.js provides helpers in next/jest for RSC context.',
  },
  {
    q: 'How do you handle flaky tests in a large test suite?',
    level: 'staff',
    a: 'Find flaky tests with --repeat-each or CI history. Common causes: shared global state (fix with beforeEach cleanup), timing issues (avoid arbitrary waits, use waitFor/findBy), non-deterministic data (use fixed seeds/fixtures). Tag flaky tests and quarantine them in a separate suite while you fix them. Track flakiness rate as a team metric.',
  },
]

function InterviewQA() {
  const [open, setOpen] = useState<number | null>(null)
  const levelColor: Record<string, string> = {
    beginner:     'text-green-400 border-green-800/60 bg-green-950/20',
    intermediate: 'text-yellow-400 border-yellow-800/60 bg-yellow-950/20',
    advanced:     'text-orange-400 border-orange-800/60 bg-orange-950/20',
    staff:        'text-purple-400 border-purple-800/60 bg-purple-950/20',
  }
  return (
    <div className="space-y-2">
      {QA_DATA.map((item, i) => (
        <div key={i} className="border border-gray-700/60 rounded-xl overflow-hidden">
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="w-full flex items-start gap-3 p-4 text-left hover:bg-gray-800/40 transition-colors"
          >
            <span className="mt-0.5 text-gray-500 font-mono text-xs w-6 shrink-0">{String(i + 1).padStart(2, '0')}</span>
            <span className="flex-1 text-sm text-gray-200 font-medium leading-snug">{item.q}</span>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`text-xs px-2 py-0.5 rounded border font-medium ${levelColor[item.level]}`}>
                {item.level}
              </span>
              <span className="text-gray-500 text-sm">{open === i ? '▲' : '▼'}</span>
            </div>
          </button>
          {open === i && (
            <div className="border-t border-gray-700/60 p-4 space-y-3 bg-gray-900/40">
              <p className="text-sm text-gray-300 leading-relaxed">{item.a}</p>
              {item.code && (
                <pre className="bg-gray-950 border border-gray-700/50 rounded-lg p-4 text-xs text-green-300 overflow-x-auto leading-relaxed font-mono whitespace-pre">
                  {item.code}
                </pre>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function TestingPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🧪"
        title="Testing React Apps"
        subtitle="Jest · React Testing Library · Vitest · MSW · Playwright — Beginner to Staff Engineer"
        level="Beginner → Staff"
      />

      <InfoBox title="What this module covers">
        Everything from writing your first <code className="text-blue-300">expect()</code> to
        designing a full test strategy for a production codebase. Topics:{' '}
        Jest fundamentals, React Testing Library, async tests, mocking, custom hooks testing,
        MSW for network mocking, Vitest, accessibility-driven queries, and staff-level patterns
        (test architecture, CI performance, coverage strategy).
      </InfoBox>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 0 — TESTING PYRAMID
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🔺" title="The Testing Pyramid" subtitle="What to test and how many of each" level="Beginner" />

      <DemoWrapper title="Testing pyramid — click a layer">
        <PyramidDemo />
      </DemoWrapper>

      <InfoBox title="Testing Trophy (Kent C. Dodds variation)">
        RTL&apos;s author argues the pyramid should be a <strong className="text-blue-200">trophy</strong>:
        a small base of static analysis (TypeScript/ESLint), a larger middle of integration tests,
        fewer unit tests (logic-only), and very few E2E tests. The key insight is that{' '}
        <strong className="text-blue-200">integration tests give the best confidence/cost ratio</strong>{' '}
        for UI code.
      </InfoBox>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 1 — JEST FUNDAMENTALS
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🃏" title="Jest Fundamentals" subtitle="Test runner · matchers · setup · lifecycle" level="Beginner" />

      <Tabs tabs={[
        {
          label: 'Setup & Config',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`# Create React App (built-in) — just run:
npm test

# Vite / Next.js — install manually:
npm install -D jest @types/jest ts-jest jest-environment-jsdom
npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event`} />
              <CodeBlock code={`// jest.config.ts
import type { Config } from 'jest'

const config: Config = {
  preset:           'ts-jest',
  testEnvironment:  'jsdom',           // browser-like DOM (vs 'node')
  setupFilesAfterEach: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',   // path aliases
    '\\.(css|scss)$': 'identity-obj-proxy', // CSS modules
  },
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
  coverageThreshold: {
    global: { branches: 80, functions: 80, lines: 80, statements: 80 },
  },
}
export default config`} />
              <CodeBlock code={`// jest.setup.ts — runs after test framework is installed
import '@testing-library/jest-dom'     // adds .toBeInTheDocument() etc.

// global fetch polyfill (Node < 18)
import 'whatwg-fetch'

// Optional: silence console.error in tests
beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  jest.restoreAllMocks()
})`} />
            </div>
          ),
        },
        {
          label: 'File structure',
          content: (
            <div className="space-y-4">
              <InfoBox title="Where to put test files">
                Two common conventions — pick one and stick to it:
              </InfoBox>
              <CodeBlock code={`# Convention 1 — co-located (recommended)
src/
  components/
    Button/
      Button.tsx
      Button.test.tsx       ← lives next to source
      Button.stories.tsx

# Convention 2 — separate __tests__ dir
src/
  components/
    Button.tsx
  __tests__/
    components/
      Button.test.tsx`} />
              <CodeBlock code={`// Naming conventions
Button.test.tsx          // unit / integration tests
Button.spec.tsx          // same — 'spec' is a Jasmine convention
Button.test.ts           // non-JSX (hooks, utilities)
setupTests.ts            // global setup
msw/handlers.ts          // MSW request handlers`} />
            </div>
          ),
        },
        {
          label: 'Test structure',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// describe + it/test — the building blocks
describe('UserCard', () => {
  // runs before each test in this describe block
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders the user name', () => {
    // Arrange → Act → Assert  (AAA pattern)
    const user = { name: 'Alice', role: 'admin' }
    render(<UserCard user={user} />)
    expect(screen.getByText('Alice')).toBeInTheDocument()
  })

  it('shows admin badge for admin users', () => {
    render(<UserCard user={{ name: 'Alice', role: 'admin' }} />)
    expect(screen.getByText('Admin')).toBeInTheDocument()
  })

  it.skip('TODO: test delete button', () => {})  // skip this test

  it.only('only this test runs in this file', () => {})  // focus
})

// test.each — parameterised tests
test.each([
  ['alice@x.com', true ],
  ['notanemail',  false],
  ['',            false],
])('isEmail(%s) → %s', (input, expected) => {
  expect(isEmail(input)).toBe(expected)
})`} />
            </div>
          ),
        },
        {
          label: 'Lifecycle hooks',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`describe('with DB', () => {
  let db: Database

  // ORDER: beforeAll → [beforeEach → test → afterEach]* → afterAll
  beforeAll(async () => {
    db = await Database.connect()      // once for the whole suite
  })
  afterAll(async () => {
    await db.disconnect()              // cleanup after all tests
  })

  beforeEach(async () => {
    await db.seed()                    // fresh data before each test
    jest.useFakeTimers()               // control time
  })
  afterEach(async () => {
    await db.clear()
    jest.useRealTimers()
    jest.clearAllMocks()               // reset call counts / implementations
  })

  it('saves a user', async () => {
    await db.users.create({ name: 'Bob' })
    const users = await db.users.list()
    expect(users).toHaveLength(1)
  })
})`} />
            </div>
          ),
        },
      ]} />

      {/* Jest Matchers */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Matchers reference</h2>
        <p className="text-gray-400 text-sm">
          Every matcher has a <code className="text-pink-400">.not</code> inverse:{' '}
          <code className="text-pink-400">expect(x).not.toBeNull()</code>
        </p>
        <DemoWrapper title="Interactive matcher explorer">
          <MatcherExplorer />
        </DemoWrapper>
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 2 — MOCKING
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🎭" title="Mocking" subtitle="jest.fn · jest.mock · jest.spyOn · manual mocks" level="Intermediate" />

      <Tabs tabs={[
        {
          label: 'jest.fn()',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// jest.fn() creates a mock function that records calls
const onClick = jest.fn()

render(<Button onClick={onClick}>Click me</Button>)
await userEvent.click(screen.getByRole('button'))

expect(onClick).toHaveBeenCalledTimes(1)
expect(onClick).toHaveBeenCalledWith(/* args */)

// Control the return value
const fetchUser = jest.fn().mockResolvedValue({ id: 1, name: 'Alice' })
const fetchUser = jest.fn()
  .mockResolvedValueOnce({ id: 1 })   // first call
  .mockRejectedValueOnce(new Error()) // second call throws

// Inspect call history
fetchUser.mock.calls         // [[arg1, arg2], [arg1], …]
fetchUser.mock.results       // [{ type: 'return', value: … }, …]
fetchUser.mock.instances     // 'this' context of each call`} />
            </div>
          ),
        },
        {
          label: 'jest.mock()',
          content: (
            <div className="space-y-4">
              <InfoBox>
                <code className="text-blue-300">jest.mock()</code> is hoisted to the top of
                the file by Babel — it runs before imports, which is why module mocking works
                even though the import appears before the jest.mock call.
              </InfoBox>
              <CodeBlock code={`// Mock an entire module
jest.mock('../api/user')

// Now every export is jest.fn() automatically
import { getUser, deleteUser } from '../api/user'
;(getUser as jest.Mock).mockResolvedValue({ id: 1, name: 'Alice' })

// Partial mock — only replace some exports
jest.mock('../utils/format', () => ({
  ...jest.requireActual('../utils/format'),  // keep real implementations
  formatDate: jest.fn().mockReturnValue('Jan 1, 2025'),  // override one
}))

// Mock a default export
jest.mock('../components/Chart', () => ({
  __esModule: true,
  default: () => <div data-testid="mock-chart" />,
}))

// Reset between tests
afterEach(() => {
  jest.resetAllMocks()    // clear calls + return values
  // jest.clearAllMocks() // clear calls only
  // jest.restoreAllMocks() // restore spies to original implementations
})`} />
            </div>
          ),
        },
        {
          label: 'jest.spyOn()',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// spyOn wraps real method — can observe or override it
const spy = jest.spyOn(console, 'error').mockImplementation(() => {})
// … test code that might call console.error …
expect(spy).toHaveBeenCalled()
spy.mockRestore()       // puts original back

// Spy on module method
import * as api from '../api'
const spy = jest.spyOn(api, 'fetchUser').mockResolvedValue({ id: 1 })

// Spy on class method
const spy = jest.spyOn(MyService.prototype, 'getData')
  .mockResolvedValue([1, 2, 3])

// Spy on localStorage
const setItemSpy = jest.spyOn(Storage.prototype, 'setItem')
// … do something that writes to localStorage …
expect(setItemSpy).toHaveBeenCalledWith('token', 'abc123')`} />
            </div>
          ),
        },
        {
          label: 'Module factory',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// __mocks__ directory — automatic manual mocks
// src/__mocks__/axios.ts  (mirrors src/axios.ts)
const axios = {
  get:    jest.fn(),
  post:   jest.fn(),
  delete: jest.fn(),
}
export default axios

// jest.config.ts — enable auto-mocking from __mocks__
{
  automock: false,  // default — must call jest.mock() explicitly
}

// In tests — just call jest.mock('axios') and the __mocks__ version loads
jest.mock('axios')
import axios from 'axios'
;(axios.get as jest.Mock).mockResolvedValue({ data: [] })`} />
              <WarningBox title="jest.mock() gotcha — re-exports">
                When mocking a module that uses ES module default exports, you must include{' '}
                <code className="text-yellow-300">__esModule: true</code> in the factory
                or TypeScript imports will receive <code className="text-yellow-300">undefined</code>.
              </WarningBox>
            </div>
          ),
        },
        {
          label: 'Timers & dates',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Fake timers — control setTimeout/setInterval/Date
jest.useFakeTimers()
jest.setSystemTime(new Date('2025-01-15'))

const callback = jest.fn()
setTimeout(callback, 3000)
expect(callback).not.toHaveBeenCalled()

jest.advanceTimersByTime(3000)   // fast-forward 3 s
expect(callback).toHaveBeenCalledTimes(1)

jest.runAllTimers()              // run all pending timers immediately
jest.runOnlyPendingTimers()      // run only currently-queued timers

// Don't forget to restore
afterEach(() => jest.useRealTimers())

// Mock Date without fake timers
const mockDate = new Date('2025-06-01')
jest.spyOn(global, 'Date').mockImplementation(() => mockDate as unknown as string)`} />
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 3 — REACT TESTING LIBRARY
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader
        emoji="🏛️"
        title="React Testing Library"
        subtitle="render · screen · queries · userEvent · async · accessibility"
        level="Intermediate"
      />

      <InfoBox title="Core philosophy">
        <strong className="text-blue-200">Test behaviour, not implementation.</strong>{' '}
        RTL deliberately does not expose component internals (state, instance methods). You
        interact through the DOM the way a user would — find by visible text, ARIA role, or
        label — and assert on visible output. Tests that survive a refactor are valuable;
        tests tied to implementation details are a liability.
      </InfoBox>

      <Tabs tabs={[
        {
          label: 'render + screen',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

// render() mounts the component in jsdom
// screen is a global query object bound to document.body
it('shows greeting', () => {
  render(<Greeting name="Alice" />)

  // getBy* — throws if not found (use for elements that should exist)
  const heading = screen.getByRole('heading', { name: /hello alice/i })
  expect(heading).toBeInTheDocument()

  // getByText — shortcut when role is irrelevant
  expect(screen.getByText(/welcome/i)).toBeVisible()
})

// within() — scope queries to a sub-tree
import { within } from '@testing-library/react'

it('shows items in a list', () => {
  render(<TodoList items={['Buy milk', 'Read book']} />)
  const list = screen.getByRole('list')
  const items = within(list).getAllByRole('listitem')
  expect(items).toHaveLength(2)
})`} />
            </div>
          ),
        },
        {
          label: 'Query priority',
          content: (
            <div className="space-y-4">
              <p className="text-gray-400 text-sm">
                Use this priority order — queries higher on the list produce more resilient, accessible tests:
              </p>
              <DemoWrapper title="RTL query reference — filter by type">
                <QueryCheatsheet />
              </DemoWrapper>
            </div>
          ),
        },
        {
          label: 'userEvent',
          content: (
            <div className="space-y-4">
              <InfoBox title="userEvent v14 — always setup() first">
                <code className="text-blue-300">userEvent.setup()</code> returns a user instance
                that simulates real browser behaviour (pointer down → up → click, tab order,
                clipboard, etc.). The old <code className="text-blue-300">fireEvent</code> fires
                raw DOM events and does not replicate real browser flows — prefer userEvent.
              </InfoBox>
              <CodeBlock code={`import userEvent from '@testing-library/user-event'

describe('LoginForm', () => {
  function setup() {
    const user = userEvent.setup()   // create once per test
    render(<LoginForm onSubmit={jest.fn()} />)
    return { user }
  }

  it('submits with entered credentials', async () => {
    const { user } = setup()

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com')
    await user.type(screen.getByLabelText(/password/i), 'secret123')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(screen.getByText(/welcome back/i)).toBeInTheDocument()
  })

  it('shows error on empty submit', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: /sign in/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/required/i)
  })
})

// Other useful userEvent methods:
await user.clear(input)                  // clear field
await user.selectOptions(select, ['b'])  // <select> option
await user.keyboard('{Enter}')           // keyboard shortcut
await user.tab()                         // test focus order
await user.hover(element)               // trigger hover
await user.upload(input, file)           // file input`} />
            </div>
          ),
        },
        {
          label: 'Async testing',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// waitFor — wait for assertion to pass (retries every 50ms up to 1000ms)
import { render, screen, waitFor } from '@testing-library/react'

it('loads user data', async () => {
  render(<UserProfile userId="1" />)

  // Initially shows loader
  expect(screen.getByRole('progressbar')).toBeInTheDocument()

  // Wait until the heading appears (data loaded)
  await waitFor(() => {
    expect(screen.getByRole('heading', { name: /alice/i })).toBeInTheDocument()
  })

  // Or shorter: findBy* = getBy* + waitFor combined
  const heading = await screen.findByRole('heading', { name: /alice/i })
  expect(heading).toBeInTheDocument()
})

// waitForElementToBeRemoved — assert element disappears
it('dismisses the toast', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: /save/i }))
  const toast = screen.getByRole('status')
  await waitForElementToBeRemoved(toast, { timeout: 3000 })
})`} />
              <WarningBox title="waitFor gotcha">
                Never put multiple assertions inside a single <code className="text-yellow-300">waitFor</code> —
                if the first assertion passes but the second fails, you&apos;ll never know which one
                failed. Use separate <code className="text-yellow-300">await</code> statements.
              </WarningBox>
            </div>
          ),
        },
        {
          label: 'Custom render',
          content: (
            <div className="space-y-4">
              <InfoBox title="Wrap providers once — use everywhere">
                Create a <code className="text-blue-300">test-utils.tsx</code> that re-exports
                everything from RTL with a custom render that wraps your providers. Never
                manually add providers in individual tests.
              </InfoBox>
              <CodeBlock code={`// src/test-utils.tsx
import { render, RenderOptions } from '@testing-library/react'
import { ReactElement } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider as ReduxProvider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { store } from './store'

function AllProviders({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },  // no retries in tests
  })
  return (
    <ReduxProvider store={store}>
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          {children}
        </MemoryRouter>
      </QueryClientProvider>
    </ReduxProvider>
  )
}

// Override render with wrapped version
const customRender = (ui: ReactElement, options?: RenderOptions) =>
  render(ui, { wrapper: AllProviders, ...options })

// Re-export everything from RTL
export * from '@testing-library/react'
export { customRender as render }  // override the render export

// Usage in tests — just import from test-utils instead of @testing-library/react
import { render, screen } from '@/test-utils'`} />
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 4 — TESTING HOOKS
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🪝" title="Testing Custom Hooks" subtitle="renderHook · act · async hooks" level="Intermediate" />

      <Tabs tabs={[
        {
          label: 'renderHook',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`import { renderHook, act } from '@testing-library/react'
import { useCounter } from './useCounter'

describe('useCounter', () => {
  it('initialises with default value', () => {
    const { result } = renderHook(() => useCounter())
    expect(result.current.count).toBe(0)
  })

  it('increments', () => {
    const { result } = renderHook(() => useCounter(10))

    // act() wraps any interaction that triggers state updates
    act(() => { result.current.increment() })

    expect(result.current.count).toBe(11)
  })

  it('exposes a reset function', () => {
    const { result } = renderHook(() => useCounter(5))
    act(() => {
      result.current.increment()
      result.current.reset()
    })
    expect(result.current.count).toBe(5)
  })
})`} />
            </div>
          ),
        },
        {
          label: 'Async hooks',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Hook that fetches data
import { renderHook, waitFor } from '@testing-library/react'
import { useUser } from './useUser'

jest.mock('./api', () => ({
  fetchUser: jest.fn().mockResolvedValue({ id: 1, name: 'Alice' }),
}))

it('returns user data after fetch', async () => {
  const { result } = renderHook(() => useUser(1))

  // Initially loading
  expect(result.current.isLoading).toBe(true)
  expect(result.current.user).toBeNull()

  // Wait for the promise to resolve
  await waitFor(() => expect(result.current.isLoading).toBe(false))

  expect(result.current.user).toEqual({ id: 1, name: 'Alice' })
  expect(result.current.error).toBeNull()
})`} />
            </div>
          ),
        },
        {
          label: 'Hook with context',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Hook that consumes context — provide wrapper
import { renderHook } from '@testing-library/react'
import { ThemeProvider } from './ThemeContext'
import { useTheme } from './useTheme'

function wrapper({ children }: { children: React.ReactNode }) {
  return <ThemeProvider initialTheme="dark">{children}</ThemeProvider>
}

it('reads theme from context', () => {
  const { result } = renderHook(() => useTheme(), { wrapper })
  expect(result.current.theme).toBe('dark')
})

it('can toggle theme', () => {
  const { result } = renderHook(() => useTheme(), { wrapper })
  act(() => result.current.toggle())
  expect(result.current.theme).toBe('light')
})`} />
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 5 — MSW (MOCK SERVICE WORKER)
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🌐" title="MSW — Mock Service Worker" subtitle="Intercept real network requests in tests and the browser" level="Advanced" />

      <InfoBox title="Why MSW beats jest.mock() for APIs">
        MSW intercepts requests at the network level (Service Worker in browser, Node HTTP
        in tests) — your code uses real <code className="text-blue-300">fetch</code>/
        <code className="text-blue-300">axios</code> without modification. You can share
        the same handlers between unit tests, the dev server, and Storybook.
      </InfoBox>

      <Tabs tabs={[
        {
          label: 'Setup',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`npm install -D msw`} />
              <CodeBlock code={`// src/mocks/handlers.ts — define route handlers
import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('/api/users', () => {
    return HttpResponse.json([
      { id: 1, name: 'Alice', role: 'admin' },
      { id: 2, name: 'Bob',   role: 'user'  },
    ])
  }),

  http.post('/api/users', async ({ request }) => {
    const body = await request.json() as { name: string }
    return HttpResponse.json({ id: 3, ...body }, { status: 201 })
  }),

  http.get('/api/users/:id', ({ params }) => {
    const { id } = params
    if (id === '999') return new HttpResponse(null, { status: 404 })
    return HttpResponse.json({ id: Number(id), name: 'Alice' })
  }),
]`} />
              <CodeBlock code={`// src/mocks/server.ts — Node server for Jest/Vitest
import { setupServer } from 'msw/node'
import { handlers } from './handlers'

export const server = setupServer(...handlers)

// jest.setup.ts — wire up the server
import { server } from './src/mocks/server'
beforeAll(()  => server.listen({ onUnhandledRequest: 'error' }))
afterEach(()  => server.resetHandlers())  // don't leak overrides
afterAll(()   => server.close())`} />
            </div>
          ),
        },
        {
          label: 'In tests',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`import { server } from '@/mocks/server'
import { http, HttpResponse } from 'msw'

describe('UserList', () => {
  it('renders users from API', async () => {
    render(<UserList />)

    // Default handlers from handlers.ts fire automatically
    await screen.findByText('Alice')
    expect(screen.getByText('Bob')).toBeInTheDocument()
  })

  it('shows error when API fails', async () => {
    // Override handler for this test only
    server.use(
      http.get('/api/users', () => {
        return new HttpResponse(null, { status: 500 })
      })
    )

    render(<UserList />)
    await screen.findByRole('alert')
    expect(screen.getByRole('alert')).toHaveTextContent(/failed to load/i)
  })

  it('shows empty state', async () => {
    server.use(
      http.get('/api/users', () => HttpResponse.json([]))
    )
    render(<UserList />)
    await screen.findByText(/no users found/i)
  })
})`} />
            </div>
          ),
        },
        {
          label: 'Browser dev mocks',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`# Generate browser service worker — run once
npx msw init public/ --save`} />
              <CodeBlock code={`// src/mocks/browser.ts
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

// src/main.tsx — activate in development only
async function enableMocking() {
  if (process.env.NODE_ENV !== 'development') return
  const { worker } = await import('./mocks/browser')
  return worker.start({ onUnhandledRequest: 'bypass' })
}

enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(<App />)
})`} />
              <InfoBox>
                Sharing handlers between tests, Storybook, and the dev server means your mock
                data stays in one place. Update a handler once — all three environments reflect it.
              </InfoBox>
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 6 — VITEST
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="⚡" title="Vitest" subtitle="Jest-compatible · native ESM · Vite-powered · ~10× faster" level="Intermediate" />

      <Tabs tabs={[
        {
          label: 'vs Jest',
          content: (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
                    <th className="text-left py-2 pr-4">Feature</th>
                    <th className="text-left py-2 pr-4">Jest</th>
                    <th className="text-left py-2">Vitest</th>
                  </tr>
                </thead>
                <tbody className="text-gray-300 text-xs">
                  {[
                    ['Ecosystem',          'Huge — de facto standard',          'Growing fast, Jest-compatible API'],
                    ['Speed',              'Fast (worker threads)',              '⚡ ~10× faster (Vite HMR, native ESM)'],
                    ['ESM support',        'Needs Babel transform',             'Native out of the box'],
                    ['Config',             'jest.config.ts',                    'vite.config.ts (test: {} section)'],
                    ['Watch mode',         'jest --watch',                      'vitest (interactive, instant)'],
                    ['Coverage',           'istanbul / v8',                     'v8 or istanbul (same flags)'],
                    ['CRA / Next.js',      'Built-in or easy setup',            'Works with Next.js via next/jest but Vitest preferred in Vite apps'],
                    ['Globals',            'Opt-in via jest config',            'Opt-in: globals: true in config'],
                  ].map(([f, j, v], i) => (
                    <tr key={i} className="border-b border-gray-800">
                      <td className="py-2 pr-4 text-gray-300">{f}</td>
                      <td className="py-2 pr-4 text-yellow-300">{j}</td>
                      <td className="py-2 text-green-300">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ),
        },
        {
          label: 'Setup',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom`} />
              <CodeBlock code={`// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals:     true,                 // describe/it/expect without imports
    environment: 'jsdom',
    setupFiles:  ['./src/test-setup.ts'],
    coverage: {
      provider:  'v8',
      reporter:  ['text', 'html', 'lcov'],
    },
  },
})`} />
              <CodeBlock code={`// package.json scripts
{
  "scripts": {
    "test":         "vitest run",           // CI mode (no watch)
    "test:watch":   "vitest",               // interactive watch
    "test:ui":      "vitest --ui",          // browser UI at localhost:51204
    "test:coverage":"vitest run --coverage"
  }
}`} />
              <InfoBox title="Migration from Jest is ~zero effort">
                Vitest deliberately mirrors Jest&apos;s API. Almost all Jest tests run without changes.
                Just update imports from <code className="text-blue-300">@jest/globals</code> or
                remove them if using globals, and swap the config file.
              </InfoBox>
            </div>
          ),
        },
        {
          label: 'Vitest-specific APIs',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`import { vi } from 'vitest'  // replaces jest.*

// vi.fn, vi.mock, vi.spyOn — identical to jest.*
const fn = vi.fn().mockReturnValue(42)
vi.mock('./api')
vi.spyOn(console, 'warn').mockImplementation(() => {})

// Snapshot testing
expect(component).toMatchSnapshot()
expect(component).toMatchInlineSnapshot(\`
  <div class="card">
    <h1>Hello</h1>
  </div>
\`)

// Type testing (Vitest-exclusive)
import { expectTypeOf } from 'vitest'
expectTypeOf(formatDate).toBeFunction()
expectTypeOf(formatDate).parameter(0).toBeString()
expectTypeOf(formatDate).returns.toBeString()

// Benchmarking
import { bench, describe } from 'vitest'
describe('sort algorithms', () => {
  bench('native sort', () => { [3,1,2].sort() })
  bench('quicksort',   () => { quicksort([3,1,2]) })
})`} />
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 7 — SNAPSHOT & ACCESSIBILITY TESTING
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="📸" title="Snapshot & Accessibility Testing" subtitle="Snapshot tradeoffs · jest-axe · a11y assertions" level="Intermediate" />

      <Tabs tabs={[
        {
          label: 'Snapshots',
          content: (
            <div className="space-y-4">
              <InfoBox title="When snapshots help vs hurt">
                Snapshots are great for detecting <em>unexpected</em> changes to stable output
                (e.g. a design system component). They are terrible as a substitute for
                meaningful assertions — a snapshot that always gets updated isn&apos;t testing anything.
              </InfoBox>
              <CodeBlock code={`// Component snapshot
it('renders correctly', () => {
  const { container } = render(<Badge variant="success" label="Active" />)
  expect(container.firstChild).toMatchSnapshot()
})

// Inline snapshots — stored in the test file itself (diffs are reviewable)
it('renders badge markup', () => {
  const { container } = render(<Badge variant="success" label="Active" />)
  expect(container.firstChild).toMatchInlineSnapshot(\`
    <span
      class="badge badge-success"
    >
      Active
    </span>
  \`)
})

// Update snapshots after intentional design change
jest --updateSnapshot    # or: jest -u
vitest --update-snapshots`} />
              <WarningBox title="Avoid large HTML snapshots">
                A 200-line snapshot diff is unreviable. Prefer inline snapshots or specific
                assertions. If you must snapshot, wrap the component in a stable container
                so incidental wrapper changes don&apos;t fail the test.
              </WarningBox>
            </div>
          ),
        },
        {
          label: 'jest-axe',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`npm install -D jest-axe @types/jest-axe`} />
              <CodeBlock code={`import { axe, toHaveNoViolations } from 'jest-axe'
expect.extend(toHaveNoViolations)     // adds .toHaveNoViolations() matcher

it('has no accessibility violations', async () => {
  const { container } = render(<LoginForm />)
  const results = await axe(container)
  expect(results).toHaveNoViolations()
})

// With custom axe rules
it('has no critical violations', async () => {
  const { container } = render(<Modal open title="Confirm" />)
  const results = await axe(container, {
    rules: {
      'color-contrast': { enabled: false }, // disable flaky rule in dark theme
    },
  })
  expect(results).toHaveNoViolations()
})`} />
              <InfoBox>
                <code className="text-blue-300">jest-axe</code> catches ~30% of accessibility
                issues automatically (WCAG AA). It does <em>not</em> replace manual audits or
                screen-reader testing, but it&apos;s an excellent baseline gate in CI.
              </InfoBox>
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 8 — ADVANCED PATTERNS
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🚀" title="Advanced Patterns" subtitle="Integration testing · TDD · test doubles · error boundaries" level="Advanced" />

      <Tabs tabs={[
        {
          label: 'Integration test',
          content: (
            <div className="space-y-4">
              <InfoBox title="Test at the feature level">
                Rather than testing each component in isolation, test a complete user flow
                through multiple components. This catches integration bugs and is more resilient
                to refactors.
              </InfoBox>
              <CodeBlock code={`// A full checkout flow test
it('user can add to cart and checkout', async () => {
  const user = userEvent.setup()
  server.use(
    http.post('/api/orders', () => HttpResponse.json({ id: 'ord-123' }, { status: 201 }))
  )

  render(<App />, { wrapper: AllProviders })

  // Navigate to product
  await user.click(screen.getByRole('link', { name: /shop/i }))
  await screen.findByRole('heading', { name: /products/i })

  // Add item to cart
  const addBtn = screen.getAllByRole('button', { name: /add to cart/i })[0]
  await user.click(addBtn)
  expect(screen.getByRole('status')).toHaveTextContent('1 item in cart')

  // Checkout
  await user.click(screen.getByRole('link', { name: /cart/i }))
  await user.click(screen.getByRole('button', { name: /checkout/i }))
  await screen.findByText(/order confirmed/i)
  expect(screen.getByText(/ord-123/i)).toBeInTheDocument()
})`} />
            </div>
          ),
        },
        {
          label: 'TDD cycle',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// RED → GREEN → REFACTOR

// 1. RED — write a failing test first
it('formats currency with locale', () => {
  expect(formatCurrency(1234.5, 'USD', 'en-US')).toBe('$1,234.50')
  expect(formatCurrency(1234.5, 'EUR', 'de-DE')).toBe('1.234,50 €')
})
// ↑ Test fails because formatCurrency doesn't exist yet

// 2. GREEN — write minimal code to pass the test
export function formatCurrency(amount: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount)
}
// ↑ All tests pass

// 3. REFACTOR — clean up without breaking tests
export function formatCurrency(
  amount: number,
  currency: string,
  locale = navigator.language
): string {
  return new Intl.NumberFormat(locale, {
    style:            'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}`} />
            </div>
          ),
        },
        {
          label: 'Error boundaries',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Suppress expected console.error output in error boundary tests
it('renders fallback when child throws', () => {
  // ErrorBoundaries log to console.error — suppress in test output
  const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

  function BombComponent() {
    throw new Error('Boom!')
  }

  render(
    <ErrorBoundary fallback={<div>Something went wrong</div>}>
      <BombComponent />
    </ErrorBoundary>
  )

  expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
  consoleSpy.mockRestore()
})

// Test recovery
it('recovers after reset', async () => {
  const user = userEvent.setup()
  jest.spyOn(console, 'error').mockImplementation(() => {})

  let shouldThrow = true
  function MaybeThrow() {
    if (shouldThrow) throw new Error('oops')
    return <div>All good</div>
  }

  const { rerender } = render(
    <ErrorBoundary fallback={<button onClick={() => { shouldThrow = false }}>Retry</button>}>
      <MaybeThrow />
    </ErrorBoundary>
  )
  await user.click(screen.getByRole('button', { name: /retry/i }))
  rerender(...)  // trigger new render
  expect(screen.getByText(/all good/i)).toBeInTheDocument()
})`} />
            </div>
          ),
        },
        {
          label: 'Context & Redux',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Test component that reads Redux state
import { renderWithStore } from '@/test-utils'

it('shows notification badge count', () => {
  const preloadedState = {
    notifications: { items: [{ id: 1 }, { id: 2 }] }
  }
  render(<NavBar />, { preloadedState })
  expect(screen.getByRole('status')).toHaveTextContent('2')
})

// Custom store in test-utils.tsx
import { configureStore } from '@reduxjs/toolkit'
import { rootReducer } from './store'

function renderWithStore(
  ui: ReactElement,
  { preloadedState = {}, ...options } = {}
) {
  const store = configureStore({ reducer: rootReducer, preloadedState })
  return {
    store,
    ...render(ui, { wrapper: ({ children }) => (
      <Provider store={store}>{children}</Provider>
    ), ...options }),
  }
}`} />
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 9 — STAFF-LEVEL: STRATEGY & CI
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader
        emoji="🏗️"
        title="Staff-Level: Test Strategy & CI"
        subtitle="Coverage · architecture · CI performance · test debt"
        level="Expert / Staff"
      />

      <Tabs tabs={[
        {
          label: 'Coverage strategy',
          content: (
            <div className="space-y-4">
              <InfoBox title="Coverage is a floor, not a target">
                Aiming for 100% line coverage creates tests that pass trivially (no meaningful
                assertions) just to hit the number. Set coverage thresholds as a{' '}
                <strong className="text-blue-200">minimum safety net</strong> for critical
                paths, not a vanity metric.
              </InfoBox>
              <CodeBlock code={`// jest.config.ts — differentiated thresholds
coverageThreshold: {
  // Global floor — enforced across all files
  global: {
    statements: 70, branches: 65, functions: 70, lines: 70,
  },
  // Per-file floor for critical modules
  './src/lib/pricing.ts': {
    statements: 95, branches: 90, functions: 95, lines: 95,
  },
  './src/lib/auth.ts': {
    statements: 95, branches: 90, functions: 95, lines: 95,
  },
},

// Exclude from coverage
coveragePathIgnorePatterns: [
  '/node_modules/',
  '/src/test-utils.tsx',    // test infrastructure
  '/src/mocks/',            // MSW handlers
  '\\.d\\.ts$',            // type declarations
  '/stories/',              // Storybook
],

// Collect only from source (not test files)
collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.test.{ts,tsx}']`} />
            </div>
          ),
        },
        {
          label: 'CI performance',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`# GitHub Actions — parallel sharding
jobs:
  test:
    strategy:
      matrix:
        shard: [1, 2, 3, 4]   # 4 parallel workers
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: 'npm' }

      - name: Run tests (shard \${{ matrix.shard }}/4)
        run: |
          npx jest --ci --shard=\${{ matrix.shard }}/4 \\
            --coverage --coverageReporters=json \\
            --maxWorkers=2

      - uses: actions/upload-artifact@v4
        with:
          name: coverage-\${{ matrix.shard }}
          path: coverage/coverage-final.json

  coverage-merge:
    needs: test
    steps:
      - uses: actions/download-artifact@v4
        with: { pattern: coverage-* }
      - run: npx nyc merge . merged-coverage.json
      - run: npx nyc report --reporter=lcov`} />
              <CodeBlock code={`// Speed tips
// 1. Use --testPathPattern in watch mode to run only changed
// 2. Enable swc transform instead of babel
npm install -D @swc/jest @swc/core

// jest.config.ts
transform: {
  '^.+\\\\.[jt]sx?$': ['@swc/jest'],
}

// 3. Increase maxWorkers on CI (default is half CPU count)
// CI machines often have 2–4 cores
jest --maxWorkers=4

// 4. Skip coverage on watch, only on CI
jest --ci --coverage   // CI only

// 5. Use testResultsProcessor to cache per-file (Jest ≥ 28)
cacheDirectory: '/tmp/jest-cache'`} />
            </div>
          ),
        },
        {
          label: 'Test architecture',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Layered testing approach for large codebases

// Layer 1 — Pure logic (no React, no DOM)
// utils/, hooks/, lib/, store/selectors
// → 100% unit tests, fast, no setup needed

// Layer 2 — Shared components (design system)
// Button, Input, Modal, Toast
// → RTL integration tests + visual regression (Chromatic)
// → jest-axe on every component

// Layer 3 — Feature components (pages, forms, flows)
// → Integration tests with MSW, custom render with providers
// → Test at the user-story level: "user can submit the form"
// → Skip internals entirely — only test observable behaviour

// Layer 4 — Critical user paths (E2E)
// → Playwright: auth, checkout, data entry, navigation
// → Run on every PR against staging environment`} />
              <CodeBlock code={`// File naming convention for test types
UserCard.unit.test.tsx       // pure unit — no render
UserCard.test.tsx            // RTL integration (default)
userFlow.e2e.ts              // Playwright E2E

// Separate vitest config for unit vs integration
// vitest.unit.config.ts — no jsdom, faster
// vitest.integration.config.ts — jsdom, MSW server`} />
            </div>
          ),
        },
        {
          label: 'Test debt & maintenance',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Signs of test debt

// 1. Tests import internal state/methods
await component.instance().fetchData()  // ✘ accessing instance
expect(wrapper.state('loading')).toBe(true)  // ✘ Enzyme anti-pattern

// 2. Tests break on every refactor (implementation-coupled)
expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_USER' })  // ✘ expose Redux internals
// ✅ Instead: expect(screen.getByText('Alice')).toBeInTheDocument()

// 3. Console.error suppressed everywhere
jest.spyOn(console, 'error').mockImplementation(() => {})  // hiding real problems?

// 4. Giant beforeEach setup (isolation failure)
beforeEach(async () => {
  await seedDatabase()               // too much setup = not a unit test
  await mockAllNetworkRequests()
  await renderEntireApp()
})`} />
              <CodeBlock code={`// Maintenance checklist
// □ Run tests in --verbose to see exactly what each test does
// □ Delete or replace .skip tests every sprint
// □ Add tests alongside every bug fix (regression tests)
// □ Review test coverage per PR — add tests for untested branches in PRs
// □ Flag flaky tests immediately with .skip + GitHub issue
// □ Treat test files as production code — apply the same PR review standards
// □ Measure test duration — cut any test > 5 s into smaller units`} />
            </div>
          ),
        },
        {
          label: 'Playwright E2E',
          content: (
            <div className="space-y-4">
              <InfoBox title="When to use Playwright vs RTL">
                Playwright for cross-browser, real network, real auth flows. RTL for component
                behaviour, form validation, conditional rendering. Don&apos;t duplicate RTL tests in
                Playwright — E2E tests should cover paths that can only be verified end-to-end.
              </InfoBox>
              <CodeBlock code={`npm install -D @playwright/test
npx playwright install`} />
              <CodeBlock code={`// playwright.config.ts
import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir:  './e2e',
  timeout:  30_000,
  retries:  process.env.CI ? 2 : 0,
  workers:  process.env.CI ? 4 : 1,
  reporter: [['html'], ['junit', { outputFile: 'e2e-results.xml' }]],
  use: {
    baseURL:     'http://localhost:3000',
    screenshot:  'only-on-failure',
    video:       'retain-on-failure',
    trace:       'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run start',
    port:    3000,
    reuseExistingServer: !process.env.CI,
  },
})`} />
              <CodeBlock code={`// e2e/auth.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('user can log in', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill('alice@example.com')
    await page.getByLabel('Password').fill('password123')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page).toHaveURL('/dashboard')
    await expect(page.getByRole('heading', { name: /welcome, alice/i })).toBeVisible()
  })

  test('shows error for wrong password', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill('alice@example.com')
    await page.getByLabel('Password').fill('wrongpassword')
    await page.getByRole('button', { name: 'Sign in' }).click()
    await expect(page.getByRole('alert')).toHaveText(/invalid credentials/i)
  })
})`} />
            </div>
          ),
        },
      ]} />

      {/* ── Quick reference cards ──────────────────────────────────────────── */}
      <SectionHeader emoji="📋" title="Quick Reference" subtitle="The most important things on one screen" level="All levels" />

      <div className="grid md:grid-cols-2 gap-4">
        <InfoBox title="RTL golden rules">
          <ul className="mt-1 space-y-1 text-sm">
            <li>• Query by <strong className="text-blue-200">role</strong> first, testid last</li>
            <li>• Use <code className="text-blue-300">userEvent</code> not <code className="text-blue-300">fireEvent</code></li>
            <li>• <code className="text-blue-300">findBy*</code> for async content</li>
            <li>• <code className="text-blue-300">queryBy*</code> to assert absence</li>
            <li>• Import everything from your custom <code className="text-blue-300">test-utils</code></li>
            <li>• Test observable behaviour, never internal state</li>
          </ul>
        </InfoBox>
        <InfoBox title="Jest golden rules">
          <ul className="mt-1 space-y-1 text-sm">
            <li>• One logical assertion per test (readability)</li>
            <li>• <code className="text-blue-300">jest.mock()</code> is hoisted — put it at file top</li>
            <li>• <code className="text-blue-300">jest.resetAllMocks()</code> in <code className="text-blue-300">afterEach</code></li>
            <li>• Wrap <code className="text-blue-300">toThrow</code> args in an arrow function</li>
            <li>• Prefer <code className="text-blue-300">toEqual</code> over <code className="text-blue-300">toBe</code> for objects</li>
            <li>• Use <code className="text-blue-300">jest.useFakeTimers()</code> for time-dependent logic</li>
          </ul>
        </InfoBox>
        <InfoBox title="MSW golden rules">
          <ul className="mt-1 space-y-1 text-sm">
            <li>• <code className="text-blue-300">server.resetHandlers()</code> in <code className="text-blue-300">afterEach</code></li>
            <li>• Default handlers for happy path, override per test for errors</li>
            <li>• Set <code className="text-blue-300">onUnhandledRequest: &apos;error&apos;</code> to catch missing mocks</li>
            <li>• Share handlers: tests + Storybook + dev server</li>
          </ul>
        </InfoBox>
        <InfoBox title="Staff-level principles">
          <ul className="mt-1 space-y-1 text-sm">
            <li>• Integration &gt; unit for UI code (confidence/cost ratio)</li>
            <li>• Coverage is a floor, not a metric to maximise</li>
            <li>• Shard tests in CI — keep total CI time under 5 min</li>
            <li>• Test at the user-story level for features</li>
            <li>• Treat flaky tests as P1 bugs</li>
            <li>• A test that survives a refactor is a good test</li>
          </ul>
        </InfoBox>
      </div>

      <ConceptCard
        title="The testing mantra"
        description="The more your tests resemble the way your software is used, the more confidence they can give you. — Kent C. Dodds"
        level="beginner"
      >
        <CodeBlock code={`// ✘ Tests implementation details — breaks on every refactor
const wrapper = mount(<Counter />)
expect(wrapper.state('count')).toBe(0)
wrapper.instance().increment()
expect(wrapper.state('count')).toBe(1)

// ✅ Tests visible behaviour — survives any refactor
render(<Counter />)
expect(screen.getByText('Count: 0')).toBeInTheDocument()
await userEvent.click(screen.getByRole('button', { name: /increment/i }))
expect(screen.getByText('Count: 1')).toBeInTheDocument()`} />
      </ConceptCard>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 10 — act()
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🎬" title="Understanding act()" subtitle="Why it exists, when React forces you to use it manually" level="Intermediate" />

      <InfoBox title="What act() does">
        React batches state updates and effects. <code className="text-blue-300">act()</code> tells
        React: <em>&ldquo;run all pending state updates, effects, and re-renders now before I make
        assertions.&rdquo;</em> RTL&apos;s <code className="text-blue-300">render</code>,{' '}
        <code className="text-blue-300">userEvent</code>, and{' '}
        <code className="text-blue-300">waitFor</code> already wrap themselves in{' '}
        <code className="text-blue-300">act()</code> — you only need it manually when RTL
        cannot do it for you.
      </InfoBox>

      <Tabs tabs={[
        {
          label: 'When RTL handles it',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// These ALL wrap act() for you — no manual act() needed:
render(<MyComponent />)                      // ✅
await userEvent.click(button)               // ✅
await userEvent.type(input, 'hello')        // ✅
await waitFor(() => expect(...))            // ✅
await screen.findByRole('heading')          // ✅

// renderHook act() is also handled for sync hooks:
const { result } = renderHook(() => useState(0))
// But state-changing calls need manual act():
act(() => { result.current[1](42) })        // ✅ manual for renderHook mutations`} />
            </div>
          ),
        },
        {
          label: 'When you need it manually',
          content: (
            <div className="space-y-4">
              <WarningBox title='"not wrapped in act()" warning'>
                You see this when a state update happens <em>after</em> your test has already
                ended — typically from a Promise, setTimeout, or subscription that RTL
                didn&apos;t know about. Fix: await the update, or wrap in act().
              </WarningBox>
              <CodeBlock code={`// Case 1 — timer-driven state update
it('shows message after delay', () => {
  jest.useFakeTimers()
  render(<DelayedMessage />)

  // ✘ state update happens outside RTL's act wrapper
  jest.advanceTimersByTime(2000)  // triggers setState inside component
  // → "Warning: An update to DelayedMessage inside a test was not wrapped in act"

  // ✅ Fix: wrap the timer advance in act()
  act(() => { jest.advanceTimersByTime(2000) })
  expect(screen.getByText(/hello/i)).toBeInTheDocument()
})

// Case 2 — event from outside React (WebSocket, EventEmitter)
it('updates on WebSocket message', () => {
  render(<LiveFeed />)
  const ws = global.mockWebSocket                 // your test double
  act(() => { ws.emit('message', { text: 'hi' }) }) // ✅ wrap external event
  expect(screen.getByText('hi')).toBeInTheDocument()
})

// Case 3 — manual Promise resolution
it('resolves deferred promise', async () => {
  let resolve: (v: string) => void
  const p = new Promise<string>(r => (resolve = r))
  render(<Async promise={p} />)

  await act(async () => { resolve('done') }) // ✅ async act for promises
  expect(screen.getByText('done')).toBeInTheDocument()
})`} />
            </div>
          ),
        },
        {
          label: 'Live editor',
          content: (
            <Suspense fallback={<div className="p-6 text-gray-500 text-sm">Loading editor…</div>}>
              <LiveCodeEditor
                title="act-demo.jsx — counter with fake timer"
                height={420}
                code={`// Simulates a component that increments a counter
// every second using setInterval.
// In a real test you would advance fake timers inside act().

function Counter() {
  const [count, setCount] = useState(0)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setCount(c => c + 1), 1000)
    return () => clearInterval(id)
  }, [running])

  return (
    <div style={{ fontFamily: 'system-ui', padding: 16 }}>
      <p style={{ color: '#9ca3af', fontSize: 12 }}>
        In tests: jest.useFakeTimers() + act(() =&gt; jest.advanceTimersByTime(3000))
        would advance this counter to 3 without waiting 3 real seconds.
      </p>
      <div style={{ fontSize: 32, color: '#67e8f9', margin: '12px 0' }}>{count}</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={() => setRunning(r => !r)}
          style={{
            background: running ? '#dc2626' : '#16a34a',
            color: '#fff', border: 'none',
            padding: '6px 14px', borderRadius: 6, cursor: 'pointer'
          }}>
          {running ? 'Stop' : 'Start'}
        </button>
        <button
          onClick={() => { setCount(0); setRunning(false) }}
          style={{ background: '#374151', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: 6, cursor: 'pointer' }}>
          Reset
        </button>
      </div>
    </div>
  )
}
render(<Counter />)`}
              />
            </Suspense>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 11 — TESTING REACT ROUTER
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🗺️" title="Testing React Router" subtitle="MemoryRouter · route params · navigation · useNavigate" level="Intermediate" />

      <InfoBox title="Key rule">
        Never use <code className="text-blue-300">BrowserRouter</code> in tests — it depends on
        the real browser history API. Use{' '}
        <code className="text-blue-300">MemoryRouter</code> (React Router v5/v6) or{' '}
        <code className="text-blue-300">createMemoryRouter</code> (v6 data router) instead.
        Put the router in your custom render wrapper so every test gets it automatically.
      </InfoBox>

      <Tabs tabs={[
        {
          label: 'MemoryRouter basics',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { render, screen } from '@testing-library/react'

// Wrap component in MemoryRouter to provide routing context
function renderWithRouter(
  ui: ReactElement,
  { initialEntries = ['/'] } = {}
) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      {ui}
    </MemoryRouter>
  )
}

it('renders home page by default', () => {
  renderWithRouter(
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
    </Routes>
  )
  expect(screen.getByRole('heading', { name: /home/i })).toBeInTheDocument()
})

it('renders about page at /about', () => {
  renderWithRouter(
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
    </Routes>,
    { initialEntries: ['/about'] }   // start at /about
  )
  expect(screen.getByRole('heading', { name: /about/i })).toBeInTheDocument()
})`} />
            </div>
          ),
        },
        {
          label: 'Route params',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Testing a component that reads useParams()
function UserPage() {
  const { userId } = useParams<{ userId: string }>()
  return <h1>User {userId}</h1>
}

it('reads userId from route params', () => {
  render(
    <MemoryRouter initialEntries={['/users/42']}>
      <Routes>
        <Route path="/users/:userId" element={<UserPage />} />
      </Routes>
    </MemoryRouter>
  )
  expect(screen.getByRole('heading', { name: /user 42/i })).toBeInTheDocument()
})

// With query string — useSearchParams()
it('reads search params', () => {
  render(
    <MemoryRouter initialEntries={['/search?q=react&page=2']}>
      <Routes>
        <Route path="/search" element={<SearchPage />} />
      </Routes>
    </MemoryRouter>
  )
  expect(screen.getByText(/results for: react/i)).toBeInTheDocument()
  expect(screen.getByText(/page 2/i)).toBeInTheDocument()
})`} />
            </div>
          ),
        },
        {
          label: 'Navigation',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Testing that clicking a link navigates
import userEvent from '@testing-library/user-event'

it('navigates to about page on link click', async () => {
  const user = userEvent.setup()

  render(
    <MemoryRouter initialEntries={['/']}>      
      <Routes>
        <Route path="/" element={
          <div>
            <Link to="/about">About</Link>
          </div>
        } />
        <Route path="/about" element={<h1>About Page</h1>} />
      </Routes>
    </MemoryRouter>
  )

  await user.click(screen.getByRole('link', { name: /about/i }))
  expect(screen.getByRole('heading', { name: /about page/i })).toBeInTheDocument()
})

// Testing useNavigate() — spy on the navigate function
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}))
const mockNavigate = jest.fn()

it('redirects to login when unauthenticated', async () => {
  render(<ProtectedPage />, { wrapper: MemoryRouter })
  await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login', expect.anything()))
})`} />
            </div>
          ),
        },
        {
          label: 'Live editor',
          content: (
            <Suspense fallback={<div className="p-6 text-gray-500 text-sm">Loading editor…</div>}>
              <LiveCodeEditor
                title="router-demo.jsx — tabs that change URL"
                height={440}
                code={`// Simulates a tabbed nav component.
// In a real test with MemoryRouter you would assert
// the correct content appears after clicking a tab.

const PAGES = [
  { path: '/',        label: 'Home',    content: 'Welcome to Home' },
  { path: '/about',   label: 'About',   content: 'About this app' },
  { path: '/contact', label: 'Contact', content: 'Contact us here' },
]

function App() {
  const [current, setCurrent] = useState('/')
  const page = PAGES.find(p => p.path === current) || PAGES[0]

  return (
    <div style={{ fontFamily: 'system-ui', padding: 16 }}>
      <p style={{ color: '#6b7280', fontSize: 11, marginBottom: 10 }}>
        In tests: render inside MemoryRouter so useParams/useNavigate work.
      </p>
      <nav style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {PAGES.map(p => (
          <button key={p.path}
            onClick={() => setCurrent(p.path)}
            style={{
              background: current === p.path ? '#4f46e5' : '#1f2937',
              color: '#fff', border: 'none',
              padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 13
            }}>
            {p.label}
          </button>
        ))}
      </nav>
      <div style={{
        background: '#1f2937', borderRadius: 8,
        padding: 16, color: '#e5e7eb'
      }}>
        <p style={{ fontFamily: 'monospace', fontSize: 11, color: '#6b7280', marginBottom: 8 }}>
          current path: {current}
        </p>
        <h2>{page.content}</h2>
      </div>
    </div>
  )
}
render(<App />)`}
              />
            </Suspense>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 12 — TYPESCRIPT TYPED MOCKS
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🔷" title="TypeScript-Typed Mocks" subtitle="jest.Mocked<T> · jest.mocked() · typing spies · module mocks" level="Intermediate" />

      <Tabs tabs={[
        {
          label: 'jest.mocked()',
          content: (
            <div className="space-y-4">
              <InfoBox title="jest.mocked() — the correct way (Jest 27.4+)">
                Before Jest 27.4, you had to cast manually with{' '}
                <code className="text-blue-300">(fn as jest.Mock)</code>. The newer{' '}
                <code className="text-blue-300">jest.mocked(fn)</code> returns a{' '}
                fully-typed mock with all <code className="text-blue-300">mockReturnValue</code>,
                {' '}<code className="text-blue-300">mockResolvedValue</code> etc. — no cast needed.
              </InfoBox>
              <CodeBlock code={`// api.ts
export async function getUser(id: number): Promise<User> {
  const res = await fetch('/api/users/' + id)
  return res.json()
}

// UserCard.test.ts
import { getUser } from './api'
jest.mock('./api')

// ✘ Old way — loses type safety
;(getUser as jest.Mock).mockResolvedValue({ id: 1, name: 'Alice' })

// ✅ New way — fully typed, IDE autocomplete works
const mockedGetUser = jest.mocked(getUser)
mockedGetUser.mockResolvedValue({ id: 1, name: 'Alice' })  // types enforced!
mockedGetUser.mockRejectedValue(new Error('Not found'))

expect(mockedGetUser).toHaveBeenCalledWith(1)
expect(mockedGetUser).toHaveBeenCalledTimes(1)`} />
            </div>
          ),
        },
        {
          label: 'jest.Mocked<T>',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Typing an entire mocked module
import type { UserService } from './UserService'

// jest.Mocked<T> makes every method on T into jest.Mock
const mockUserService: jest.Mocked<UserService> = {
  getUser:    jest.fn(),
  createUser: jest.fn(),
  deleteUser: jest.fn(),
}

// Use it in tests
mockUserService.getUser.mockResolvedValue({ id: 1, name: 'Alice' })
mockUserService.createUser.mockResolvedValue({ id: 2, name: 'Bob' })

// Typing the full mocked module
jest.mock('./userService')
import * as userService from './userService'
const mocked = jest.mocked(userService)   // all exports typed as jest.Mock

// Or type with jest.MockedObject
const mock = userService as jest.MockedObject<typeof userService>`} />
            </div>
          ),
        },
        {
          label: 'Typed spyOn',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// spyOn returns a typed MockInstance
const spy = jest.spyOn(apiModule, 'fetchUser')
// spy is:  jest.SpyInstance<Promise<User>, [id: number]>
//                           ↑ return     ↑ params

spy.mockResolvedValue({ id: 1, name: 'Alice' }) // type-checked
spy.mockImplementation(async (id) => {          // id is typed as number
  if (id === 999) throw new Error('not found')
  return { id, name: 'Test User' }
})

// Type a spy on a class method
class AuthService {
  async login(email: string, password: string): Promise<Token> { ... }
}
const loginSpy = jest.spyOn(AuthService.prototype, 'login')
// loginSpy: jest.SpyInstance<Promise<Token>, [email: string, password: string]>
loginSpy.mockResolvedValue({ token: 'abc123', expiresIn: 3600 })`} />
            </div>
          ),
        },
        {
          label: 'Module factory typing',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Type-safe module factory mock
jest.mock('./router', () => ({
  useNavigate: jest.fn(),
  useParams:   jest.fn(),
}))
import { useNavigate, useParams } from './router'

const mockNavigate = jest.mocked(useNavigate)
const mockParams   = jest.mocked(useParams)

// Setup per test
beforeEach(() => {
  mockNavigate.mockReturnValue(jest.fn())  // returns the navigate fn
  mockParams.mockReturnValue({ id: '1' }) // returns params object
})

it('navigates on save', async () => {
  const navigate = jest.fn()
  mockNavigate.mockReturnValue(navigate)

  render(<EditForm />)
  await userEvent.click(screen.getByRole('button', { name: /save/i }))
  expect(navigate).toHaveBeenCalledWith('/success')
})`} />
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 13 — TESTING useEffect
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="⚙️" title="Testing useEffect" subtitle="Side effects · subscriptions · cleanup · DOM mutations" level="Intermediate" />

      <Tabs tabs={[
        {
          label: 'Data fetching effect',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Component with a data-fetching effect
function UserProfile({ userId }: { userId: number }) {
  const [user, setUser]     = useState<User | null>(null)
  const [error, setError]   = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false       // cleanup flag for race conditions
    setLoading(true)
    fetchUser(userId)
      .then(u  => { if (!cancelled) { setUser(u); setLoading(false) } })
      .catch(e => { if (!cancelled) { setError(e.message); setLoading(false) } })
    return () => { cancelled = true }   // cleanup on unmount / id change
  }, [userId])

  if (loading) return <div role="progressbar">Loading…</div>
  if (error)   return <div role="alert">{error}</div>
  return <h1>{user?.name}</h1>
}

// Test — MSW intercepts fetch, RTL awaits DOM change
it('fetches and displays user', async () => {
  render(<UserProfile userId={1} />)
  expect(screen.getByRole('progressbar')).toBeInTheDocument()      // loading state
  await screen.findByRole('heading', { name: /alice/i })           // data loaded
})

it('shows error when fetch fails', async () => {
  server.use(http.get('/api/users/1', () => new HttpResponse(null, { status: 500 })))
  render(<UserProfile userId={1} />)
  await screen.findByRole('alert')   // error state
})`} />
            </div>
          ),
        },
        {
          label: 'Cleanup verification',
          content: (
            <div className="space-y-4">
              <InfoBox title="Why test cleanup?">
                Uncleaned subscriptions / intervals cause memory leaks and the dreaded{' '}
                <em>&ldquo;Can&apos;t perform a React state update on an unmounted component&rdquo;</em> warning.
                Testing cleanup ensures your <code className="text-blue-300">return () =&gt; {'{}'}</code>
                actually runs.
              </InfoBox>
              <CodeBlock code={`// Test that event listener is removed on unmount
it('removes event listener on unmount', () => {
  const addSpy    = jest.spyOn(window, 'addEventListener')
  const removeSpy = jest.spyOn(window, 'removeEventListener')

  const { unmount } = render(<KeyboardShortcuts />)

  expect(addSpy).toHaveBeenCalledWith('keydown', expect.any(Function))

  unmount()   // triggers useEffect cleanup

  expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function))
})

// Test that interval is cleared
it('clears interval on unmount', () => {
  jest.useFakeTimers()
  const clearIntervalSpy = jest.spyOn(global, 'clearInterval')

  const { unmount } = render(<AutoRefreshList />)
  unmount()

  expect(clearIntervalSpy).toHaveBeenCalled()
  jest.useRealTimers()
})

// Test that async effect does NOT update state after unmount
it('does not setState after unmount', async () => {
  const { unmount } = render(<UserProfile userId={1} />)
  unmount()   // unmount before fetch resolves
  // No "state update on unmounted component" warning should appear
  // Verify by checking console.error was not called
  expect(console.error).not.toHaveBeenCalled()
})`} />
            </div>
          ),
        },
        {
          label: 'DOM mutation effects',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Effect that sets document.title
it('updates document title', () => {
  render(<PageTitle title="Dashboard" />)
  expect(document.title).toBe('Dashboard | MyApp')
})

it('resets title on unmount', () => {
  document.title = 'Home'
  const { unmount } = render(<PageTitle title="Settings" />)
  expect(document.title).toBe('Settings | MyApp')
  unmount()
  expect(document.title).toBe('Home')   // restored by cleanup
})

// Effect that adds/removes body class
it('adds scroll-lock class when modal opens', () => {
  render(<Modal open={true} />)
  expect(document.body.classList.contains('scroll-lock')).toBe(true)
})

it('removes scroll-lock on close', async () => {
  const user = userEvent.setup()
  render(<Modal open={true} />)
  await user.click(screen.getByRole('button', { name: /close/i }))
  expect(document.body.classList.contains('scroll-lock')).toBe(false)
})`} />
            </div>
          ),
        },
        {
          label: 'Live editor',
          content: (
            <Suspense fallback={<div className="p-6 text-gray-500 text-sm">Loading editor…</div>}>
              <LiveCodeEditor
                title="useEffect-demo.jsx — fetch with cleanup flag"
                height={480}
                code={`// Demonstrates the cancelled flag pattern that prevents
// setState on unmounted components. In tests you would
// unmount() before the promise resolves and verify
// no console.error fires.

const USERS = [
  { id: 1, name: 'Alice', role: 'Admin' },
  { id: 2, name: 'Bob',   role: 'User'  },
  { id: 3, name: 'Carol', role: 'Admin' },
]

function UserCard({ userId }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    // Simulate async fetch with 800ms delay
    const timer = setTimeout(() => {
      if (cancelled) return        // component unmounted — do nothing
      const found = USERS.find(u => u.id === userId)
      if (found) {
        setUser(found)
        setLoading(false)
      } else {
        setError('User not found')
        setLoading(false)
      }
    }, 800)

    return () => {
      cancelled = true             // cleanup: cancel pending setState
      clearTimeout(timer)
    }
  }, [userId])

  if (loading) return (
    <div style={{ color: '#9ca3af', padding: 12 }}>Loading user {userId}…</div>
  )
  if (error) return (
    <div style={{ color: '#f87171', padding: 12 }}>Error: {error}</div>
  )
  return (
    <div style={{ background: '#1f2937', borderRadius: 8, padding: 12 }}>
      <p style={{ color: '#67e8f9', fontWeight: 'bold' }}>{user.name}</p>
      <p style={{ color: '#9ca3af', fontSize: 12 }}>{user.role}</p>
    </div>
  )
}

function App() {
  const [uid, setUid] = useState(1)
  return (
    <div style={{ fontFamily: 'system-ui', padding: 16 }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {USERS.map(u => (
          <button key={u.id} onClick={() => setUid(u.id)}
            style={{
              background: uid === u.id ? '#4f46e5' : '#374151',
              color: '#fff', border: 'none',
              padding: '5px 12px', borderRadius: 5, cursor: 'pointer', fontSize: 12
            }}>User {u.id}</button>
        ))}
        <button onClick={() => setUid(99)}
          style={{ background: '#7f1d1d', color: '#fff', border: 'none', padding: '5px 12px', borderRadius: 5, cursor: 'pointer', fontSize: 12 }}>
          Bad ID
        </button>
      </div>
      <UserCard userId={uid} />
    </div>
  )
}
render(<App />)`}
              />
            </Suspense>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 14 — waitFor vs findBy
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="⏱️" title="waitFor vs findBy — Deep Dive" subtitle="Exact differences, when each breaks, polling internals" level="Intermediate" />

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
              <th className="text-left py-2 pr-4">API</th>
              <th className="text-left py-2 pr-4">Returns</th>
              <th className="text-left py-2 pr-4">Throws if absent?</th>
              <th className="text-left py-2 pr-4">Async?</th>
              <th className="text-left py-2">Best use</th>
            </tr>
          </thead>
          <tbody className="text-gray-300 text-xs">
            <tr className="border-b border-gray-800">
              <td className="py-2 pr-4 font-mono text-cyan-400">getByRole</td>
              <td className="py-2 pr-4 text-purple-300">Element</td>
              <td className="py-2 pr-4">Yes &mdash; immediately</td>
              <td className="py-2 pr-4">No</td>
              <td className="py-2 text-gray-400">Element that must exist synchronously</td>
            </tr>
            <tr className="border-b border-gray-800">
              <td className="py-2 pr-4 font-mono text-cyan-400">queryByRole</td>
              <td className="py-2 pr-4 text-purple-300">Element | null</td>
              <td className="py-2 pr-4">No &mdash; returns null</td>
              <td className="py-2 pr-4">No</td>
              <td className="py-2 text-gray-400">Assert element is absent</td>
            </tr>
            <tr className="border-b border-gray-800">
              <td className="py-2 pr-4 font-mono text-cyan-400">findByRole</td>
              <td className="py-2 pr-4 text-purple-300">Promise&lt;El&gt;</td>
              <td className="py-2 pr-4">Yes &mdash; after timeout</td>
              <td className="py-2 pr-4">Yes</td>
              <td className="py-2 text-gray-400">Element that appears asynchronously</td>
            </tr>
            <tr className="border-b border-gray-800">
              <td className="py-2 pr-4 font-mono text-cyan-400">waitFor</td>
              <td className="py-2 pr-4 text-purple-300">Promise&lt;T&gt;</td>
              <td className="py-2 pr-4">Yes &mdash; after timeout</td>
              <td className="py-2 pr-4">Yes</td>
              <td className="py-2 text-gray-400">Any async assertion (not just queries)</td>
            </tr>
            <tr className="border-b border-gray-800">
              <td className="py-2 pr-4 font-mono text-cyan-400">waitForElementToBeRemoved</td>
              <td className="py-2 pr-4 text-purple-300">Promise&lt;void&gt;</td>
              <td className="py-2 pr-4">Yes &mdash; after timeout</td>
              <td className="py-2 pr-4">Yes</td>
              <td className="py-2 text-gray-400">Assert element disappears</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Tabs tabs={[
        {
          label: 'findBy* internals',
          content: (
            <div className="space-y-4">
              <InfoBox>
                <code className="text-blue-300">findByRole('button')</code> is exactly equivalent
                to <code className="text-blue-300">waitFor(() =&gt; getByRole('button'))</code>.
                It polls every <strong className="text-blue-200">50ms</strong> for up to{' '}
                <strong className="text-blue-200">1000ms</strong> (configurable). Use it as
                the shorthand — it reads better.
              </InfoBox>
              <CodeBlock code={`// These two are identical:
const btn = await screen.findByRole('button', { name: /submit/i })
const btn = await waitFor(() => screen.getByRole('button', { name: /submit/i }))

// Configure timeout and interval
await screen.findByText(/loaded/i, {}, { timeout: 3000, interval: 100 })
await waitFor(
  () => expect(screen.getByText(/loaded/i)).toBeInTheDocument(),
  { timeout: 3000, interval: 100 }
)

// findByRole returns the element — useful for chaining
const input = await screen.findByRole('textbox', { name: /email/i })
expect(input).toHaveValue('alice@example.com')`} />
            </div>
          ),
        },
        {
          label: 'Common mistakes',
          content: (
            <div className="space-y-4">
              <WarningBox title="Mistake 1 — multiple assertions in one waitFor">
                If assertion 1 passes but assertion 2 fails intermittently, you get a
                misleading error. Separate them.
              </WarningBox>
              <CodeBlock code={`// ✘ Fragile — second assertion may fail silently on retry
await waitFor(() => {
  expect(screen.getByText(/loaded/i)).toBeInTheDocument()
  expect(screen.getByRole('table')).toHaveAttribute('data-rows', '10')
})

// ✅ Correct — two awaits
await screen.findByText(/loaded/i)
expect(screen.getByRole('table')).toHaveAttribute('data-rows', '10')`} />
              <WarningBox title="Mistake 2 — awaiting getBy* (it's already sync)">
                <code className="text-yellow-300">getBy*</code> is synchronous and throws
                immediately — awaiting it provides no benefit and can mask real async issues.
              </WarningBox>
              <CodeBlock code={`// ✘ Wrong — getBy* doesn't return a Promise
await screen.getByRole('button')   // works accidentally but wrong

// ✅ Correct — use findBy* for async, getBy* for sync
const btn = screen.getByRole('button')    // sync — already rendered
const btn = await screen.findByRole('button')  // async — arrives later`} />
              <WarningBox title="Mistake 3 — using waitFor for side effects">
                Never use <code className="text-yellow-300">waitFor</code> just to advance timers
                or flush promises. Use <code className="text-yellow-300">act()</code> for that.
              </WarningBox>
            </div>
          ),
        },
        {
          label: 'waitForElementToBeRemoved',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Assert that an element disappears
it('dismisses the loading spinner', async () => {
  render(<DataTable />)

  const spinner = screen.getByRole('progressbar')
  await waitForElementToBeRemoved(spinner)
  // or pass a callback:
  await waitForElementToBeRemoved(() => screen.queryByRole('progressbar'))

  // Now assert the data is visible
  expect(screen.getByRole('table')).toBeInTheDocument()
})

// Toast notification that auto-dismisses
it('auto-dismisses toast after 3s', async () => {
  jest.useFakeTimers()
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: /save/i }))

  const toast = screen.getByRole('status')
  act(() => jest.advanceTimersByTime(3000))
  await waitForElementToBeRemoved(toast, { timeout: 100 })

  jest.useRealTimers()
})`} />
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 15 — DEBUGGING COMMON ERRORS
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🐛" title="Debugging Common Test Errors" subtitle="The 8 errors every React developer hits and how to fix them" level="Intermediate" />

      <Tabs tabs={[
        {
          label: 'Not wrapped in act()',
          content: (
            <div className="space-y-4">
              <WarningBox title='Warning: An update to X inside a test was not wrapped in act()'>
                A state update happened after your test finished — usually from an unresolved
                Promise, setTimeout, or subscription.
              </WarningBox>
              <CodeBlock code={`// ✘ Causes the warning — fetch resolves after test ends
it('renders', () => {              // no async!
  render(<UserList />)             // kicks off a fetch
  expect(screen.getByText(/loading/i)).toBeInTheDocument()
  // test ends here — fetch resolves → setState → warning!
})

// ✅ Fix 1 — make the test async and await the DOM
it('renders', async () => {
  render(<UserList />)
  await screen.findByRole('listitem')   // waits for data + state update
})

// ✅ Fix 2 — if you can't await, suppress the pending update
it('renders loading state only', async () => {
  render(<UserList />)
  expect(screen.getByRole('progressbar')).toBeInTheDocument()
  // wait for outstanding state updates before test exits
  await waitFor(() => {})
})`} />
            </div>
          ),
        },
        {
          label: 'Unable to find role',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Error: Unable to find an accessible element with the role "button"
//         and name "/submit/i"

// ✅ Debug step 1 — print the DOM
screen.debug()                      // prints full document.body
screen.debug(screen.getByRole('form'))  // print specific subtree

// ✅ Debug step 2 — log all roles in the current render
import { logRoles } from '@testing-library/dom'
logRoles(document.body)             // prints every ARIA role it finds

// ✅ Debug step 3 — check your button has an accessible name
// Buttons need either: text content, aria-label, or aria-labelledby
// <button>Submit</button>              → name = 'Submit'
// <button aria-label="Close">X</button> → name = 'Close'
// <button><img alt="Save"/></button>   → name = 'Save'

// Common cause — element hasn't rendered yet (async)
// ✘ getByRole throws immediately
// ✅ findByRole waits:
const btn = await screen.findByRole('button', { name: /submit/i })`} />
            </div>
          ),
        },
        {
          label: 'Can\'t update unmounted',
          content: (
            <div className="space-y-4">
              <WarningBox title="Warning: Can't perform a React state update on an unmounted component">
                An async operation completed after the component was unmounted. Fixed
                by using a cancellation flag in useEffect cleanup (see Section 13).
              </WarningBox>
              <CodeBlock code={`// ✅ Fix — cancellation flag pattern in the component
useEffect(() => {
  let cancelled = false
  fetchData().then(data => {
    if (!cancelled) setState(data)   // only update if still mounted
  })
  return () => { cancelled = true } // cleanup sets flag on unmount
}, [])

// ✅ Fix 2 — AbortController (for fetch)
useEffect(() => {
  const controller = new AbortController()
  fetch('/api/data', { signal: controller.signal })
    .then(r => r.json())
    .then(data => setState(data))
    .catch(e => { if (e.name !== 'AbortError') setError(e) })
  return () => controller.abort()
}, [])`} />
            </div>
          ),
        },
        {
          label: 'More common errors',
          content: (
            <div className="space-y-4">
              <CodeBlock code={`// Error: "Each child in a list should have a unique key prop"
// → Add key=\${item.id} to mapped elements in component code

// Error: "Received: null" on toBeInTheDocument()
// → Element was not rendered. Check: conditional rendering? wrong query?
// → Use screen.debug() to inspect DOM

// Error: "Found multiple elements with role 'button'"
// → Disambiguate: getByRole('button', { name: /text/i })
// → Or: getAllByRole('button')[0]

// Error: Timeout in waitFor/findBy
// → fetchTime > RTL default (1000ms). Increase: { timeout: 5000 }
// → Or MSW handler returns too slowly — check server.use() is correct
// → Or element never appears — screen.debug() to inspect state

// Error: "Unable to find node on an unmounted component"
// → You're using a stale reference from before a rerender
// → Re-query after the action that causes a remount

// Error: "toHaveBeenCalled" but it wasn't
// → Check jest.clearAllMocks() / resetAllMocks() in afterEach isn't
//   clearing the mock before your assertion
// → Check the mock is applied before render, not after`} />
            </div>
          ),
        },
      ]} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 16 — LIVE PLAYGROUND: FULL COMPONENT TEST
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🛝" title="Live Playground" subtitle="Edit a complete component + test side-by-side" level="All levels" />

      <InfoBox>
        The editors below show a complete login form and what the corresponding tests
        look like. Edit the component and mentally trace how each test maps to it.
      </InfoBox>

      <Suspense fallback={<div className="p-6 text-gray-500 text-sm">Loading editor…</div>}>
        <LiveCodeEditor
          title="login-form.jsx — full component playground"
          height={520}
          code={`function LoginForm({ onSuccess }) {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [touched,  setTouched]  = useState({ email: false, password: false })

  const emailErr    = touched.email    && !email.includes('@') ? 'Valid email required' : null
  const passwordErr = touched.password && password.length < 8  ? 'Min 8 characters'    : null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setTouched({ email: true, password: true })
    if (emailErr || passwordErr || !email || !password) return
    setLoading(true)
    setError(null)
    await new Promise(r => setTimeout(r, 600))  // simulate API
    if (password === 'correct') {
      onSuccess?.({ email })
    } else {
      setError('Invalid credentials')
    }
    setLoading(false)
  }

  const field = (label, type, val, onChange, err, name) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', color: '#9ca3af', fontSize: 12, marginBottom: 4 }}>{label}</label>
      <input
        type={type}
        value={val}
        onChange={e => onChange(e.target.value)}
        onBlur={() => setTouched(t => ({ ...t, [name]: true }))}
        aria-label={label}
        style={{
          width: '100%', padding: '8px 10px', borderRadius: 6, fontSize: 13,
          background: '#111827', color: '#f9fafb', boxSizing: 'border-box',
          border: err ? '1px solid #ef4444' : '1px solid #374151'
        }}
      />
      {err && <p role="alert" style={{ color: '#f87171', fontSize: 11, marginTop: 3 }}>{err}</p>}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} style={{ fontFamily: 'system-ui', maxWidth: 320, padding: 20 }}>
      <h2 style={{ color: '#f9fafb', marginBottom: 16 }}>Sign in</h2>
      {field('Email address', 'email',    email,    setEmail,    emailErr,    'email')}
      {field('Password',      'password', password, setPassword, passwordErr, 'password')}
      {error && (
        <div role="alert" style={{ color: '#f87171', background: '#7f1d1d22', border: '1px solid #7f1d1d', borderRadius: 6, padding: '8px 12px', fontSize: 12, marginBottom: 12 }}>
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        style={{
          width: '100%', padding: '9px 0', borderRadius: 6, border: 'none',
          background: loading ? '#374151' : '#4f46e5', color: '#fff',
          fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', fontSize: 14
        }}>
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
      <p style={{ color: '#6b7280', fontSize: 11, marginTop: 12 }}>
        Test password: <code style={{ color: '#86efac' }}>correct</code> succeeds, anything else fails.
      </p>
    </form>
  )
}
render(<LoginForm onSuccess={d => alert('Logged in as ' + d.email)} />)`}
        />
      </Suspense>

      <CodeBlock code={`// What the tests for this component look like:
import { render, screen, waitFor } from '@/test-utils'
import userEvent from '@testing-library/user-event'
import { LoginForm } from './LoginForm'

describe('LoginForm', () => {
  function setup(props = {}) {
    const user       = userEvent.setup()
    const onSuccess  = jest.fn()
    render(<LoginForm onSuccess={onSuccess} {...props} />)
    return {
      user,
      onSuccess,
      emailInput:    screen.getByRole('textbox', { name: /email address/i }),
      passwordInput: screen.getByLabelText(/password/i),
      submitBtn:     screen.getByRole('button', { name: /sign in/i }),
    }
  }

  it('renders the form', () => {
    setup()
    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument()
  })

  it('shows validation errors on empty submit', async () => {
    const { user, submitBtn } = setup()
    await user.click(submitBtn)
    const alerts = screen.getAllByRole('alert')
    expect(alerts[0]).toHaveTextContent(/valid email/i)
    expect(alerts[1]).toHaveTextContent(/min 8/i)
  })

  it('calls onSuccess with email after correct password', async () => {
    const { user, onSuccess, emailInput, passwordInput, submitBtn } = setup()
    await user.type(emailInput, 'alice@example.com')
    await user.type(passwordInput, 'correct')   // 7 chars — fails! must be >= 8
    await user.type(passwordInput, 'x')          // now 'correctx' = 8 chars
    await user.click(submitBtn)
    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith({ email: 'alice@example.com' }))
  })

  it('shows error alert for wrong password', async () => {
    const { user, emailInput, passwordInput, submitBtn } = setup()
    await user.type(emailInput, 'alice@example.com')
    await user.type(passwordInput, 'wrongpassword')
    await user.click(submitBtn)
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(/invalid credentials/i)
  })

  it('disables button while loading', async () => {
    const { user, emailInput, passwordInput, submitBtn } = setup()
    await user.type(emailInput, 'alice@example.com')
    await user.type(passwordInput, 'correctxx')    // 9 chars ✓
    await user.click(submitBtn)
    expect(submitBtn).toBeDisabled()               // loading state
    await waitFor(() => expect(submitBtn).not.toBeDisabled())
  })
})`} />

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 17 — INTERVIEW Q&A
      ══════════════════════════════════════════════════════════════════════ */}
      <SectionHeader emoji="🎯" title="Top 25 Interview Questions" subtitle="With concise answers — beginner to staff level" level="All levels" />

      <InterviewQA />
    </PageWrapper>
  )
}
