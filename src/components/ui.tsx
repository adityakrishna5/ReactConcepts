'use client'
/**
 * Shared UI primitives used across all concept modules.
 */
import { ReactNode, useState, lazy, Suspense } from 'react'
import { ExternalLink, Copy, Check, ChevronDown, ChevronUp, AlertCircle, Info, BookOpen, Play, Code2, Eye } from 'lucide-react'

// Lazy-load LiveCodeEditor to avoid SSR issues with react-live
const LiveCodeEditor = lazy(() =>
  import('@/components/LiveCodeEditor').then(m => ({ default: m.LiveCodeEditor }))
)

// ─── Resource Links ────────────────────────────────────────────────────────────
interface ResourceLink {
  label: string
  url: string
  type: 'docs' | 'playground' | 'article' | 'video' | 'github'
}

const typeColors: Record<ResourceLink['type'], string> = {
  docs:       'bg-blue-900/40 text-blue-300 border-blue-800/50 hover:bg-blue-900/60',
  playground: 'bg-green-900/40 text-green-300 border-green-800/50 hover:bg-green-900/60',
  article:    'bg-yellow-900/40 text-yellow-300 border-yellow-800/50 hover:bg-yellow-900/60',
  video:      'bg-red-900/40 text-red-300 border-red-800/50 hover:bg-red-900/60',
  github:     'bg-gray-800/60 text-gray-300 border-gray-700/50 hover:bg-gray-800',
}

const typeIcons: Record<ResourceLink['type'], string> = {
  docs:       '📚',
  playground: '▶️',
  article:    '📝',
  video:      '🎥',
  github:     '🐙',
}

export function ResourceLinks({ links }: { links: ResourceLink[] }) {
  return (
    <div className="flex flex-wrap gap-2 mt-4">
      {links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${typeColors[link.type]}`}
        >
          <span>{typeIcons[link.type]}</span>
          {link.label}
          <ExternalLink className="w-3 h-3 opacity-60" />
        </a>
      ))}
    </div>
  )
}

// ─── Code Block with Copy ───────────────────────────────────────────────────────
export function CodeBlock({ code, language = 'tsx', title }: { code: string; language?: string; title?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-xl overflow-hidden border border-gray-800 my-4">
      {title && (
        <div className="flex items-center justify-between bg-gray-900 px-4 py-2 border-b border-gray-800">
          <span className="text-xs text-gray-400 font-mono">{title}</span>
          <span className="text-xs text-gray-600 bg-gray-800 px-2 py-0.5 rounded">{language}</span>
        </div>
      )}
      <div className="relative bg-gray-950">
        <button
          onClick={copy}
          className="absolute right-3 top-3 p-1.5 rounded-md bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-gray-200 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
        <pre className="overflow-x-auto p-4 pr-12 text-sm font-mono text-gray-300 leading-relaxed whitespace-pre">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  )
}

// ─── Concept Card ──────────────────────────────────────────────────────────────
interface ConceptCardProps {
  title: string
  description: string
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  children?: ReactNode
  resources?: ResourceLink[]
}

const levelColors = {
  beginner:     'bg-green-900/40 text-green-400 border-green-800/50',
  intermediate: 'bg-yellow-900/40 text-yellow-400 border-yellow-800/50',
  advanced:     'bg-orange-900/40 text-orange-400 border-orange-800/50',
  expert:       'bg-red-900/40 text-red-400 border-red-800/50',
}

export function ConceptCard({ title, description, level, children, resources }: ConceptCardProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition-all">
      <div
        className="flex items-start justify-between p-5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="text-white font-semibold text-sm">{title}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${levelColors[level]}`}>
              {level}
            </span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed">{description}</p>
        </div>
        <button className="ml-3 p-1 text-gray-500 hover:text-gray-300 flex-shrink-0">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>
      {expanded && (
        <div className="border-t border-gray-800 p-5 space-y-4">
          {children}
          {resources && <ResourceLinks links={resources} />}
        </div>
      )}
    </div>
  )
}

// ─── Section Header ────────────────────────────────────────────────────────────
export function SectionHeader({
  title,
  subtitle,
  emoji,
  level,
}: {
  title: string
  subtitle: string
  emoji: string
  level?: string
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-3xl">{emoji}</span>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-white">{title}</h1>
            {level && (
              <span className="text-xs px-2 py-1 bg-blue-900/40 text-blue-400 border border-blue-800/50 rounded-full font-medium">
                {level}
              </span>
            )}
          </div>
          <p className="text-gray-400 mt-1">{subtitle}</p>
        </div>
      </div>
    </div>
  )
}

// ─── Info / Warning / Success Boxes ───────────────────────────────────────────
export function InfoBox({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="bg-blue-950/30 border border-blue-800/40 rounded-lg p-4 text-blue-300 text-sm">
      <div className="flex gap-2">
        <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <div>
          {title && <p className="font-semibold text-blue-200 mb-1">{title}</p>}
          {children}
        </div>
      </div>
    </div>
  )
}

export function WarningBox({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="bg-yellow-950/30 border border-yellow-800/40 rounded-lg p-4 text-yellow-300 text-sm">
      <div className="flex gap-2">
        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <div>
          {title && <p className="font-semibold text-yellow-200 mb-1">{title}</p>}
          {children}
        </div>
      </div>
    </div>
  )
}

// ─── Demo Wrapper ───────────────────────────────────────────────────────────────
export function DemoWrapper({
  title,
  children,
  editCode,
}: {
  title: string
  children: ReactNode
  /** Runnable code string — when provided, shows an "Edit & Run" tab with a live editor */
  editCode?: string
}) {
  const [mode, setMode] = useState<'preview' | 'editor'>('preview')

  return (
    <div className="border border-gray-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gray-800/60 px-4 py-2.5 border-b border-gray-700 flex items-center gap-2">
        <Play className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
        <span className="text-sm text-gray-300 font-medium flex-1 truncate">{title}</span>

        {editCode ? (
          /* Toggle Preview / Edit & Run */
          <div className="flex items-center gap-1 bg-gray-900/60 rounded-lg p-0.5 border border-gray-700/60">
            <button
              onClick={() => setMode('preview')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                mode === 'preview'
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Eye className="w-3 h-3" />
              Preview
            </button>
            <button
              onClick={() => setMode('editor')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                mode === 'editor'
                  ? 'bg-emerald-600 text-white'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Code2 className="w-3 h-3" />
              Edit &amp; Run
            </button>
          </div>
        ) : (
          <span className="text-xs text-gray-600">Live Demo</span>
        )}
      </div>

      {/* Content */}
      {mode === 'preview' || !editCode ? (
        <div className="p-5 bg-gray-900/50">{children}</div>
      ) : (
        <Suspense fallback={
          <div className="p-8 text-center text-gray-500 text-sm">Loading editor…</div>
        }>
          <LiveCodeEditor
            code={editCode}
            title={title}
          />
        </Suspense>
      )}
    </div>
  )
}

// ─── Page wrapper ─────────────────────────────────────────────────────────────
export function PageWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      {children}
    </div>
  )
}

// ─── Tab component ────────────────────────────────────────────────────────────
interface TabsProps {
  tabs: { label: string; content: ReactNode }[]
}

export function Tabs({ tabs }: TabsProps) {
  const [active, setActive] = useState(0)
  return (
    <div>
      <div className="flex gap-1 border-b border-gray-800 mb-4">
        {tabs.map((tab, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg -mb-px transition-colors ${
              active === i
                ? 'bg-gray-900 text-white border border-b-gray-900 border-gray-700'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div>{tabs[active].content}</div>
    </div>
  )
}

export type { ResourceLink }
