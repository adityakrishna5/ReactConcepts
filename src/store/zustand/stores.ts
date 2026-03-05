/**
 * ZUSTAND STORES — Demonstrates various Zustand patterns
 * 
 * Zustand is a small, fast, and scalable state management library.
 * Key benefits vs Redux: no boilerplate, no providers, no actions/reducers.
 */
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { subscribeWithSelector } from 'zustand/middleware'

// ─── 1. Simple Counter Store ──────────────────────────────────────────────────
interface CounterStore {
  count: number
  increment: () => void
  decrement: () => void
  reset: () => void
  incrementBy: (n: number) => void
}

export const useCounterStore = create<CounterStore>()((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
  incrementBy: (n) => set((state) => ({ count: state.count + n })),
}))

// ─── 2. Persisted Store (survives page refresh) ───────────────────────────────
interface UserPrefsStore {
  theme: 'dark' | 'light'
  language: string
  notifications: boolean
  toggleTheme: () => void
  setLanguage: (lang: string) => void
  toggleNotifications: () => void
}

export const useUserPrefsStore = create<UserPrefsStore>()(
  persist(
    (set) => ({
      theme: 'dark',
      language: 'en',
      notifications: true,
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setLanguage: (lang) => set({ language: lang }),
      toggleNotifications: () => set((s) => ({ notifications: !s.notifications })),
    }),
    {
      name: 'user-prefs', // localStorage key
      storage: createJSONStorage(() => localStorage),
    }
  )
)

// ─── 3. Immer Store (mutable syntax for complex state) ────────────────────────
interface Note {
  id: string
  title: string
  body: string
  tags: string[]
  pinned: boolean
}

interface NotesStore {
  notes: Note[]
  activeNoteId: string | null
  addNote: (title: string, body: string) => void
  updateNote: (id: string, updates: Partial<Pick<Note, 'title' | 'body' | 'tags'>>) => void
  deleteNote: (id: string) => void
  togglePin: (id: string) => void
  setActive: (id: string | null) => void
  addTag: (id: string, tag: string) => void
  removeTag: (id: string, tag: string) => void
}

export const useNotesStore = create<NotesStore>()(
  immer((set) => ({
    notes: [
      { id: '1', title: 'Zustand is great', body: 'No boilerplate needed!', tags: ['react'], pinned: true },
      { id: '2', title: 'Immer middleware', body: 'Write mutable code, get immutable updates.', tags: ['zustand', 'immer'], pinned: false },
    ],
    activeNoteId: null,
    addNote: (title, body) =>
      set((state) => {
        state.notes.unshift({ id: Date.now().toString(), title, body, tags: [], pinned: false })
      }),
    updateNote: (id, updates) =>
      set((state) => {
        const note = state.notes.find((n) => n.id === id)
        if (note) Object.assign(note, updates)
      }),
    deleteNote: (id) =>
      set((state) => {
        state.notes = state.notes.filter((n) => n.id !== id)
      }),
    togglePin: (id) =>
      set((state) => {
        const note = state.notes.find((n) => n.id === id)
        if (note) note.pinned = !note.pinned
      }),
    setActive: (id) => set((state) => { state.activeNoteId = id }),
    addTag: (id, tag) =>
      set((state) => {
        const note = state.notes.find((n) => n.id === id)
        if (note && !note.tags.includes(tag)) note.tags.push(tag)
      }),
    removeTag: (id, tag) =>
      set((state) => {
        const note = state.notes.find((n) => n.id === id)
        if (note) note.tags = note.tags.filter((t) => t !== tag)
      }),
  }))
)

// ─── 4. Store with subscribeWithSelector (for reactive subscriptions) ─────────
interface TimerStore {
  seconds: number
  running: boolean
  start: () => void
  stop: () => void
  reset: () => void
  tick: () => void
}

export const useTimerStore = create<TimerStore>()(
  subscribeWithSelector((set) => ({
    seconds: 0,
    running: false,
    start: () => set({ running: true }),
    stop: () => set({ running: false }),
    reset: () => set({ seconds: 0, running: false }),
    tick: () => set((s) => ({ seconds: s.seconds + 1 })),
  }))
)

// ─── 5. Slice Pattern (splitting large stores) ────────────────────────────────
// This composes multiple "slices" into one store
interface BearSlice  { bears: number; addBear: () => void }
interface FishSlice  { fish: number; addFish: () => void; eatFish: () => void }
type WildlifeStore   = BearSlice & FishSlice

const createBearSlice = (set: (fn: (s: WildlifeStore) => Partial<WildlifeStore>) => void): BearSlice => ({
  bears: 0,
  addBear: () => set((s) => ({ bears: s.bears + 1 })),
})

const createFishSlice = (set: (fn: (s: WildlifeStore) => Partial<WildlifeStore>) => void): FishSlice => ({
  fish: 10,
  addFish: () => set((s) => ({ fish: s.fish + 1 })),
  eatFish: () => set((s) => ({ fish: Math.max(0, s.fish - 1) })),
})

export const useWildlifeStore = create<WildlifeStore>()((set, get, api) => ({
  ...createBearSlice(set),
  ...createFishSlice(set),
}))
