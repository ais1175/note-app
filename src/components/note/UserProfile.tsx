'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useStore } from '@/store/useStore'

export default function UserProfile() {
  const { user, setUser, setAuthModal, setMembershipPanel } = useStore()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const [loggingOut, setLoggingOut] = useState(false)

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

  const handleLogout = () => {
    setLoggingOut(true)
    setTimeout(() => {
      setUser(null)
      setOpen(false)
      setLoggingOut(false)
    }, 300)
  }

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  const getTierBadge = () => {
    if (!user?.membership) return null
    const tierMap: Record<string, { label: string; color: string }> = {
      free: { label: 'ฟรี', color: 'var(--note-text-secondary)' },
      pro: { label: 'โปร', color: '#f59e0b' },
      premium: { label: 'พรีเมียม', color: '#8b5cf6' },
    }
    const info = tierMap[user.membership.tier] || tierMap.free
    return (
      <span className="user-tier-badge" style={{ color: info.color, borderColor: info.color }}>
        {user.membership.tier === 'premium' ? '👑' : user.membership.tier === 'pro' ? '⚡' : '🌱'} {info.label}
      </span>
    )
  }

  if (!user) {
    return (
      <button className="btn" onClick={() => setAuthModal('login')}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
        เข้าสู่ระบบ
      </button>
    )
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className="user-avatar-btn"
        onClick={() => setOpen(!open)}
        title="เมนูผู้ใช้"
      >
        <span className="user-avatar">{getInitials(user.name)}</span>
      </button>

      {open && (
        <div className="user-dropdown">
          <div className="user-dropdown-header">
            <div className="user-dropdown-avatar">
              {user.image ? (
                <img src={user.image} alt={user.name} className="user-dropdown-img" />
              ) : (
                <span className="user-avatar" style={{ width: 36, height: 36, fontSize: 16 }}>
                  {getInitials(user.name)}
                </span>
              )}
            </div>
            <div className="user-dropdown-info">
              <div className="user-dropdown-name">{user.name}</div>
              <div className="user-dropdown-email">{user.email}</div>
              {getTierBadge()}
            </div>
          </div>

          <div className="user-dropdown-divider" />

          <button
            className="user-dropdown-item"
            onClick={() => {
              setOpen(false)
              setMembershipPanel(true)
            }}
          >
            <span className="user-dropdown-icon">💎</span>
            จัดการแพ็กเกจ
          </button>

          {user.membership?.tier === 'free' && (
            <button
              className="user-dropdown-item upgrade-item"
              onClick={() => {
                setOpen(false)
                setMembershipPanel(true)
              }}
            >
              <span className="user-dropdown-icon">⚡</span>
              อัปเกรดเป็นโปร
            </button>
          )}

          <div className="user-dropdown-divider" />

          <button
            className="user-dropdown-item logout-item"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <span className="user-dropdown-icon">🚪</span>
            {loggingOut ? 'กำลังออกจากระบบ...' : 'ออกจากระบบ'}
          </button>
        </div>
      )}
    </div>
  )
}
