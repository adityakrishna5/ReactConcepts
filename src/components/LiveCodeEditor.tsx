'use client'

import { useState, useCallback } from 'react'
import { LiveProvider, LiveEditor, LiveError, LivePreview } from 'react-live'
import React, {
  useState as _useState,
  useEffect as _useEffect,
  useRef as _useRef,
  useMemo as _useMemo,
  useCallback as _useCallback,
  useReducer as _useReducer,
  useContext as _useContext,
  createContext as _createContext,
  useId as _useId,
  useTransition as _useTransition,
  useDeferredValue as _useDeferredValue,
  Fragment,
  Component as _Component,
} from 'react'

// ─── Default scope ────────────────────────────────────────────────────────────
export const defaultScope = {
  React,
  Component:        _Component,
  useState:         _useState,
  useEffect:        _useEffect,
  useRef:           _useRef,
  useMemo:          _useMemo,
  useCallback:      _useCallback,
  useReducer:       _useReducer,
  useContext:       _useContext,
  createContext:    _createContext,
  useId:            _useId,
  useTransition:    _useTransition,
  useDeferredValue: _useDeferredValue,
  Fragment,
}

// ─── Editor syntax theme ──────────────────────────────────────────────────────
const editorTheme = {
  plain: {
    color: '#e2e8f0',
    backgroundColor: 'transparent',
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    fontSize: '12.5px',
    lineHeight: '1.65',
  },
  styles: [
    { types: ['comment', 'prolog', 'doctype', 'cdata'],                              style: { color: '#6b7280', fontStyle: 'italic' as const } },
    { types: ['punctuation'],                                                         style: { color: '#9ca3af' } },
    { types: ['property', 'tag', 'boolean', 'number', 'constant', 'symbol'],         style: { color: '#f472b6' } },
    { types: ['selector', 'attr-name', 'string', 'char', 'builtin', 'inserted'],     style: { color: '#86efac' } },
    { types: ['operator', 'entity', 'url'],                                           style: { color: '#fdba74' } },
    { types: ['atrule', 'attr-value', 'keyword'],                                     style: { color: '#818cf8' } },
    { types: ['function', 'class-name'],                                              style: { color: '#67e8f9' } },
    { types: ['regex', 'important', 'variable'],                                      style: { color: '#fbbf24' } },
  ],
}

// ─── Props ────────────────────────────────────────────────────────────────────
export interface LiveCodeEditorProps {
  code: string
  scope?: Record<string, unknown>
  title?: string
  /** Height of the split pane in px (default 380) */
  height?: number
}

// ─── Split-pane live editor ───────────────────────────────────────────────────
// Left = editable code  |  Right = live preview — both always visible
export function LiveCodeEditor({
  code: initialCode,
  scope: extraScope,
  title = 'Live Playground',
  height = 380,
}: LiveCodeEditorProps) {
  const [key, setKey]         = useState(0)
  const [editedCode, setCode] = useState(initialCode)
  const [layout, setLayout]   = useState<'split' | 'editor' | 'preview'>('split')

  const scope = { ...defaultScope, ...(extraScope ?? {}) }

  const reset = useCallback(() => {
    setCode(initialCode)
    setKey(k => k + 1)
  }, [initialCode])

  return (
    <div className="rounded-xl overflow-hidden border border-gray-700 bg-gray-950 my-3 flex flex-col">
      {/* ── Title bar ── */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900 border-b border-gray-700/60 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500/70" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <span className="w-3 h-3 rounded-full bg-green-500/70" />
          <span className="ml-2 text-xs text-gray-400 font-mono">{title}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Layout switcher */}
          {(['split', 'editor', 'preview'] as const).map(l => (
            <button key={l} onClick={() => setLayout(l)}
              title={{ split: 'Split view', editor: 'Editor only', preview: 'Preview only' }[l]}
              className={`text-xs px-2.5 py-1 rounded transition-colors
                ${layout === l
                  ? 'bg-gray-600 text-white'
                  : 'bg-gray-800 text-gray-500 hover:text-gray-300'}`}>
              {{ split: '⬛⬜', editor: '📝', preview: '▶' }[l]}
            </button>
          ))}

          <div className="w-px h-4 bg-gray-700 mx-1" />

          <span className="text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-700/40 px-2 py-0.5 rounded font-mono select-none">
            LIVE
          </span>
          <button onClick={reset}
            className="text-xs text-gray-500 hover:text-red-400 bg-gray-800 hover:bg-gray-700 px-2 py-0.5 rounded transition-colors">
            ↺ Reset
          </button>
        </div>
      </div>

      {/* ── Split body ── */}
      <LiveProvider key={key} code={editedCode} scope={scope} noInline
        theme={editorTheme as Parameters<typeof LiveProvider>[0]['theme']}>
        <div className="flex overflow-hidden" style={{ height }}>

          {/* LEFT — editor */}
          {(layout === 'split' || layout === 'editor') && (
            <div className={`flex flex-col overflow-hidden border-r border-gray-700/60
              ${layout === 'split' ? 'w-1/2' : 'w-full'}`}>
              <div className="px-3 py-1 bg-gray-900/70 border-b border-gray-700/40 flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <span className="text-xs text-gray-500 font-mono">editor</span>
              </div>
              <div className="flex-1 overflow-auto relative">
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-indigo-600/40" />
                <LiveEditor
                  onChange={setCode}
                  style={{
                    background: 'transparent',
                    padding: '14px 14px 14px 18px',
                    minHeight: '100%',
                    outline: 'none',
                    caretColor: '#818cf8',
                  }}
                />
              </div>
            </div>
          )}

          {/* RIGHT — preview */}
          {(layout === 'split' || layout === 'preview') && (
            <div className={`flex flex-col overflow-hidden bg-gray-950
              ${layout === 'split' ? 'w-1/2' : 'w-full'}`}>
              <div className="px-3 py-1 bg-gray-900/70 border-b border-gray-700/40 flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs text-gray-500 font-mono">preview</span>
              </div>
              <div className="flex-1 overflow-auto p-4">
                <LivePreview />
                <LiveError className="mt-2 text-red-400 text-xs font-mono bg-red-900/20 border border-red-700/40 rounded p-2 whitespace-pre-wrap" />
              </div>
            </div>
          )}

        </div>
      </LiveProvider>
    </div>
  )
}

// ─── Convenience wrapper (auto-wraps bare JSX in render()) ───────────────────
export function InlinePlayground({
  code,
  scope,
  title,
  height = 280,
}: LiveCodeEditorProps) {
  const wrapped = code.trim().endsWith('/>') || code.trim().endsWith(')')
    ? `render(\n${code}\n)`
    : code
  return <LiveCodeEditor code={wrapped} scope={scope} title={title ?? 'Playground'} height={height} />
}
