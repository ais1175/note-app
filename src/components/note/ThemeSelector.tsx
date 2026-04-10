'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useStore, type ThemeName } from '@/store/useStore'

const THEMES: { name: ThemeName; label: string; dotColor: string }[] = [
  { name: 'default', label: 'Default', dotColor: '#3b82f6' },
  { name: 'ocean', label: 'Ocean', dotColor: '#60a5fa' },
  { name: 'cyberpunk', label: 'Cyberpunk', dotColor: '#bc13fe' },
  { name: 'nature', label: 'Nature', dotColor: '#435334' },
  { name: 'sakura', label: 'Sakura', dotColor: '#ff8fa3' },
  { name: 'noir', label: 'Noir', dotColor: '#000000' },
  { name: 'dark-noir', label: 'Dark Noir', dotColor: '#ffffff' },
]

export default function ThemeSelector() {
  const { theme, setTheme } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (ref.current && !ref.current.contains(e.target as Node)) {
      setOpen(false)
    }
  }, [])

  useEffect(() => {
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open, handleClickOutside])

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className="btn-icon" onClick={() => setOpen(!open)} title="เปลี่ยนธีม">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a7 7 0 0 0 0 20 7 7 0 0 0 0-20z" fill="currentColor" opacity="0.3" />
        </svg>
      </button>
      {open && (
        <div className="theme-dropdown">
          {THEMES.map((t) => (
            <button
              key={t.name}
              className={`theme-option ${theme === t.name ? 'active' : ''}`}
              onClick={() => {
                setTheme(t.name)
                setOpen(false)
              }}
            >
              <span className="theme-dot" style={{ background: t.dotColor, border: t.name === 'dark-noir' ? '1px solid #555' : undefined }} />
              {t.label}
              {theme === t.name && ' ✓'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
