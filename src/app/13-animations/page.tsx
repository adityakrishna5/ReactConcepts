'use client'

import { useState, useRef } from 'react'
import {
  motion,
  AnimatePresence,
  useAnimation,
  useMotionValue,
  useTransform,
  useDragControls,
  type Variants,
} from 'framer-motion'
import { DemoWrapper } from '@/components/ui'

// ─── Demo 1: Basic Animations ────────────────────────────────────────────────

function BasicAnimationDemo() {
  const [visible, setVisible] = useState(true)
  const [shape, setShape] = useState<'circle' | 'square' | 'pill'>('circle')

  const shapes = {
    circle: { borderRadius: '50%',  width: 80, height: 80  },
    square: { borderRadius: '8px',  width: 80, height: 80  },
    pill:   { borderRadius: '40px', width: 160, height: 60 },
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">
        The <code className="text-violet-400">motion</code> component accepts{' '}
        <code>initial</code>, <code>animate</code>, and <code>transition</code> props.
        Framer Motion interpolates between states automatically.
      </p>

      <div className="grid grid-cols-2 gap-6">
        {/* Toggle visibility */}
        <div>
          <p className="text-xs text-gray-400 mb-2">mount/unmount with AnimatePresence</p>
          <div className="bg-gray-900 rounded-lg p-4 flex flex-col items-center gap-3 min-h-[120px] justify-center">
            <AnimatePresence>
              {visible && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5, y: -20 }}
                  animate={{ opacity: 1, scale: 1,   y: 0    }}
                  exit={  { opacity: 0, scale: 0.5, y: 20   }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl"
                />
              )}
            </AnimatePresence>
            <button onClick={() => setVisible(v => !v)}
              className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg">
              {visible ? 'Hide' : 'Show'}
            </button>
          </div>
          <pre className="text-xs text-green-300 mt-2 bg-gray-900/80 rounded p-2 whitespace-pre-wrap">{`<AnimatePresence>
  {visible && (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1   }}
      exit={  { opacity: 0, scale: 0.5 }}
    />
  )}
</AnimatePresence>`}</pre>
        </div>

        {/* Shape morph */}
        <div>
          <p className="text-xs text-gray-400 mb-2">layout animation — shape morphing</p>
          <div className="bg-gray-900 rounded-lg p-4 flex flex-col items-center gap-3 min-h-[120px] justify-center">
            <motion.div
              animate={shapes[shape]}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              className="bg-gradient-to-br from-pink-500 to-violet-600"
            />
            <div className="flex gap-2">
              {(['circle', 'square', 'pill'] as const).map(s => (
                <button key={s} onClick={() => setShape(s)}
                  className={`text-xs px-2 py-1 rounded ${shape === s
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <pre className="text-xs text-green-300 mt-2 bg-gray-900/80 rounded p-2 whitespace-pre-wrap">{`// animate any CSS-animatable value
<motion.div
  animate={{
    borderRadius: '50%',
    width: 80,
    height: 80,
  }}
  transition={{ type: 'spring' }}
/>`}</pre>
        </div>
      </div>
    </div>
  )
}

// ─── Demo 2: Variants ────────────────────────────────────────────────────────

const containerVariants: Variants = {
  hidden:  { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
  exit:    { opacity: 0, transition: { staggerChildren: 0.05, staggerDirection: -1 } },
}

const itemVariants: Variants = {
  hidden:  { opacity: 0, x: -20, scale: 0.9 },
  visible: { opacity: 1, x: 0,   scale: 1   },
  exit:    { opacity: 0, x: 20,  scale: 0.9 },
}

const items = ['React', 'TypeScript', 'Framer Motion', 'Next.js', 'Tailwind CSS', 'Zod']

function VariantsDemo() {
  const [show, setShow] = useState(true)

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">
        <strong className="text-white">Variants</strong> define named animation states.
        Parent variants propagate to children — enabling stagger, cascade, and
        coordinated list animations with minimal props.
      </p>

      <div className="bg-gray-900 rounded-lg p-4 min-h-[180px]">
        <AnimatePresence mode="wait">
          {show && (
            <motion.ul
              key="list"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-2">
              {items.map(item => (
                <motion.li key={item} variants={itemVariants}
                  className="flex items-center gap-2 bg-gray-800/60 rounded-lg px-3 py-2 text-sm text-gray-200">
                  <span className="w-2 h-2 rounded-full bg-violet-500" />
                  {item}
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <button onClick={() => setShow(v => !v)}
        className="bg-violet-600/20 hover:bg-violet-600/40 text-violet-400 border border-violet-700/50
                   px-4 py-2 rounded-lg text-sm transition-colors">
        {show ? 'Animate Out' : 'Animate In'}
      </button>

      <pre className="text-xs text-green-300 bg-gray-900/80 rounded-lg p-3 whitespace-pre-wrap overflow-auto">{`const containerVariants = {
  hidden:  { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }, // 🎯 key
  },
}
const itemVariants = {
  hidden:  { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0   },
}

// Variants propagate — children don't need initial/animate!
<motion.ul variants={containerVariants}
           initial="hidden" animate="visible">
  {items.map(i => (
    <motion.li key={i} variants={itemVariants} />
  ))}
</motion.ul>`}</pre>
    </div>
  )
}

// ─── Demo 3: Gestures ────────────────────────────────────────────────────────

function GesturesDemo() {
  const [dragState, setDragState] = useState('idle')
  const dragControls = useDragControls()
  const constraintsRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const background = useTransform(x, [-100, 0, 100], ['#ef4444', '#6d28d9', '#22c55e'])

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">
        Framer Motion makes gestures declarative. <code className="text-violet-400">drag</code>,
        <code className="text-violet-400"> whileHover</code>,
        <code className="text-violet-400"> whileTap</code>, and{' '}
        <code className="text-violet-400">whileDrag</code> work without event handlers.
      </p>

      <div className="grid grid-cols-3 gap-4">
        {/* Hover + tap */}
        <div className="text-center">
          <p className="text-xs text-gray-400 mb-3">whileHover + whileTap</p>
          <div className="flex justify-center">
            <motion.button
              whileHover={{ scale: 1.1, boxShadow: '0 10px 30px rgba(139,92,246,0.4)' }}
              whileTap={{ scale: 0.95 }}
              className="bg-violet-600 text-white px-6 py-3 rounded-xl font-medium text-sm">
              Hover &amp; tap me!
            </motion.button>
          </div>
        </div>

        {/* Drag */}
        <div className="text-center">
          <p className="text-xs text-gray-400 mb-3">drag with constraints</p>
          <div ref={constraintsRef} className="bg-gray-800 rounded-xl h-24 relative overflow-hidden flex items-center justify-center">
            <motion.div
              drag
              dragConstraints={constraintsRef}
              dragElastic={0.2}
              whileDrag={{ scale: 1.2 }}
              onDragStart={() => setDragState('dragging')}
              onDragEnd={() => setDragState('idle')}
              className={`w-10 h-10 rounded-full cursor-grab active:cursor-grabbing
                ${dragState === 'dragging' ? 'bg-green-500' : 'bg-violet-500'}`}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">{dragState === 'dragging' ? '🟢 dragging' : '⚪ idle'}</p>
        </div>

        {/* useMotionValue + useTransform */}
        <div className="text-center">
          <p className="text-xs text-gray-400 mb-3">useMotionValue + useTransform</p>
          <div className="flex justify-center items-center h-24">
            <motion.div
              drag="x"
              style={{ x, background }}
              dragConstraints={{ left: -100, right: 100 }}
              className="w-14 h-14 rounded-xl cursor-grab active:cursor-grabbing"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">Color transforms with x position</p>
        </div>
      </div>

      <pre className="text-xs text-green-300 bg-gray-900/80 rounded-lg p-3 whitespace-pre-wrap overflow-auto">{`// useMotionValue + useTransform
const x = useMotionValue(0)
const opacity = useTransform(x, [-100, 0, 100], [0, 1, 0])
const color   = useTransform(x, [-100, 0, 100], ['red', 'purple', 'green'])

<motion.div
  drag="x"
  style={{ x, opacity, backgroundColor: color }}
  dragConstraints={{ left: -100, right: 100 }}
/>`}</pre>
    </div>
  )
}

// ─── Demo 4: Layout Animations ───────────────────────────────────────────────

type Tab = { id: string; label: string }
const tabs: Tab[] = [
  { id: 'home',     label: '🏠 Home'     },
  { id: 'search',   label: '🔍 Search'   },
  { id: 'profile',  label: '👤 Profile'  },
  { id: 'settings', label: '⚙️ Settings' },
]

function LayoutDemo() {
  const [activeTab, setActiveTab] = useState('home')
  const [expanded, setExpanded] = useState<string[]>([])

  const toggle = (id: string) =>
    setExpanded(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const cards = ['Card Alpha', 'Card Beta', 'Card Gamma']

  return (
    <div className="space-y-6">
      <p className="text-sm text-gray-400">
        The <code className="text-violet-400">layout</code> prop enables automatic layout
        animations — any CSS change (flex, grid, size, position) animates smoothly.
        <code className="text-violet-400"> layoutId</code> connects elements across renders.
      </p>

      {/* Tab bar with shared layout indicator */}
      <div>
        <p className="text-xs text-gray-400 mb-2">Tab indicator — layoutId</p>
        <div className="flex bg-gray-900 rounded-xl p-1 gap-1">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="relative flex-1 py-2 text-xs font-medium rounded-lg text-center transition-colors"
              style={{ color: activeTab === tab.id ? 'white' : '#9ca3af' }}>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute inset-0 bg-violet-600 rounded-lg"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Accordion */}
      <div>
        <p className="text-xs text-gray-400 mb-2">Accordion — layout animation</p>
        <div className="space-y-2">
          {cards.map(card => (
            <motion.div key={card} layout
              className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden cursor-pointer"
              onClick={() => toggle(card)}>
              <motion.div layout className="flex items-center justify-between px-4 py-3">
                <span className="text-sm font-medium text-gray-200">{card}</span>
                <motion.span
                  animate={{ rotate: expanded.includes(card) ? 180 : 0 }}
                  className="text-gray-400 text-xs">▼</motion.span>
              </motion.div>
              <AnimatePresence>
                {expanded.includes(card) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}>
                    <div className="px-4 pb-4 text-xs text-gray-400">
                      Expanded content for {card}. layout prop on parent ensures
                      the card resizes smoothly as this content appears/disappears.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Demo 5: useAnimation ────────────────────────────────────────────────────

function UseAnimationDemo() {
  const controls = useAnimation()
  const [sequence, setSequence] = useState<string[]>([])

  async function runSequence() {
    setSequence([])
    setSequence(['Starting…'])
    await controls.start({ x: 100, transition: { duration: 0.4 } })
    setSequence(p => [...p, '→ moved right'])
    await controls.start({ rotate: 180, scale: 1.5, transition: { duration: 0.4 } })
    setSequence(p => [...p, '↻ rotated + scaled'])
    await controls.start({ backgroundColor: '#22c55e', transition: { duration: 0.3 } })
    setSequence(p => [...p, '🟢 color changed'])
    await controls.start({ x: 0, rotate: 0, scale: 1, backgroundColor: '#7c3aed', transition: { duration: 0.5, type: 'spring' } })
    setSequence(p => [...p, '← back to start'])
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400">
        <code className="text-violet-400">useAnimation</code> gives you an imperative
        handle to trigger animations programmatically — useful for sequenced, conditional,
        or externally-triggered animations.
      </p>

      <div className="bg-gray-900 rounded-xl p-6 flex items-center gap-8">
        <div className="flex-1">
          <div className="h-24 flex items-center">
            <motion.div
              animate={controls}
              initial={{ x: 0, rotate: 0, scale: 1, backgroundColor: '#7c3aed' }}
              className="w-14 h-14 rounded-xl"
            />
          </div>
        </div>
        <div className="flex-1 space-y-2">
          {sequence.map((s, i) => (
            <motion.p key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
              className="text-xs text-gray-400 font-mono">{s}</motion.p>
          ))}
        </div>
      </div>

      <button onClick={runSequence}
        className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2 rounded-lg text-sm">
        Run Animation Sequence
      </button>

      <pre className="text-xs text-green-300 bg-gray-900/80 rounded-lg p-3 whitespace-pre-wrap">{`const controls = useAnimation()

// Await each step in sequence
await controls.start({ x: 100 })
await controls.start({ rotate: 180 })
await controls.start({ scale: 2 })
controls.stop()  // stop at any time

// Also: start with custom transition per-call
await controls.start({
  opacity: 1,
  transition: { duration: 0.5, ease: 'easeOut' },
})`}</pre>
    </div>
  )
}

// ─── Edit code strings (CSS animations — framer-motion isn't in sandbox scope) ─

const basicAnimationsEditCode = `
// CSS keyframe animations — the foundation of what framer-motion does under the hood

function App() {
  const [visible, setVisible] = useState(true)
  const [animClass, setAnimClass] = useState('fade-in')

  const triggerAnim = (cls) => {
    setAnimClass('')
    setTimeout(() => setAnimClass(cls), 10) // reset then re-apply
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <style>{\`
        @keyframes fadeIn    { from { opacity:0; transform:scale(.8) }  to { opacity:1; transform:scale(1) } }
        @keyframes slideUp   { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }
        @keyframes bounceIn  { 0%{transform:scale(.3)} 50%{transform:scale(1.05)} 70%{transform:scale(.9)} 100%{transform:scale(1)} }
        @keyframes spin      { to { transform:rotate(360deg) } }
        .fade-in    { animation: fadeIn   .4s ease both }
        .slide-up   { animation: slideUp  .4s ease both }
        .bounce-in  { animation: bounceIn .6s ease both }
        .spin       { animation: spin     1s linear infinite }
      \`}</style>
      <h3 style={{ color: '#a78bfa', marginBottom: 12 }}>Basic Animations</h3>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {[['fade-in','Fade In'],['slide-up','Slide Up'],['bounce-in','Bounce'],['spin','Spin']].map(([cls,label]) => (
          <button key={cls} onClick={() => triggerAnim(cls)}
            style={{ background: '#4c1d95', color: '#c4b5fd', border: '1px solid #6d28d9', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12 }}>
            ▶ {label}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 100, background: '#1e1b4b', borderRadius: 10 }}>
        {animClass && (
          <div className={animClass}
            style={{ width: 60, height: 60, background: 'linear-gradient(135deg,#7c3aed,#ec4899)', borderRadius: 12 }} />
        )}
      </div>
      <p style={{ fontSize: 11, color: '#6d28d9', marginTop: 8, textAlign: 'center' }}>
        framer-motion wraps these CSS primitives with a declarative API
      </p>
    </div>
  )
}
render(<App />)
`

const variantsEditCode = `
// Variants = named animation states + cascading to children
// CSS equivalent: staggered list with animation-delay

function App() {
  const [show, setShow] = useState(true)
  const items = ['React', 'TypeScript', 'Framer Motion', 'Next.js', 'Tailwind CSS']

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <style>{\`
        @keyframes slideInLeft { from { opacity:0; transform:translateX(-24px) scale(.9) } to { opacity:1; transform:translateX(0) scale(1) } }
        @keyframes slideOutRight { from { opacity:1; transform:translateX(0) } to { opacity:0; transform:translateX(32px) } }
        .item-enter { animation: slideInLeft .35s ease both }
        .item-exit  { animation: slideOutRight .25s ease both forwards }
      \`}</style>
      <h3 style={{ color: '#a78bfa', marginBottom: 12 }}>Variants & Stagger</h3>
      <div style={{ background: '#1e1b4b', borderRadius: 10, padding: 12, minHeight: 160, marginBottom: 12 }}>
        {show && items.map((item, i) => (
          <div key={item} className="item-enter"
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(109,40,217,.2)', borderRadius: 8, padding: '6px 10px', marginBottom: 6, animationDelay: \`\${i * 80}ms\` }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#7c3aed', flexShrink: 0 }} />
            <span style={{ fontSize: 13 }}>{item}</span>
          </div>
        ))}
      </div>
      <button onClick={() => setShow(v => !v)}
        style={{ background: 'rgba(124,58,237,.2)', color: '#a78bfa', border: '1px solid #6d28d9', borderRadius: 8, padding: '6px 14px', cursor: 'pointer' }}>
        {show ? 'Hide List' : 'Show List'}
      </button>
      <p style={{ fontSize: 11, color: '#6d28d9', marginTop: 8 }}>
        framer-motion's staggerChildren coordinates these delays automatically with variants
      </p>
    </div>
  )
}
render(<App />)
`

const gesturesEditCode = `
// Gesture animations — hover, click, drag with CSS + pointer events

function App() {
  const [drag, setDrag] = useState({ x: 0, active: false })
  const startX = useRef(0)

  const onMouseDown = (e) => {
    startX.current = e.clientX - drag.x
    setDrag(d => ({ ...d, active: true }))
  }
  const onMouseMove = (e) => {
    if (!drag.active) return
    const newX = Math.max(-80, Math.min(80, e.clientX - startX.current))
    setDrag({ x: newX, active: true })
  }
  const onMouseUp = () => setDrag(d => ({ ...d, active: false }))

  const bg = drag.x < -20 ? '#ef4444' : drag.x > 20 ? '#22c55e' : '#7c3aed'

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}
      onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>
      <style>{\`
        .hover-btn { transition: transform .15s, box-shadow .15s }
        .hover-btn:hover { transform: scale(1.08); box-shadow: 0 8px 24px rgba(124,58,237,.5) }
        .hover-btn:active { transform: scale(.95) }
      \`}</style>
      <h3 style={{ color: '#a78bfa', marginBottom: 12 }}>Gestures</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 11, color: '#6d28d9', marginBottom: 10 }}>hover + tap</p>
          <button className="hover-btn"
            style={{ background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 20px', cursor: 'pointer', fontWeight: 600 }}>
            Hover &amp; Tap me!
          </button>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 11, color: '#6d28d9', marginBottom: 10 }}>drag (x axis)</p>
          <div style={{ background: '#1e1b4b', borderRadius: 10, height: 80, position: 'relative', overflow: 'hidden', cursor: drag.active ? 'grabbing' : 'grab' }}>
            <div
              onMouseDown={onMouseDown}
              style={{ position: 'absolute', top: '50%', left: '50%', transform: \`translate(calc(-50% + \${drag.x}px), -50%) scale(\${drag.active ? 1.15 : 1})\`, width: 40, height: 40, borderRadius: 8, background: bg, transition: drag.active ? 'none' : 'transform .3s, background .3s', userSelect: 'none' }} />
          </div>
        </div>
      </div>
      <p style={{ fontSize: 11, color: '#6d28d9', marginTop: 8 }}>
        framer-motion adds drag constraints, velocity inertia & spring physics on top of these primitives
      </p>
    </div>
  )
}
render(<App />)
`

const layoutAnimEditCode = `
// Layout animations — elements smoothly reposition when layout changes
// FLIP technique: First, Last, Invert, Play

function Tab({ id, label, active, onClick }) {
  return (
    <button onClick={() => onClick(id)}
      style={{ position: 'relative', flex: 1, padding: '8px 4px', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: active ? '#fff' : '#6b7280', zIndex: 1, transition: 'color .2s' }}>
      {active && <span style={{ position: 'absolute', inset: 0, background: '#7c3aed', borderRadius: 8, zIndex: -1 }} />}
      {label}
    </button>
  )
}

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [expanded, setExpanded] = useState([])

  const tabs = [{ id:'home',label:'🏠 Home'},{ id:'search',label:'🔍 Search'},{ id:'profile',label:'👤 Profile'},{ id:'settings',label:'⚙️ Settings'}]
  const cards = ['Card Alpha', 'Card Beta', 'Card Gamma']

  const toggle = (id) => setExpanded(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#a78bfa', marginBottom: 12 }}>Layout Animations</h3>
      <p style={{ fontSize: 11, color: '#6d28d9', marginBottom: 10 }}>Tab indicator — active pill</p>
      <div style={{ display: 'flex', background: '#1e1b4b', borderRadius: 12, padding: 4, marginBottom: 16, gap: 4 }}>
        {tabs.map(t => <Tab key={t.id} {...t} active={activeTab === t.id} onClick={setActiveTab} />)}
      </div>

      <p style={{ fontSize: 11, color: '#6d28d9', marginBottom: 8 }}>Accordion — layout animation</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {cards.map(card => (
          <div key={card} style={{ background: '#1e1b4b', borderRadius: 10, overflow: 'hidden', border: '1px solid #4c1d95', cursor: 'pointer' }} onClick={() => toggle(card)}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{card}</span>
              <span style={{ transition: 'transform .2s', transform: expanded.includes(card) ? 'rotate(180deg)' : 'none', color: '#7c3aed' }}>▼</span>
            </div>
            <div style={{ maxHeight: expanded.includes(card) ? 80 : 0, overflow: 'hidden', transition: 'max-height .25s ease' }}>
              <div style={{ padding: '0 14px 12px', fontSize: 12, color: '#94a3b8' }}>
                Expanded content for {card}. framer-motion's layout prop animates this smoothly with spring physics.
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
render(<App />)
`

const useAnimationEditCode = `
// Imperative animation control — useAnimation gives you a handle
// to trigger, sequence, and stop animations programmatically.
// CSS equivalent: class toggling + transition-based step sequencing.

function App() {
  const [phase, setPhase]       = useState(0)
  const [log, setLog]           = useState([])
  const [running, setRunning]   = useState(false)

  const boxStyle = [
    { transform: 'translateX(0)   rotate(0deg)   scale(1)',    background: '#7c3aed' },
    { transform: 'translateX(80px) rotate(0deg)   scale(1)',    background: '#7c3aed' },
    { transform: 'translateX(80px) rotate(180deg)  scale(1.5)', background: '#7c3aed' },
    { transform: 'translateX(80px) rotate(180deg)  scale(1.5)', background: '#22c55e' },
    { transform: 'translateX(0)   rotate(0deg)   scale(1)',    background: '#7c3aed' },
  ][phase] || {}

  const seq = ['Start', '→ moved right', '↻ rotated + scaled', '🟢 color changed', '← reset']

  async function runSequence() {
    if (running) return
    setRunning(true)
    setLog([])
    for (let i = 1; i <= 4; i++) {
      await new Promise(r => setTimeout(r, 500))
      setPhase(i)
      setLog(l => [...l, seq[i]])
    }
    setRunning(false)
    setTimeout(() => setPhase(0), 600)
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, background: '#0f172a', color: '#e2e8f0' }}>
      <h3 style={{ color: '#a78bfa', marginBottom: 12 }}>useAnimation — Imperative Sequencing</h3>
      <div style={{ background: '#1e1b4b', borderRadius: 10, padding: 16, display: 'flex', alignItems: 'center', gap: 24, marginBottom: 12 }}>
        <div style={{ flex: 1, height: 60, position: 'relative' }}>
          <div style={{ position: 'absolute', top: '50%', marginTop: -28, width: 56, height: 56, borderRadius: 10, transition: 'all .45s cubic-bezier(.34,1.56,.64,1)', ...boxStyle }} />
        </div>
        <div style={{ flex: 1, fontSize: 12 }}>
          {log.map((l, i) => <p key={i} style={{ color: '#94a3b8', margin: '2px 0', fontFamily: 'monospace' }}>{l}</p>)}
        </div>
      </div>
      <button onClick={runSequence} disabled={running}
        style={{ background: running ? '#374151' : '#7c3aed', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 18px', cursor: running ? 'default' : 'pointer', fontSize: 13 }}>
        {running ? 'Running…' : '▶ Run Sequence'}
      </button>
    </div>
  )
}
render(<App />)
`

// ─── Main page ───────────────────────────────────────────────────────────────

const sections = [
  {
    id: 'basic',
    title: '1. Basic Animations',
    subtitle: 'initial · animate · exit · AnimatePresence',
    content: <DemoWrapper title="Basic Animations" editCode={basicAnimationsEditCode}><BasicAnimationDemo /></DemoWrapper>,
  },
  {
    id: 'variants',
    title: '2. Variants & Stagger',
    subtitle: 'Coordinated list animations · staggerChildren',
    content: <DemoWrapper title="Variants & Stagger" editCode={variantsEditCode}><VariantsDemo /></DemoWrapper>,
  },
  {
    id: 'gestures',
    title: '3. Gestures',
    subtitle: 'drag · whileHover · whileTap · useMotionValue',
    content: <DemoWrapper title="Gestures" editCode={gesturesEditCode}><GesturesDemo /></DemoWrapper>,
  },
  {
    id: 'layout',
    title: '4. Layout Animations',
    subtitle: 'layout · layoutId · shared element transitions',
    content: <DemoWrapper title="Layout Animations" editCode={layoutAnimEditCode}><LayoutDemo /></DemoWrapper>,
  },
  {
    id: 'animation-controls',
    title: '5. useAnimation',
    subtitle: 'Imperative orchestration · async sequences',
    content: <DemoWrapper title="useAnimation" editCode={useAnimationEditCode}><UseAnimationDemo /></DemoWrapper>,
  },
]

const transitionTypes = [
  { type: 'tween',  desc: 'CSS-like duration/easing. Good for opacity/color.' },
  { type: 'spring', desc: 'Physics-based. stiffness + damping. Feels natural.' },
  { type: 'inertia', desc: 'Momentum decay. Used for drag. velocity-based.' },
  { type: 'keyframes', desc: 'Multi-stop animation. times: [0, 0.5, 1].' },
]

export default function AnimationsPage() {
  const [active, setActive] = useState('basic')

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-4xl">🎬</span>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-violet-400 font-mono bg-violet-400/10 px-2 py-0.5 rounded">MODULE 13</span>
                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded">Intermediate → Advanced</span>
              </div>
              <h1 className="text-3xl font-bold text-white">Framer Motion</h1>
            </div>
          </div>
          <p className="text-gray-400 max-w-3xl">
            Production-grade animation library for React. Declarative API over
            CSS transitions, spring physics, gesture handling, layout animations,
            and shared element transitions.
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            {['motion', 'AnimatePresence', 'Variants', 'layout / layoutId', 'useAnimation', 'useMotionValue', 'drag'].map(t => (
              <span key={t} className="text-xs text-violet-400 bg-violet-400/10 border border-violet-700/30 px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        </div>

        {/* Transition types */}
        <div className="mb-8 grid grid-cols-4 gap-3">
          {transitionTypes.map(t => (
            <div key={t.type} className="bg-gray-900/60 border border-gray-700/40 rounded-xl p-3">
              <code className="text-violet-400 text-xs font-bold">{t.type}</code>
              <p className="text-xs text-gray-400 mt-1">{t.desc}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {sections.map(s => (
            <button key={s.id} onClick={() => setActive(s.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors
                ${active === s.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-gray-200'}`}>
              {s.title}
            </button>
          ))}
        </div>

        {sections.map(s => s.id === active && (
          <div key={s.id} className="bg-gray-900/60 border border-violet-700/30 rounded-xl p-6">
            <h2 className="text-white font-bold text-xl">{s.title}</h2>
            <p className="text-xs text-violet-400 font-mono mb-5">{s.subtitle}</p>
            {s.content}
          </div>
        ))}

        {/* Cheat sheet */}
        <div className="mt-8 bg-gray-900/60 border border-gray-700/40 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Framer Motion Cheat Sheet</h3>
          <div className="grid grid-cols-2 gap-6 text-xs font-mono">
            <div>
              <p className="text-violet-400 font-semibold mb-2 text-sm">Core Props</p>
              {[
                ['initial',    'Start state (or false to skip)'],
                ['animate',    'Target state / controls ref'],
                ['exit',       'State when removed (needs AnimatePresence)'],
                ['transition', 'How to animate (type, duration, etc.)'],
                ['variants',   'Named states object'],
                ['layout',     'Auto-animate layout changes'],
                ['layoutId',   'Shared element between renders'],
                ['style',      'MotionValues for CSS props'],
              ].map(([prop, desc]) => (
                <div key={prop} className="flex gap-2 mb-1">
                  <span className="text-violet-400 w-24 shrink-0">{prop}</span>
                  <span className="text-gray-400">{desc}</span>
                </div>
              ))}
            </div>
            <div>
              <p className="text-violet-400 font-semibold mb-2 text-sm">Gesture Props</p>
              {[
                ['whileHover',  'Animate on mouse over'],
                ['whileTap',    'Animate on click/touch'],
                ['whileDrag',   'Animate while dragging'],
                ['whileFocus',  'Animate on focus'],
                ['drag',        'true | "x" | "y"'],
                ['dragConstraints', 'ref or { top, left, right, bottom }'],
                ['dragElastic', '0 = rigid, 1 = elastic, default 0.5'],
                ['onDrag / onDragEnd', 'Drag event callbacks'],
              ].map(([prop, desc]) => (
                <div key={prop} className="flex gap-2 mb-1">
                  <span className="text-violet-400 w-32 shrink-0">{prop}</span>
                  <span className="text-gray-400">{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
