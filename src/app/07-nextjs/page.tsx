'use client'

import { useState } from 'react'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, WarningBox, Tabs, ResourceLinks } from '@/components/ui'
import { Server, Monitor, Zap, Globe, Lock, Image as ImageIcon } from 'lucide-react'

// ─── Visual Demos ─────────────────────────────────────────────────────────────
function RenderingStrategyDemo() {
  const [selected, setSelected] = useState<'ssg' | 'ssr' | 'isr' | 'csr'>('ssg')

  const strategies = {
    ssg: {
      name: 'SSG — Static Site Generation',
      color: 'green',
      icon: '🏗️',
      buildTime: 'Build time',
      runtime: 'Zero',
      revalidate: 'Never (rebuild)',
      bestFor: 'Blogs, docs, marketing pages',
      description: 'HTML generated at build time. Fastest possible TTFB. Served from CDN.',
    },
    ssr: {
      name: 'SSR — Server-Side Rendering',
      color: 'blue',
      icon: '🖥️',
      buildTime: 'N/A',
      runtime: 'Every request',
      revalidate: 'Every request',
      bestFor: 'Dashboards, user-specific pages',
      description: 'HTML generated on each request. Fresh data, higher latency.',
    },
    isr: {
      name: 'ISR — Incremental Static Regeneration',
      color: 'yellow',
      icon: '♻️',
      buildTime: 'Build time + background',
      runtime: 'After revalidate time',
      revalidate: 'After N seconds',
      bestFor: 'E-commerce, news, listings',
      description: 'Static + background re-generation. Best of SSG and SSR.',
    },
    csr: {
      name: 'CSR — Client-Side Rendering',
      color: 'purple',
      icon: '🌐',
      buildTime: 'Empty shell',
      runtime: 'In browser',
      revalidate: 'On demand',
      bestFor: 'Admin panels, highly interactive UIs',
      description: 'Data fetched in browser after page load. Good for private pages.',
    },
  }

  const s = strategies[selected]
  const colorMap = { green: 'text-green-400 border-green-800/50 bg-green-600/10', blue: 'text-blue-400 border-blue-800/50 bg-blue-600/10', yellow: 'text-yellow-400 border-yellow-800/50 bg-yellow-600/10', purple: 'text-purple-400 border-purple-800/50 bg-purple-600/10' }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(Object.keys(strategies) as typeof selected[]).map(key => (
          <button
            key={key}
            onClick={() => setSelected(key)}
            className={`text-xs font-mono px-2 py-1.5 rounded border transition-all ${selected === key ? colorMap[strategies[key].color as keyof typeof colorMap] + ' border-opacity-100' : 'bg-gray-800 text-gray-500 border-gray-700 hover:border-gray-600'}`}
          >
            {strategies[key].icon} {key.toUpperCase()}
          </button>
        ))}
      </div>
      <div className={`rounded-xl border p-4 ${colorMap[s.color as keyof typeof colorMap]}`}>
        <h4 className="font-bold mb-3">{s.name}</h4>
        <p className="text-xs text-gray-400 mb-3">{s.description}</p>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div><span className="text-gray-500">Build Time:</span> <span className="text-white">{s.buildTime}</span></div>
          <div><span className="text-gray-500">Runtime Cost:</span> <span className="text-white">{s.runtime}</span></div>
          <div><span className="text-gray-500">Data Fresh:</span> <span className="text-white">{s.revalidate}</span></div>
          <div><span className="text-gray-500">Best For:</span> <span className="text-white">{s.bestFor}</span></div>
        </div>
      </div>
    </div>
  )
}

function ServerVsClientDemo() {
  const [selected, setSelected] = useState<'server' | 'client'>('server')
  const items = {
    server: {
      canDo: ['Async/await at component level', 'Direct DB/file system access', 'Backend secrets & env vars', 'No JS bundle shipped to client', 'SEO-friendly HTML', 'Streaming with Suspense'],
      cannotDo: ['useState / useReducer', 'useEffect / lifecycle', 'Event listeners', 'Browser APIs (window, document)', 'Custom hooks with state'],
    },
    client: {
      canDo: ['useState, useReducer, useEffect', 'Event listeners & handlers', 'Browser APIs', 'Real-time data (WebSockets)', 'Animations, drag & drop', 'Third-party client libs'],
      cannotDo: ['Direct DB access', 'Backend-only secrets', 'Async at component root (native)', 'No server rendering without hydration'],
    },
  }
  const item = items[selected]
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {(['server', 'client'] as const).map(t => (
          <button key={t} onClick={() => setSelected(t)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border transition-all ${selected === t ? (t === 'server' ? 'bg-orange-600/20 text-orange-400 border-orange-800/50' : 'bg-blue-600/20 text-blue-400 border-blue-800/50') : 'bg-gray-800 text-gray-500 border-gray-700'}`}>
            {t === 'server' ? <Server className="w-3 h-3" /> : <Monitor className="w-3 h-3" />}
            {t === 'server' ? 'Server Component' : 'Client Component'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-600/10 border border-green-800/30 rounded-lg p-3">
          <p className="text-green-400 text-xs font-bold mb-2">✅ Can Do</p>
          <ul className="space-y-1">{item.canDo.map((c, i) => <li key={i} className="text-xs text-gray-300">• {c}</li>)}</ul>
        </div>
        <div className="bg-red-600/10 border border-red-800/30 rounded-lg p-3">
          <p className="text-red-400 text-xs font-bold mb-2">❌ Cannot Do</p>
          <ul className="space-y-1">{item.cannotDo.map((c, i) => <li key={i} className="text-xs text-gray-300">• {c}</li>)}</ul>
        </div>
      </div>
    </div>
  )
}

// ─── Edit code strings ────────────────────────────────────────────────────────
const serverVsClientEditCode = `
function App() {
  const [selected, setSelected] = useState('server')

  const items = {
    server: {
      canDo: ['Async/await at component level', 'Direct DB/file system access', 'Backend secrets & env vars', 'No JS bundle shipped to client', 'SEO-friendly HTML', 'Streaming with Suspense'],
      cannotDo: ['useState / useReducer', 'useEffect / lifecycle', 'Event listeners', 'Browser APIs (window, document)'],
    },
    client: {
      canDo: ['useState, useReducer, useEffect', 'Event listeners & handlers', 'Browser APIs', 'Real-time data (WebSockets)', 'Animations, drag & drop'],
      cannotDo: ['Direct DB access', 'Backend-only secrets', 'Async at component root (native)'],
    },
  }
  const item = items[selected]

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ marginBottom: 12 }}>Server vs Client Components</h3>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {['server', 'client'].map(t => (
          <button key={t} onClick={() => setSelected(t)}
            style={{
              padding: '6px 14px', borderRadius: 8, border: '1px solid', cursor: 'pointer', fontSize: 13,
              background: selected === t ? (t === 'server' ? '#7c2d12' : '#1e3a5f') : '#1e293b',
              color:      selected === t ? (t === 'server' ? '#fb923c' : '#60a5fa') : '#94a3b8',
              borderColor: selected === t ? (t === 'server' ? '#c2410c' : '#1d4ed8') : '#334155',
            }}>
            {t === 'server' ? '🖥 Server Component' : '🌐 Client Component'}
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div style={{ background: '#052e16', border: '1px solid #14532d', borderRadius: 8, padding: 12 }}>
          <p style={{ color: '#4ade80', fontWeight: 600, marginBottom: 8, fontSize: 12 }}>✅ Can Do</p>
          {item.canDo.map((c, i) => <p key={i} style={{ fontSize: 11, color: '#d1fae5', marginBottom: 4 }}>• {c}</p>)}
        </div>
        <div style={{ background: '#450a0a', border: '1px solid #7f1d1d', borderRadius: 8, padding: 12 }}>
          <p style={{ color: '#f87171', fontWeight: 600, marginBottom: 8, fontSize: 12 }}>❌ Cannot Do</p>
          {item.cannotDo.map((c, i) => <p key={i} style={{ fontSize: 11, color: '#fecaca', marginBottom: 4 }}>• {c}</p>)}
        </div>
      </div>
    </div>
  )
}
render(<App />)
`

const renderingStrategyEditCode = `
function App() {
  const [selected, setSelected] = useState('ssg')

  const strategies = {
    ssg: { name: 'SSG — Static Site Generation',  color: '#16a34a', icon: '🏗️', buildTime: 'Build time',           runtime: 'Zero',                    revalidate: 'Never (rebuild)',      bestFor: 'Blogs, docs, marketing', desc: 'HTML generated at build time. Fastest TTFB. Served from CDN.' },
    ssr: { name: 'SSR — Server-Side Rendering',    color: '#2563eb', icon: '🖥️', buildTime: 'N/A',                  runtime: 'Every request',           revalidate: 'Every request',        bestFor: 'Dashboards, user pages',  desc: 'HTML generated on each request. Fresh data, higher latency.' },
    isr: { name: 'ISR — Incremental Static Regen', color: '#d97706', icon: '♻️', buildTime: 'Build + background',  runtime: 'After revalidate interval', revalidate: 'After N seconds',     bestFor: 'E-commerce, news',        desc: 'Static + background re-generation. Best of SSG and SSR.' },
    csr: { name: 'CSR — Client-Side Rendering',    color: '#7c3aed', icon: '🌐', buildTime: 'Empty shell',          runtime: 'In browser',              revalidate: 'On demand',            bestFor: 'Admin panels, SPAs',      desc: 'Data fetched in browser after load. Good for private pages.' },
  }

  const s = strategies[selected]

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ marginBottom: 12 }}>Rendering Strategies</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 12 }}>
        {Object.entries(strategies).map(([key, val]) => (
          <button key={key} onClick={() => setSelected(key)}
            style={{
              padding: '6px 4px', borderRadius: 6, border: '1px solid', cursor: 'pointer', fontSize: 11, fontWeight: 600,
              background:  selected === key ? val.color + '33' : '#1e293b',
              color:       selected === key ? val.color : '#64748b',
              borderColor: selected === key ? val.color : '#334155',
            }}>
            {val.icon} {key.toUpperCase()}
          </button>
        ))}
      </div>
      <div style={{ border: \`1px solid \${s.color}44\`, borderRadius: 10, padding: 14, background: s.color + '11' }}>
        <h4 style={{ color: s.color, marginBottom: 8 }}>{s.name}</h4>
        <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 10 }}>{s.desc}</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
          {[['Build Time', s.buildTime], ['Runtime Cost', s.runtime], ['Data Freshness', s.revalidate], ['Best For', s.bestFor]].map(([label, val]) => (
            <div key={label}><span style={{ color: '#64748b' }}>{label}: </span><span style={{ color: '#e2e8f0' }}>{val}</span></div>
          ))}
        </div>
      </div>
    </div>
  )
}
render(<App />)
`

export default function NextJsPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="▲"
        title="Next.js 14 — App Router"
        subtitle="Server Components, SSR/SSG/ISR/CSR, Layouts, Route Handlers, Server Actions, Middleware & more"
        level="Advanced"
      />

      <InfoBox title="Why Next.js?">
        Next.js is a React framework that adds file-based routing, server-side rendering, static generation, API routes,
        image optimization, and much more out of the box. The App Router (v13+) introduces React Server Components
        as the default, enabling a new mental model for data fetching and performance.
      </InfoBox>

      <div className="space-y-4">
        <ConceptCard
          title="File-system Routing & Special Files"
          description="Next.js App Router uses the file system for routing. Each folder becomes a route segment. Special filenames have reserved roles."
          level="beginner"
          resources={[
            { label: 'App Router Docs', url: 'https://nextjs.org/docs/app/building-your-application/routing', type: 'docs' },
            { label: 'Next.js Learn', url: 'https://nextjs.org/learn', type: 'playground' },
          ]}
        >
          <CodeBlock
            language="bash"
            title="Next.js App Router — File Conventions"
            code={`app/
├── layout.tsx        # Root layout (wraps all pages) — REQUIRED
├── page.tsx          # / route
├── loading.tsx       # Suspense loading UI for this segment
├── error.tsx         # Error boundary for this segment
├── not-found.tsx     # 404 for this segment
├── template.tsx      # Like layout, but re-mounts on navigation
├── globals.css
│
├── blog/
│   ├── layout.tsx    # Nested layout (wraps blog/*)
│   ├── page.tsx      # /blog
│   └── [slug]/
│       └── page.tsx  # /blog/my-post — dynamic route
│
├── shop/
│   ├── [...slug]/
│   │   └── page.tsx  # /shop/a/b/c — catch-all routes
│   └── [[...slug]]/
│       └── page.tsx  # /shop OR /shop/a/b — optional catch-all
│
├── (marketing)/      # Route group — no URL segment
│   ├── layout.tsx
│   └── about/
│       └── page.tsx  # /about (not /marketing/about)
│
└── api/
    └── users/
        └── route.ts  # /api/users — Route Handler (GET, POST, etc.)`}
          />
        </ConceptCard>

        <ConceptCard
          title="Server vs Client Components"
          description="The most important mental model in App Router. Server Components run ONLY on the server. Client Components run on both server (SSR) and client."
          level="intermediate"
          resources={[
            { label: 'Server Components', url: 'https://nextjs.org/docs/app/building-your-application/rendering/server-components', type: 'docs' },
            { label: 'Client Components', url: 'https://nextjs.org/docs/app/building-your-application/rendering/client-components', type: 'docs' },
            { label: 'Composition Patterns', url: 'https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Comparison', content: <DemoWrapper title="Server vs Client Components" editCode={serverVsClientEditCode}><ServerVsClientDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Server & Client Component Patterns"
                    code={`// ─ Server Component (default — no 'use client') ─
// app/products/page.tsx
import { db } from '@/lib/db'

export default async function ProductsPage({ searchParams }) {
  // Direct DB access — never exposed to client!
  const products = await db.product.findMany({
    where: { active: true },
    take: Number(searchParams.limit ?? 10),
  })
  
  return (
    <div>
      {/* Pass server data to client components as props */}
      <ProductList products={products} />
      {/* Or use server components for static parts */}
      {products.map(p => <ProductCard key={p.id} product={p} />)}
    </div>
  )
}

// ─ Client Component ─
// components/AddToCart.tsx
'use client'
import { useState } from 'react'

export function AddToCart({ productId }: { productId: string }) {
  const [added, setAdded] = useState(false)
  
  return (
    <button onClick={() => setAdded(true)}>
      {added ? '✅ Added' : 'Add to Cart'}
    </button>
  )
}

// ─ Key pattern: pass Server data into Client component ─
// ServerParent.tsx (server)
import { ClientChild } from './ClientChild'

export default async function Page() {
  const data = await fetchData() // runs on server
  return <ClientChild data={data} /> // data serialized to client
}

// ─ "Lifting" client components — passing Server components as children ─
// layout.tsx (server)
import { Modal } from './Modal' // client component
import { ServerSidebar } from './Sidebar' // server component

export default function Layout({ children }) {
  return (
    <Modal>
      <ServerSidebar /> {/* This still renders on server! */}
      {children}
    </Modal>
  )
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Rendering Strategies — SSG / SSR / ISR / CSR"
          description="Next.js automatically determines rendering strategy based on your data fetching approach. No configuration needed — just fetch differently."
          level="intermediate"
          resources={[
            { label: 'SSG', url: 'https://nextjs.org/docs/app/building-your-application/rendering/server-components#static-rendering-default', type: 'docs' },
            { label: 'ISR', url: 'https://nextjs.org/docs/app/building-your-application/data-fetching/incremental-static-regeneration', type: 'docs' },
            { label: 'Dynamic Rendering', url: 'https://nextjs.org/docs/app/building-your-application/rendering/server-components#dynamic-rendering', type: 'docs' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Visual Comparison', content: <DemoWrapper title="Rendering Strategies" editCode={renderingStrategyEditCode}><RenderingStrategyDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="Rendering Strategies in Next.js 14"
                    code={`// ─ SSG (default for static data) ─
export default async function BlogPost({ params }) {
  const post = await fetch(\`https://api.example.com/posts/\${params.slug}\`, {
    cache: 'force-cache' // default — static
  }).then(r => r.json())
  return <Article post={post} />
}

// Pre-generate paths at build time:
export async function generateStaticParams() {
  const posts = await fetch('https://api.example.com/posts').then(r => r.json())
  return posts.map(p => ({ slug: p.slug }))
}

// ─ ISR — revalidate every N seconds ─
const data = await fetch('https://api.example.com/products', {
  next: { revalidate: 60 } // revalidate every 60 seconds
})

// On-demand revalidation:
// In a route handler or server action:
import { revalidatePath, revalidateTag } from 'next/cache'
revalidatePath('/products')
revalidateTag('products') // tag-based revalidation

// ─ SSR — fresh on every request ─
const data = await fetch('https://api.example.com/user/me', {
  cache: 'no-store' // SSR
})

// Or access request-specific data (triggers dynamic rendering):
import { cookies, headers } from 'next/headers'
import { unstable_noStore as noStore } from 'next/cache'

export default async function Page() {
  noStore() // explicitly opt out of caching
  const session = cookies().get('session')
  const userAgent = headers().get('user-agent')
  // ...
}

// ─ CSR — client component with TanStack Query ─
'use client'
export function Dashboard() {
  const { data } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => fetch('/api/dashboard').then(r => r.json()),
  })
  return <Stats data={data} />
}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Layouts, Templates & Nested Routing"
          description="Layouts persist across navigations (state preserved). Templates re-mount. Parallel routes enable simultaneous UI segments on one page."
          level="intermediate"
          resources={[
            { label: 'Layouts', url: 'https://nextjs.org/docs/app/building-your-application/routing/layouts-and-templates', type: 'docs' },
            { label: 'Parallel Routes', url: 'https://nextjs.org/docs/app/building-your-application/routing/parallel-routes', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Layouts & Advanced Routing"
            code={`// ─ Root Layout (required) ─
// app/layout.tsx
export const metadata = {
  title: { default: 'MyApp', template: '%s | MyApp' },
  description: 'My awesome app',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}

// ─ Nested Layout ─
// app/dashboard/layout.tsx
export default function DashboardLayout({ children, params }) {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1">{children}</div>
    </div>
  )
}

// ─ Parallel Routes ─
// app/dashboard/layout.tsx
export default function Layout({
  children,
  team,         // @team slot → app/dashboard/@team/page.tsx
  analytics,    // @analytics slot → app/dashboard/@analytics/page.tsx
}) {
  return (
    <div>
      {children}
      <div className="grid grid-cols-2">
        {team}
        {analytics}
      </div>
    </div>
  )
}

// ─ Intercepting Routes (modal pattern) ─
// app/@modal/(.)products/[id]/page.tsx  ← intercepts /products/[id]
// Only renders as modal when navigated from within app
// Full page on direct URL access`}
          />
        </ConceptCard>

        <ConceptCard
          title="Server Actions — Write Operations from Components"
          description="Server Actions are async functions that run on the server. Call them directly from forms or event handlers. No API route needed."
          level="advanced"
          resources={[
            { label: 'Server Actions', url: 'https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations', type: 'docs' },
            { label: 'Forms & Mutations', url: 'https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations#forms', type: 'article' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Server Actions — Forms without API routes"
            code={`// ─ Server Action in Server Component ─
// app/actions.ts
'use server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const schema = z.object({ title: z.string().min(1), content: z.string().min(10) })

export async function createPost(prevState: any, formData: FormData) {
  const result = schema.safeParse({
    title: formData.get('title'),
    content: formData.get('content'),
  })
  
  if (!result.success) {
    return { error: result.error.flatten().fieldErrors }
  }
  
  await db.post.create({ data: result.data })
  revalidatePath('/posts')
  // redirect('/posts') // or redirect
}

// ─ Usage in Server Component ─
// app/posts/new/page.tsx
import { createPost } from '../actions'
import { useActionState } from 'react' // React 19

export default function NewPostPage() {
  // Progressive enhancement — works without JS!
  return (
    <form action={createPost}>
      <input name="title" required />
      <textarea name="content" required />
      <button type="submit">Create Post</button>
    </form>
  )
}

// ─ useActionState for loading/error states ─
'use client'
import { useActionState } from 'react'
import { createPost } from '../actions'

export function PostForm() {
  const [state, formAction, isPending] = useActionState(createPost, null)
  
  return (
    <form action={formAction}>
      {state?.error?.title && <p className="text-red-500">{state.error.title}</p>}
      <input name="title" />
      <button disabled={isPending}>
        {isPending ? 'Saving...' : 'Save'}
      </button>
    </form>
  )
}

// ─ Event handler style ─
'use client'
async function handleClick() {
  'use server' // inline server action
  await db.delete(...)
  revalidatePath('/')
}`}
          />
        </ConceptCard>

        <ConceptCard
          title="Route Handlers, Middleware & Next.js APIs"
          description="Route Handlers replace the pages/api directory. Middleware runs at the Edge before requests. Built-in Image, Font, and Script optimization."
          level="advanced"
          resources={[
            { label: 'Route Handlers', url: 'https://nextjs.org/docs/app/building-your-application/routing/route-handlers', type: 'docs' },
            { label: 'Middleware', url: 'https://nextjs.org/docs/app/building-your-application/routing/middleware', type: 'docs' },
            { label: 'Image Optimization', url: 'https://nextjs.org/docs/app/building-your-application/optimizing/images', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Route Handlers, Middleware & Optimizations"
            code={`// ─ Route Handler — app/api/posts/route.ts ─
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const page = Number(searchParams.get('page') ?? 1)
  
  const posts = await db.post.findMany({ skip: (page - 1) * 10, take: 10 })
  return NextResponse.json(posts)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const post = await db.post.create({ data: body })
  return NextResponse.json(post, { status: 201 })
}

// Dynamic route: app/api/posts/[id]/route.ts
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  await db.post.delete({ where: { id: params.id } })
  return new NextResponse(null, { status: 204 })
}

// ─ Middleware — middleware.ts (root of project) ─
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(req: NextRequest) {
  const token = await getToken({ req })
  
  if (!token && req.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  
  // Add custom headers
  const response = NextResponse.next()
  response.headers.set('x-pathname', req.nextUrl.pathname)
  return response
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*'],
}

// ─ Image optimization ─
import Image from 'next/image'
<Image
  src="/hero.jpg"     // or remote URL
  alt="Hero"
  width={800}
  height={400}
  priority            // LCP image
  placeholder="blur"  // blur-up loading
  sizes="(max-width: 768px) 100vw, 50vw"
/>

// ─ Font optimization ─
import { Inter, JetBrains_Mono } from 'next/font/google'
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

// ─ Metadata API ─
export async function generateMetadata({ params }): Promise<Metadata> {
  const post = await fetchPost(params.slug)
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { title: post.title, images: [post.image] },
  }
}`}
          />
        </ConceptCard>
      </div>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">▲ Next.js Resources</h3>
        <ResourceLinks links={[
          { label: 'Next.js Official Docs', url: 'https://nextjs.org/docs', type: 'docs' },
          { label: 'Next.js Interactive Learn', url: 'https://nextjs.org/learn', type: 'playground' },
          { label: 'App Router Playground (StackBlitz)', url: 'https://stackblitz.com/fork/github/vercel/next.js/tree/canary/examples/hello-world', type: 'playground' },
          { label: 'Next.js Examples', url: 'https://github.com/vercel/next.js/tree/canary/examples', type: 'github' },
          { label: 'App Router deep dive — Lee Robinson', url: 'https://www.youtube.com/watch?v=DrxiNfbr63s', type: 'video' },
          { label: 'Server Components RFC', url: 'https://react.dev/blog/2020/12/21/data-fetching-with-react-server-components', type: 'article' },
          { label: 'Josh W Comeau — Next.js mental models', url: 'https://www.joshwcomeau.com/react/server-components/', type: 'article' },
        ]} />
      </div>
    </PageWrapper>
  )
}
