import Link from 'next/link'
import { ArrowRight, Star, Zap, BookOpen, Code2, Layers, Package } from 'lucide-react'

const modules = [
  {
    href:     '/01-basics',
    emoji:    '🧱',
    number:   '01',
    title:    'React Basics',
    subtitle: 'JSX · Components · Props · State · Events · Lists · Conditional Rendering',
    level:    'Beginner',
    color:    'from-orange-600/20 to-orange-900/10 border-orange-800/40 hover:border-orange-600/60',
    textColor: 'text-orange-400',
    topics: ['JSX', 'Functional Components', 'Props', 'useState', 'Events', 'Lists & Keys', 'Conditional Rendering', 'Forms'],
  },
  {
    href:     '/02-hooks',
    emoji:    '🪝',
    number:   '02',
    title:    'React Hooks',
    subtitle: 'useState · useEffect · useRef · useMemo · useCallback · useReducer · Custom Hooks',
    level:    'Intermediate',
    color:    'from-green-600/20 to-green-900/10 border-green-800/40 hover:border-green-600/60',
    textColor: 'text-green-400',
    topics: ['useState', 'useEffect', 'useRef', 'useMemo', 'useCallback', 'useReducer', 'useId', 'Custom Hooks'],
  },
  {
    href:     '/03-context',
    emoji:    '🌐',
    number:   '03',
    title:    'Context & useReducer',
    subtitle: 'React Context · useContext · useReducer · Context + Reducer pattern',
    level:    'Intermediate',
    color:    'from-yellow-600/20 to-yellow-900/10 border-yellow-800/40 hover:border-yellow-600/60',
    textColor: 'text-yellow-400',
    topics: ['createContext', 'useContext', 'Context Performance', 'useReducer', 'Context + Reducer'],
  },
  {
    href:     '/04-redux',
    emoji:    '🏪',
    number:   '04',
    title:    'Redux Toolkit',
    subtitle: 'configureStore · createSlice · createAsyncThunk · RTK Query · createSelector',
    level:    'Intermediate → Advanced',
    color:    'from-purple-600/20 to-purple-900/10 border-purple-800/40 hover:border-purple-600/60',
    textColor: 'text-purple-400',
    topics: ['configureStore', 'createSlice', 'createAsyncThunk', 'createSelector', 'RTK Query', 'Entity Adapter'],
  },
  {
    href:     '/05-zustand',
    emoji:    '🐻',
    number:   '05',
    title:    'Zustand',
    subtitle: 'Simple store · Persist · Immer · subscribeWithSelector · Slice pattern',
    level:    'Intermediate',
    color:    'from-pink-600/20 to-pink-900/10 border-pink-800/40 hover:border-pink-600/60',
    textColor: 'text-pink-400',
    topics: ['create()', 'Persist middleware', 'Immer middleware', 'Subscriptions', 'Slice pattern', 'Devtools'],
  },
  {
    href:     '/06-tanstack',
    emoji:    '🔄',
    number:   '06',
    title:    'TanStack Query',
    subtitle: 'useQuery · useMutation · Infinite Query · Prefetching · Optimistic Updates',
    level:    'Advanced',
    color:    'from-red-600/20 to-red-900/10 border-red-800/40 hover:border-red-600/60',
    textColor: 'text-red-400',
    topics: ['useQuery', 'useMutation', 'useInfiniteQuery', 'Prefetching', 'Optimistic Updates', 'Suspense mode'],
  },
  {
    href:     '/07-nextjs',
    emoji:    '▲',
    number:   '07',
    title:    'Next.js',
    subtitle: 'App Router · Server Components · SSR · SSG · ISR · Route Handlers · Middleware',
    level:    'Advanced',
    color:    'from-blue-600/20 to-blue-900/10 border-blue-800/40 hover:border-blue-600/60',
    textColor: 'text-blue-400',
    topics: ['App Router', 'Server Components', 'SSR/SSG/ISR', 'Layouts', 'Route Handlers', 'Middleware', 'Image/Font'],
  },
  {
    href:     '/08-patterns',
    emoji:    '🏗️',
    number:   '08',
    title:    'Design Patterns',
    subtitle: 'HOC · Render Props · Compound Components · Observer · Builder · Factory',
    level:    'Advanced',
    color:    'from-teal-600/20 to-teal-900/10 border-teal-800/40 hover:border-teal-600/60',
    textColor: 'text-teal-400',
    topics: ['HOC', 'Render Props', 'Compound Components', 'Container/Presentational', 'Observer', 'Dependency Injection'],
  },
  {
    href:     '/09-performance',
    emoji:    '⚡',
    number:   '09',
    title:    'Performance',
    subtitle: 'React.memo · useMemo · useCallback · Virtualization · Code Splitting · Profiler',
    level:    'Advanced → Expert',
    color:    'from-indigo-600/20 to-indigo-900/10 border-indigo-800/40 hover:border-indigo-600/60',
    textColor: 'text-indigo-400',
    topics: ['React.memo', 'useMemo', 'useCallback', 'Virtualization', 'Suspense', 'Code Splitting', 'React Profiler'],
  },
  {
    href:     '/10-advanced',
    emoji:    '🚀',
    number:   '10',
    title:    'Staff Level',
    subtitle: 'Concurrent Mode · Suspense · Error Boundaries · Portals · Server Actions · Testing',
    level:    'Expert / Staff',
    color:    'from-rose-600/20 to-rose-900/10 border-rose-800/40 hover:border-rose-600/60',
    textColor: 'text-rose-400',
    topics: ['Concurrent Mode', 'useTransition', 'useDeferredValue', 'Error Boundaries', 'Portals', 'Server Actions', 'Testing'],
  },
  {
    href:     '/11-forms',
    emoji:    '📋',
    number:   '11',
    title:    'React Hook Form + Zod',
    subtitle: 'useForm · zodResolver · useFieldArray · Multi-step Wizard · Server Errors',
    level:    'Intermediate → Advanced',
    color:    'from-amber-600/20 to-amber-900/10 border-amber-800/40 hover:border-amber-600/60',
    textColor: 'text-amber-400',
    topics: ['useForm', 'zodResolver', 'formState', 'useFieldArray', 'Multi-step', 'z.refine()', 'z.infer<>'],
  },
  {
    href:     '/12-react19',
    emoji:    '⚛️',
    number:   '12',
    title:    'React 19 Features',
    subtitle: 'useOptimistic · useFormStatus · useActionState · use() · ref as prop',
    level:    'Advanced',
    color:    'from-sky-600/20 to-sky-900/10 border-sky-800/40 hover:border-sky-600/60',
    textColor: 'text-sky-400',
    topics: ['useOptimistic', 'useFormStatus', 'useActionState', 'use()', 'ref as prop', 'Server Actions', 'Document Metadata'],
  },
  {
    href:     '/13-animations',
    emoji:    '🎬',
    number:   '13',
    title:    'Framer Motion',
    subtitle: 'motion · AnimatePresence · Variants · layout · layoutId · Gestures',
    level:    'Intermediate → Advanced',
    color:    'from-violet-600/20 to-violet-900/10 border-violet-800/40 hover:border-violet-600/60',
    textColor: 'text-violet-400',
    topics: ['motion.*', 'AnimatePresence', 'Variants', 'layout', 'layoutId', 'useAnimation', 'drag gestures'],
  },
  {
    href:     '/14-internals',
    emoji:    '⚛️',
    number:   '14',
    title:    'React Internals',
    subtitle: 'Diffing Algorithm · Fiber · Reconciliation · Keys · Rendering Lanes · useTransition · useDeferredValue',
    level:    'Expert / Staff',
    color:    'from-cyan-600/20 to-cyan-900/10 border-cyan-800/40 hover:border-cyan-600/60',
    textColor: 'text-cyan-400',
    topics: ['Reconciliation', 'Diffing', 'Fiber Tree', 'Keys', 'Rendering Lanes', 'useTransition', 'useDeferredValue', 'Batching'],
  },
  {
    href:     '/15-testing',
    emoji:    '🧪',
    number:   '15',
    title:    'Testing React Apps',
    subtitle: 'Jest · React Testing Library · Vitest · MSW · Playwright · Accessibility Testing',
    level:    'Beginner → Staff',
    color:    'from-emerald-600/20 to-emerald-900/10 border-emerald-800/40 hover:border-emerald-600/60',
    textColor: 'text-emerald-400',
    topics: ['Jest', 'React Testing Library', 'userEvent', 'MSW', 'Vitest', 'jest-axe', 'Playwright', 'renderHook', 'Coverage', 'CI'],
  },
]

const stackItems = [
  { icon: '⚛️',  name: 'React 18',          desc: 'UI library' },
  { icon: '▲',   name: 'Next.js 14',         desc: 'Framework' },
  { icon: '🔷',  name: 'TypeScript 5',       desc: 'Type safety' },
  { icon: '🎨',  name: 'Tailwind CSS',       desc: 'Styling' },
  { icon: '🏪',  name: 'Redux Toolkit',      desc: 'Global state' },
  { icon: '🐻',  name: 'Zustand',            desc: 'Simple state' },
  { icon: '🔄',  name: 'TanStack Query v5',  desc: 'Server state' },
  { icon: '📋',  name: 'React Hook Form',    desc: 'Form handling' },
  { icon: '✅',  name: 'Zod',               desc: 'Validation' },
  { icon: '🛠️',  name: 'Immer',             desc: 'Immutability' },
  { icon: '🎭',  name: 'Framer Motion',      desc: 'Animations' },
  { icon: '🔥',  name: 'React Hot Toast',    desc: 'Notifications' },
]

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 bg-blue-950/40 border border-blue-800/50 text-blue-400 text-sm px-4 py-2 rounded-full mb-6">
          <Zap className="w-4 h-4" />
          From Zero to Staff Engineer
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
          React
          <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent"> Mastery</span>
          <br />
          <span className="text-gray-400 text-3xl md:text-5xl">Complete Reference Guide</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8">
          Every concept from JSX to Concurrent Mode, explained with interactive demos, 
          code examples, and curated resources. Built with TypeScript + Tailwind.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/01-basics" className="btn-primary text-sm">
            Start Learning <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="https://react.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-sm"
          >
            <BookOpen className="w-4 h-4" /> Official React Docs
          </a>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="mb-16">
        <h2 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-400" />
          Technology Stack
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {stackItems.map((item) => (
            <div
              key={item.name}
              className="bg-gray-900 border border-gray-800 rounded-lg p-3 text-center hover:border-gray-700 transition-colors"
            >
              <div className="text-2xl mb-1">{item.icon}</div>
              <div className="text-white text-xs font-semibold">{item.name}</div>
              <div className="text-gray-500 text-xs">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Modules Grid */}
      <div>
        <h2 className="text-lg font-semibold text-gray-300 mb-6 flex items-center gap-2">
          <Layers className="w-5 h-5 text-blue-400" />
          Learning Modules
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {modules.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className={`group relative bg-gradient-to-br ${mod.color} border rounded-xl p-5 hover:shadow-lg hover:shadow-black/20 transition-all duration-200`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <span className="text-3xl">{mod.emoji}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <span className={`text-xs font-mono ${mod.textColor} opacity-60`}>{mod.number}</span>
                      <h3 className="text-white font-bold text-base">{mod.title}</h3>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full bg-black/20 ${mod.textColor} border border-current opacity-70 whitespace-nowrap ml-2 flex-shrink-0`}>
                      {mod.level}
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs mb-3">{mod.subtitle}</p>
                  <div className="flex flex-wrap gap-1">
                    {mod.topics.slice(0, 5).map((t) => (
                      <span key={t} className="text-xs bg-black/20 text-gray-400 px-2 py-0.5 rounded">
                        {t}
                      </span>
                    ))}
                    {mod.topics.length > 5 && (
                      <span className="text-xs text-gray-600">+{mod.topics.length - 5} more</span>
                    )}
                  </div>
                </div>
              </div>
              <ArrowRight className={`absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 ${mod.textColor} opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all`} />
            </Link>
          ))}
        </div>
      </div>

      {/* Footer links */}
      <div className="mt-16 pt-8 border-t border-gray-800">
        <h3 className="text-gray-400 text-sm font-medium mb-4">Essential Resources</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          {[
            { label: 'react.dev', url: 'https://react.dev', desc: 'Official React Docs' },
            { label: 'nextjs.org/docs', url: 'https://nextjs.org/docs', desc: 'Next.js Docs' },
            { label: 'redux-toolkit.js.org', url: 'https://redux-toolkit.js.org', desc: 'Redux Toolkit Docs' },
            { label: 'zustand docs', url: 'https://docs.pmnd.rs/zustand', desc: 'Zustand Docs' },
            { label: 'tanstack.com/query', url: 'https://tanstack.com/query/latest', desc: 'TanStack Query Docs' },
            { label: 'codesandbox.io', url: 'https://codesandbox.io/s/new?template=react-ts', desc: 'React Playground' },
            { label: 'stackblitz.com', url: 'https://stackblitz.com/fork/react-ts', desc: 'StackBlitz' },
            { label: 'playcode.io', url: 'https://playcode.io/react', desc: 'PlayCode React' },
          ].map((r) => (
            <a
              key={r.url}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-900 border border-gray-800 rounded-lg p-3 hover:border-gray-700 transition-colors"
            >
              <Code2 className="w-4 h-4 text-blue-400 mb-1" />
              <div className="text-white text-xs font-medium">{r.label}</div>
              <div className="text-gray-500 text-xs">{r.desc}</div>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
