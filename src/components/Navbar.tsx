'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useTransition } from 'react'
import { Menu, X, Code2 } from 'lucide-react'

const navItems = [
  { href: '/',               label: 'Home',          color: 'text-white' },
  { href: '/01-basics',      label: '1. Basics',     color: 'text-orange-400' },
  { href: '/02-hooks',       label: '2. Hooks',      color: 'text-green-400' },
  { href: '/03-context',     label: '3. Context',    color: 'text-yellow-400' },
  { href: '/04-redux',       label: '4. Redux',      color: 'text-purple-400' },
  { href: '/05-zustand',     label: '5. Zustand',    color: 'text-pink-400' },
  { href: '/06-tanstack',    label: '6. TanStack',   color: 'text-red-400' },
  { href: '/07-nextjs',      label: '7. Next.js',    color: 'text-blue-400' },
  { href: '/08-patterns',    label: '8. Patterns',   color: 'text-teal-400' },
  { href: '/09-performance', label: '9. Perf',       color: 'text-indigo-400' },
  { href: '/10-advanced',    label: '10. Advanced', color: 'text-rose-400'   },
  { href: '/11-forms',       label: '11. Forms',    color: 'text-amber-400'  },
  { href: '/12-react19',     label: '12. React 19', color: 'text-sky-400'    },
  { href: '/13-animations',  label: '13. Motion',   color: 'text-violet-400' },
  { href: '/playground',      label: '🛝 Playground', color: 'text-emerald-400' },
]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [progress, setProgress] = useState(0)
  const [showBar, setShowBar] = useState(false)

  const navigate = (href: string) => {
    startTransition(() => {
      router.push(href)
    })
  }

  // Animate the progress bar while a route transition is pending
  useEffect(() => {
    if (isPending) {
      setProgress(0)
      setShowBar(true)
      const t1 = setTimeout(() => setProgress(30), 50)
      const t2 = setTimeout(() => setProgress(60), 200)
      const t3 = setTimeout(() => setProgress(80), 500)
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
    } else {
      setProgress(100)
      const t = setTimeout(() => setShowBar(false), 400)
      return () => clearTimeout(t)
    }
  }, [isPending])

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-950/90 backdrop-blur-md border-b border-gray-800">
      {/* Progress bar */}
      {showBar && (
        <div className="absolute top-0 left-0 right-0 h-[2px] z-50 overflow-hidden">
          <div
            className="h-full bg-blue-400 transition-all duration-300 ease-out"
            style={{ width: `${progress}%`, opacity: progress === 100 ? 0 : 1, transition: 'width 300ms ease-out, opacity 300ms ease-in 50ms' }}
          />
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => navigate('/')} className="flex items-center gap-2 font-bold text-white">
            <Code2 className="w-5 h-5 text-blue-400" />
            <span className="hidden sm:block text-sm">React Mastery</span>
          </button>

          {/* Desktop nav */}
          <div className="hidden xl:flex items-center gap-1 overflow-x-auto">
            {navItems.map((item) => item.href === '/playground' ? (
              <button key={item.href} onClick={() => navigate(item.href)}
                className={`ml-1 px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-all border
                  ${ pathname === item.href
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'text-emerald-400 border-emerald-700/50 hover:bg-emerald-600/20 hover:border-emerald-500' }`}>
                {item.label}
              </button>
            ) : (
              <button
                key={item.href}
                onClick={() => navigate(item.href)}
                className={`px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  pathname === item.href
                    ? 'bg-gray-800 ' + item.color
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="xl:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="xl:hidden bg-gray-900 border-b border-gray-800 px-4 pb-4">
          <div className="grid grid-cols-2 gap-1 pt-2">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => { setIsOpen(false); navigate(item.href) }}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                  pathname === item.href
                    ? 'bg-gray-800 ' + item.color
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}
