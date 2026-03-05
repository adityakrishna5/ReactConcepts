'use client'

import { useState, useCallback } from 'react'
import {
  useQuery, useMutation, useInfiniteQuery, useQueryClient,
  QueryClient, QueryClientProvider,
} from '@tanstack/react-query'
import { PageWrapper, SectionHeader, ConceptCard, CodeBlock, DemoWrapper, InfoBox, WarningBox, Tabs, ResourceLinks } from '@/components/ui'
import { RefreshCw, Plus, Trash2, Check, X, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

// ─── Types & API utils ────────────────────────────────────────────────────────
interface Post { id: number; title: string; body: string; userId: number }
interface Todo { id: number; title: string; completed: boolean; userId: number }

const API = 'https://jsonplaceholder.typicode.com'

async function fetchPosts(page = 1): Promise<Post[]> {
  const res = await fetch(`${API}/posts?_page=${page}&_limit=5`)
  if (!res.ok) throw new Error('Failed to fetch posts')
  return res.json()
}

async function fetchUser(id: number) {
  const res = await fetch(`${API}/users/${id}`)
  if (!res.ok) throw new Error('User not found')
  return res.json()
}

async function createPost(data: Partial<Post>): Promise<Post> {
  const res = await fetch(`${API}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Create failed')
  return res.json()
}

async function deletePost(id: number): Promise<void> {
  await fetch(`${API}/posts/${id}`, { method: 'DELETE' })
}

// ─── useQuery Demo ────────────────────────────────────────────────────────────
function UseQueryDemo() {
  const [userId, setUserId] = useState(1)
  const queryClient = useQueryClient()

  const { data, isLoading, isError, error, isFetching, dataUpdatedAt } = useQuery({
    queryKey: ['posts', userId],       // unique key — determines caching
    queryFn: () => fetchPosts(userId),
    staleTime: 30_000,                 // data fresh for 30s
    gcTime: 5 * 60_000,               // keep in cache 5min after unused
    retry: 2,
    refetchOnWindowFocus: true,
  })

  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
    enabled: userId > 0,             // conditional query
  })

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Page:</span>
          {[1, 2, 3].map(p => (
            <button
              key={p}
              onClick={() => setUserId(p)}
              className={`text-xs px-2 py-1 rounded transition-colors ${userId === p ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
            >
              {p}
            </button>
          ))}
          {isFetching && <Loader2 className="w-3.5 h-3.5 text-red-400 animate-spin" />}
        </div>
        <button
          onClick={() => queryClient.invalidateQueries({ queryKey: ['posts'] })}
          className="text-xs text-gray-500 hover:text-gray-400 flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" /> Refetch
        </button>
      </div>
      {isLoading && <div className="flex items-center gap-2 text-sm text-gray-400"><Loader2 className="w-4 h-4 animate-spin" /> Loading...</div>}
      {isError && <p className="text-red-400 text-xs">Error: {(error as Error).message}</p>}
      {user && <p className="text-xs text-gray-400">User: <span className="text-white">{user.name}</span></p>}
      <div className="space-y-2">
        {data?.map(post => (
          <div key={post.id} className="bg-gray-800 rounded-lg px-3 py-2">
            <p className="text-sm text-white font-medium truncate">{post.title}</p>
            <p className="text-xs text-gray-500 truncate mt-0.5">{post.body}</p>
          </div>
        ))}
      </div>
      {dataUpdatedAt > 0 && (
        <p className="text-xs text-gray-600">Updated: {new Date(dataUpdatedAt).toLocaleTimeString()}</p>
      )}
    </div>
  )
}

// ─── useMutation Demo ──────────────────────────────────────────────────────────
function UseMutationDemo() {
  const queryClient = useQueryClient()
  const [title, setTitle] = useState('')
  const [localPosts, setLocalPosts] = useState<Post[]>([])

  // Create mutation
  const createMutation = useMutation({
    mutationFn: createPost,
    onMutate: async (newPost) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['posts'] })
      const optimistic: Post = { id: Date.now(), ...newPost, body: '', userId: 1 } as Post
      setLocalPosts(p => [optimistic, ...p])
      return { optimistic }
    },
    onSuccess: (data, _, context) => {
      // Replace optimistic with real data
      setLocalPosts(p => p.map(post => post.id === context?.optimistic.id ? data : post))
      setTitle('')
      toast.success('Post created!')
    },
    onError: (_, __, context) => {
      setLocalPosts(p => p.filter(post => post.id !== context?.optimistic.id))
      toast.error('Failed to create post')
    },
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: deletePost,
    onSuccess: (_, id) => {
      setLocalPosts(p => p.filter(post => post.id !== id))
      toast.success('Post deleted!')
    },
  })

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Post title..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-red-500"
        />
        <button
          onClick={() => createMutation.mutate({ title, userId: 1 })}
          disabled={!title || createMutation.isPending}
          className="flex items-center gap-1 text-sm bg-red-600/20 text-red-400 border border-red-800/50 px-3 py-1.5 rounded hover:bg-red-600/30 disabled:opacity-50"
        >
          {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Create
        </button>
      </div>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {localPosts.map(post => (
          <div key={post.id} className="flex items-center justify-between bg-gray-800 rounded-lg px-3 py-2">
            <p className="text-sm text-white truncate flex-1">{post.title}</p>
            <button
              onClick={() => deleteMutation.mutate(post.id)}
              disabled={deleteMutation.isPending}
              className="text-gray-600 hover:text-red-400 ml-2 flex-shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        {localPosts.length === 0 && <p className="text-xs text-gray-600 text-center py-4">No posts yet. Create one!</p>}
      </div>
    </div>
  )
}

// ─── Infinite Query Demo ──────────────────────────────────────────────────────
function InfiniteQueryDemo() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteQuery({
    queryKey: ['infinite-posts'],
    queryFn: ({ pageParam }) => fetchPosts(pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === 5 ? allPages.length + 1 : undefined,
  })

  const allPosts = data?.pages.flatMap(page => page) ?? []

  return (
    <div className="space-y-2">
      {isLoading && <p className="text-sm text-gray-400">Loading...</p>}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {allPosts.map(post => (
          <div key={post.id} className="bg-gray-800 rounded-lg px-3 py-2">
            <p className="text-xs text-gray-400 font-mono">#{post.id}</p>
            <p className="text-sm text-white truncate">{post.title}</p>
          </div>
        ))}
      </div>
      {hasNextPage && (
        <button
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
          className="w-full text-sm text-red-400 bg-red-600/10 border border-red-800/30 rounded-lg py-2 hover:bg-red-600/20 disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isFetchingNextPage && <Loader2 className="w-4 h-4 animate-spin" />}
          Load More ({allPosts.length} loaded)
        </button>
      )}
    </div>
  )
}

// ─── Edit code snippets (useEffect-based equivalents of TanStack Query) ────────

const useQueryEditCode = `// This shows the TanStack useQuery pattern using useEffect
// (The real app wraps this in QueryClient + ReactQueryDevtools)

function useQuery(queryFn, deps) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  useEffect(() => {
    setState(s => ({ ...s, loading: true, error: null }))
    queryFn()
      .then(data => setState({ data, loading: false, error: null }))
      .catch(err => setState({ data: null, loading: false, error: err.message }))
  }, deps)
  return state
}

function fetchUser(id) {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (Math.random() > 0.15) {
        resolve({ id, name: 'User #' + id, email: 'user' + id + '@example.com', role: ['Admin','Editor','Viewer'][id % 3] })
      } else {
        reject(new Error('Network error — try again'))
      }
    }, 800)
  )
}

function App() {
  const [userId, setUserId] = useState(1)
  const { data, loading, error } = useQuery(() => fetchUser(userId), [userId])

  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:12}}>
      <div style={{display:'flex',gap:8}}>
        {[1,2,3,4].map(id => (
          <button key={id} onClick={() => setUserId(id)} style={{background: userId === id ? '#2563eb' : '#374151',border:'none',borderRadius:8,color:'white',padding:'6px 14px',cursor:'pointer',fontSize:13}}>User {id}</button>
        ))}
      </div>
      {loading && <div style={{background:'#1f2937',borderRadius:8,padding:12}}><p style={{color:'#6b7280',fontSize:13,margin:0}}>Loading...</p></div>}
      {error && <div style={{background:'#450a0a',borderRadius:8,padding:12}}><p style={{color:'#f87171',fontSize:13,margin:0}}>{error}</p></div>}
      {data && (
        <div style={{background:'#1f2937',borderRadius:8,padding:12}}>
          <p style={{color:'white',fontSize:15,fontWeight:600,margin:'0 0 4px'}}>{data.name}</p>
          <p style={{color:'#9ca3af',fontSize:13,margin:0}}>{data.email}</p>
          <span style={{background:'#2563eb',color:'white',borderRadius:4,padding:'1px 8px',fontSize:11,marginTop:6,display:'inline-block'}}>{data.role}</span>
        </div>
      )}
    </div>
  )
}
render(<App />)`

const useMutationEditCode = `function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn TanStack Query', done: true },
    { id: 2, text: 'Build a React app', done: false },
  ])
  const [input, setInput] = useState('')
  const [saving, setSaving] = useState(false)

  const addTodo = () => {
    if (!input.trim()) return
    setSaving(true)
    // Optimistic update
    const newTodo = { id: Date.now(), text: input.trim(), done: false }
    setTodos(t => [...t, newTodo])
    setInput('')
    // Simulate API call
    setTimeout(() => setSaving(false), 600)
  }

  const toggle = (id) => setTodos(t => t.map(todo => todo.id === id ? { ...todo, done: !todo.done } : todo))

  return (
    <div style={{padding:16,display:'flex',flexDirection:'column',gap:12}}>
      <div style={{display:'flex',gap:8}}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTodo()}
          placeholder="New todo..."
          style={{flex:1,background:'#1f2937',border:'1px solid #374151',borderRadius:8,padding:'8px 12px',color:'white',fontSize:13}} />
        <button onClick={addTodo} disabled={saving} style={{background: saving ? '#4b5563' : '#2563eb',border:'none',borderRadius:8,color:'white',padding:'8px 16px',cursor:'pointer',fontSize:13}}>
          {saving ? 'Saving...' : 'Add'}
        </button>
      </div>
      {todos.map(todo => (
        <div key={todo.id} onClick={() => toggle(todo.id)} style={{display:'flex',alignItems:'center',gap:10,background:'#1f2937',borderRadius:8,padding:'8px 12px',cursor:'pointer'}}>
          <input type="checkbox" checked={todo.done} readOnly style={{cursor:'pointer'}} />
          <span style={{color: todo.done ? '#6b7280' : 'white',fontSize:13,textDecoration: todo.done ? 'line-through' : 'none'}}>{todo.text}</span>
        </div>
      ))}
      <p style={{color:'#6b7280',fontSize:11,margin:0}}>Optimistic UI: items appear instantly, then sync with server in the background.</p>
    </div>
  )
}
render(<App />)`

const infiniteQueryEditCode = `const PAGE_SIZE = 5

function App() {
  const [pages, setPages] = useState([
    Array.from({ length: PAGE_SIZE }, (_, i) => ({ id: i+1, name: 'Post #' + (i+1), preview: 'Lorem ipsum dolor sit amet...' }))
  ])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  const loadMore = () => {
    if (loading || !hasMore) return
    setLoading(true)
    const nextPage = pages.length
    setTimeout(() => {
      const start = nextPage * PAGE_SIZE + 1
      if (start > 20) {
        setHasMore(false)
      } else {
        setPages(p => [...p, Array.from({ length: PAGE_SIZE }, (_, i) => ({ id: start + i, name: 'Post #' + (start + i), preview: 'Suspendisse varius enim in eros...' }))])
      }
      setLoading(false)
    }, 700)
  }

  const allItems = pages.flat()

  return (
    <div style={{padding:16}}>
      <div style={{height:220,overflow:'auto',display:'flex',flexDirection:'column',gap:6}}>
        {allItems.map(item => (
          <div key={item.id} style={{background:'#1f2937',borderRadius:8,padding:'8px 12px',flexShrink:0}}>
            <p style={{color:'white',fontSize:13,fontWeight:500,margin:0}}>{item.name}</p>
            <p style={{color:'#6b7280',fontSize:12,margin:0}}>{item.preview}</p>
          </div>
        ))}
        {hasMore ? (
          <button onClick={loadMore} disabled={loading} style={{background: loading ? '#374151' : '#2563eb',border:'none',borderRadius:8,color:'white',padding:'10px',cursor:'pointer',fontSize:13,marginTop:4}}>
            {loading ? 'Loading...' : 'Load More'}
          </button>
        ) : (
          <p style={{color:'#4b5563',fontSize:12,textAlign:'center',marginTop:4}}>All {allItems.length} posts loaded</p>
        )}
      </div>
    </div>
  )
}
render(<App />)`

export default function TanStackPage() {
  return (
    <PageWrapper>
      <SectionHeader
        emoji="🔄"
        title="TanStack Query v5"
        subtitle="Server state management: caching, background updates, optimistic updates, infinite scroll"
        level="Advanced"
      />

      <InfoBox title="What is TanStack Query?">
        TanStack Query (formerly React Query) manages <strong>server state</strong> — data that lives on a server and needs
        to be fetched, cached, synchronized, and updated. It handles loading states, caching, background refetching,
        pagination, and much more automatically.
        Install: <code className="text-xs bg-gray-800 px-1 rounded">npm i @tanstack/react-query</code>
      </InfoBox>

      <div className="space-y-4">
        <ConceptCard
          title="QueryClient Setup & Provider"
          description="Wrap your app with QueryClientProvider. Configure defaults like staleTime and retry. Add ReactQueryDevtools for debugging."
          level="beginner"
          resources={[
            { label: 'TanStack Query Docs', url: 'https://tanstack.com/query/latest/docs/framework/react/overview', type: 'docs' },
            { label: 'Quick Start', url: 'https://tanstack.com/query/latest/docs/framework/react/quick-start', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="QueryClient Setup"
            code={`import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,        // 1 min — how long data is "fresh"
      gcTime: 5 * 60 * 1000,       // 5 min — how long unused data stays in cache
      retry: 2,                    // retry failed requests twice
      refetchOnWindowFocus: true,  // refetch when user returns to tab
      refetchOnReconnect: true,    // refetch when network reconnects
    },
    mutations: {
      retry: 0,
    },
  },
})

// Wrap app:
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MyApp />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}`}
          />
        </ConceptCard>

        <ConceptCard
          title="useQuery — Fetching & Caching Data"
          description="The primary hook for data fetching. Handles loading/error/success states, caching, background refetching, and deduplication automatically."
          level="beginner"
          resources={[
            { label: 'useQuery API', url: 'https://tanstack.com/query/latest/docs/framework/react/reference/useQuery', type: 'docs' },
            { label: 'Query Keys', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/query-keys', type: 'article' },
            { label: 'Query Playground', url: 'https://tanstack.com/query/latest/docs/framework/react/examples/simple', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="useQuery Demo" editCode={useQueryEditCode}><UseQueryDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useQuery — All Options"
                    code={`const {
  data,          // the fetched data (T | undefined)
  isLoading,     // true on first load with no cached data
  isFetching,    // true whenever a request is in-flight
  isError,       // true if query failed
  error,         // the Error object
  isSuccess,     // true if last query succeeded
  status,        // 'pending' | 'error' | 'success'
  refetch,       // manually trigger a refetch
  dataUpdatedAt, // timestamp of last successful update
} = useQuery({
  // ─ Query key (array — order matters!) ─
  queryKey: ['posts', { page, filter }],
  
  // ─ Query function ─
  queryFn: ({ queryKey, signal }) =>
    fetchPosts(queryKey[1], signal), // signal for abort
  
  // ─ Timing ─
  staleTime: 30_000,      // time data is considered fresh
  gcTime: 5 * 60_000,     // orphaned cache cleanup time
  
  // ─ Behavior ─
  enabled: !!userId,       // conditional: don't fetch until userId exists
  refetchInterval: 10_000, // polling every 10s
  select: (data) => data.filter(p => p.active), // transform data
  
  // ─ Placeholders & initial data ─
  placeholderData: previousData, // keepPreviousData equivalent
  initialData: () => cache.get('posts'), // SSR hydration
})

// Pattern: dependent queries
const { data: user } = useQuery({
  queryKey: ['user'],
  queryFn: fetchUser,
})

const { data: orders } = useQuery({
  queryKey: ['orders', user?.id],
  queryFn: () => fetchOrders(user!.id),
  enabled: !!user?.id, // wait for user
})`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="useMutation — Create, Update, Delete"
          description="Handle write operations with automatic loading states, error handling, and optimistic updates. Invalidate queries to trigger refetches after mutations."
          level="intermediate"
          resources={[
            { label: 'useMutation API', url: 'https://tanstack.com/query/latest/docs/framework/react/reference/useMutation', type: 'docs' },
            { label: 'Optimistic Updates', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates', type: 'article' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Mutations + Optimistic Updates" editCode={useMutationEditCode}><UseMutationDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useMutation — Full Pattern with Optimistic Updates"
                    code={`const queryClient = useQueryClient()

const mutation = useMutation({
  mutationFn: (newTodo: Partial<Todo>) => api.createTodo(newTodo),
  
  // ─ Lifecycle callbacks ─
  onMutate: async (newTodo) => {
    // 1. Cancel any outgoing refetches
    await queryClient.cancelQueries({ queryKey: ['todos'] })
    
    // 2. Snapshot previous value for rollback
    const previousTodos = queryClient.getQueryData<Todo[]>(['todos'])
    
    // 3. Optimistically update cache
    queryClient.setQueryData<Todo[]>(['todos'], (old) => [
      ...(old ?? []),
      { id: Date.now(), ...newTodo, completed: false } as Todo,
    ])
    
    return { previousTodos } // context passed to onError
  },
  
  onError: (err, newTodo, context) => {
    // Rollback on error
    queryClient.setQueryData(['todos'], context?.previousTodos)
    toast.error('Failed to create todo')
  },
  
  onSuccess: (data) => {
    // Invalidate to sync with server (or setQueryData for performance)
    queryClient.invalidateQueries({ queryKey: ['todos'] })
    toast.success('Todo created!')
  },
  
  onSettled: () => {
    // Always runs — good for cleanup
    queryClient.invalidateQueries({ queryKey: ['todos'] })
  },
})

// Usage:
mutation.mutate({ title: 'New Todo' })
mutation.mutateAsync({ title: 'New Todo' }).then(...)

// State:
mutation.isPending   // request in flight
mutation.isSuccess   // last mutation succeeded
mutation.isError     // last mutation failed
mutation.data        // result of last successful mutation`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="useInfiniteQuery — Infinite Scroll & Pagination"
          description="Fetch paginated data with automatic accumulation of pages. Perfect for infinite scroll lists, load-more buttons, and cursor-based pagination."
          level="advanced"
          resources={[
            { label: 'useInfiniteQuery API', url: 'https://tanstack.com/query/latest/docs/framework/react/reference/useInfiniteQuery', type: 'docs' },
            { label: 'Infinite Scroll Example', url: 'https://tanstack.com/query/latest/docs/framework/react/examples/infinite-scroll', type: 'playground' },
          ]}
        >
          <Tabs
            tabs={[
              { label: 'Live Demo', content: <DemoWrapper title="Infinite Query (Load More)" editCode={infiniteQueryEditCode}><InfiniteQueryDemo /></DemoWrapper> },
              {
                label: 'Code',
                content: (
                  <CodeBlock
                    language="tsx"
                    title="useInfiniteQuery — Pagination & Infinite Scroll"
                    code={`const {
  data,
  fetchNextPage,
  fetchPreviousPage,
  hasNextPage,
  hasPreviousPage,
  isFetchingNextPage,
  isLoading,
} = useInfiniteQuery({
  queryKey: ['posts'],
  queryFn: ({ pageParam }) => fetchPosts({ page: pageParam, limit: 10 }),
  
  initialPageParam: 1,
  
  // Return next page param; return undefined if no more pages
  getNextPageParam: (lastPage, allPages, lastPageParam) => {
    if (lastPage.length < 10) return undefined // less than limit = last page
    return lastPageParam + 1
  },
  
  // Cursor-based:
  // getNextPageParam: (last) => last.nextCursor ?? undefined,
})

// All pages flattened:
const allPosts = data?.pages.flatMap(page => page) ?? []

// ─ Intersection Observer for infinite scroll ─
const bottomRef = useRef<HTMLDivElement>(null)

useEffect(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage()
      }
    },
    { threshold: 1.0 }
  )
  if (bottomRef.current) observer.observe(bottomRef.current)
  return () => observer.disconnect()
}, [hasNextPage, isFetchingNextPage, fetchNextPage])

// JSX:
{allPosts.map(post => <PostCard key={post.id} post={post} />)}
<div ref={bottomRef} />
{isFetchingNextPage && <Spinner />}`}
                  />
                ),
              },
            ]}
          />
        </ConceptCard>

        <ConceptCard
          title="Advanced Patterns — Prefetching, Suspense & QueryClient"
          description="Prefetch data before navigation, use Suspense for declarative loading, manage cache directly with QueryClient for complex scenarios."
          level="expert"
          resources={[
            { label: 'Prefetching', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/prefetching', type: 'docs' },
            { label: 'Suspense Mode', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/suspense', type: 'docs' },
            { label: 'Server-Side Rendering', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/ssr', type: 'docs' },
          ]}
        >
          <CodeBlock
            language="tsx"
            title="Advanced TanStack Query Patterns"
            code={`// ─ 1. Prefetching (hover prefetch) ─
const queryClient = useQueryClient()

const prefetchUser = (id: number) =>
  queryClient.prefetchQuery({
    queryKey: ['user', id],
    queryFn: () => fetchUser(id),
    staleTime: 10_000,
  })

<Link onMouseEnter={() => prefetchUser(userId)} href={...}>...</Link>

// ─ 2. Suspense Mode ─
const { data } = useSuspenseQuery({
  queryKey: ['posts'],
  queryFn: fetchPosts,
})

// Wrap with Suspense + ErrorBoundary:
<ErrorBoundary fallback={<Error />}>
  <Suspense fallback={<Loading />}>
    <PostsList /> {/* data is always defined here */}
  </Suspense>
</ErrorBoundary>

// ─ 3. Query cancellation ─
queryFn: async ({ signal }) => {
  const response = await fetch(url, { signal })
  return response.json()
}

// ─ 4. Deduplication — automatic! ─
// Multiple components calling same queryKey share ONE network request

// ─ 5. Server-Side Rendering (Next.js App Router) ─
// server component:
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'

export default async function Page() {
  const queryClient = new QueryClient()
  await queryClient.prefetchQuery({ queryKey: ['posts'], queryFn: fetchPosts })
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PostsList />
    </HydrationBoundary>
  )
}`}
          />
        </ConceptCard>
      </div>

      <div className="mt-10 p-6 bg-gray-900 border border-gray-800 rounded-xl">
        <h3 className="text-white font-bold mb-4">🔄 TanStack Query Resources</h3>
        <ResourceLinks links={[
          { label: 'TanStack Query Docs', url: 'https://tanstack.com/query/latest', type: 'docs' },
          { label: 'TanStack Query Playground', url: 'https://tanstack.com/query/latest/docs/framework/react/examples/simple', type: 'playground' },
          { label: 'Query Key Factory Pattern', url: 'https://tkdodo.eu/blog/effective-react-query-keys', type: 'article' },
          { label: 'TkDodo\'s React Query Blog', url: 'https://tkdodo.eu/blog/practical-react-query', type: 'article' },
          { label: 'TanStack Query Devtools Setup', url: 'https://tanstack.com/query/latest/docs/framework/react/devtools', type: 'docs' },
          { label: 'GitHub (39k+ ⭐)', url: 'https://github.com/TanStack/query', type: 'github' },
          { label: 'StackBlitz Demo', url: 'https://stackblitz.com/edit/react-query-demo', type: 'playground' },
        ]} />
      </div>
    </PageWrapper>
  )
}
