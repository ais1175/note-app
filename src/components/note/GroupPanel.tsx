'use client'

import { useState } from 'react'
import { useStore, type GroupInfo, type GroupMemberInfo } from '@/store/useStore'

const GROUP_ICONS = ['👥', '🏢', '📚', '🎨', '💡', '🚀', '🎯', '🔥', '⭐', '🏆', '💻', '📝']

export default function GroupPanel() {
  const { groupPanelOpen, setGroupPanelOpen, user, setGroupDetailId, setSelectedGroupId } = useStore()
  const [view, setView] = useState<'list' | 'create'>('list')

  if (!groupPanelOpen || !user) return null

  const handleClose = () => {
    setGroupPanelOpen(false)
    setView('list')
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && handleClose()}>
      <div className="modal-content group-panel">
        <div className="group-panel-header">
          <div>
            <h3 className="modal-title" style={{ marginBottom: '4px' }}>
              {view === 'create' ? '✨ สร้างกลุ่มใหม่' : '👥 กลุ่มของฉัน'}
            </h3>
            {view === 'list' && (
              <p className="group-panel-subtitle">
                สร้างกลุ่มและเชิญเพื่อนมาร่วมจดโน้ตด้วยกัน
              </p>
            )}
          </div>
          <button className="btn-icon" onClick={handleClose} style={{ fontSize: '18px' }}>
            ✕
          </button>
        </div>

        {view === 'list' && (
          <GroupList
            onOpenGroup={(id) => {
              setGroupDetailId(id)
              setSelectedGroupId(id)
            }}
            onCreateNew={() => setView('create')}
          />
        )}

        {view === 'create' && (
          <CreateGroupForm
            onCancel={() => setView('list')}
            onCreated={() => setView('list')}
          />
        )}
      </div>
    </div>
  )
}

// Group List Component
function GroupList({ onOpenGroup, onCreateNew }: { onOpenGroup: (id: string) => void; onCreateNew: () => void }) {
  const { user } = useStore()
  const [groups, setGroups] = useState<GroupInfo[]>([])
  const [loading, setLoading] = useState(true)

  useState(() => {
    if (!user) return
    setLoading(true)
    fetch(`/api/groups?userId=${user.id}`)
      .then(res => res.json())
      .then(data => {
        setGroups(Array.isArray(data) ? data : [])
      })
      .catch(() => setGroups([]))
      .finally(() => setLoading(false))
  })

  return (
    <div>
      <div className="group-list-actions">
        <button className="btn btn-accent" onClick={onCreateNew}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          สร้างกลุ่มใหม่
        </button>
      </div>

      {loading ? (
        <div className="group-loading">กำลังโหลด...</div>
      ) : groups.length === 0 ? (
        <div className="group-empty">
          <div className="group-empty-icon">👥</div>
          <p className="group-empty-text">ยังไม่มีกลุ่ม</p>
          <p className="group-empty-hint">สร้างกลุ่มเพื่อเริ่มต้นทำงานร่วมกับเพื่อน!</p>
        </div>
      ) : (
        <div className="group-list">
          {groups.map(group => (
            <div
              key={group.id}
              className="group-card"
              onClick={() => onOpenGroup(group.id)}
            >
              <div className="group-card-icon">{group.icon}</div>
              <div className="group-card-info">
                <div className="group-card-name">{group.name}</div>
                <div className="group-card-meta">
                  <span>👤 {group._count?.members || 1} สมาชิก</span>
                  <span>📂 {group._count?.folders || 0} โฟลเดอร์</span>
                </div>
              </div>
              {group.memberRole && (
                <span className={`group-role-badge role-${group.memberRole}`}>
                  {group.memberRole === 'owner' ? 'เจ้าของ' : group.memberRole === 'admin' ? 'แอดมิน' : 'สมาชิก'}
                </span>
              )}
              <span className="group-card-arrow">→</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Create Group Form
function CreateGroupForm({ onCancel, onCreated }: { onCancel: () => void; onCreated: () => void }) {
  const { user } = useStore()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('👥')
  const [showIconPicker, setShowIconPicker] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
          icon,
          userId: user?.id,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'เกิดข้อผิดพลาด')
        return
      }

      onCreated()
    } catch {
      setError('เกิดข้อผิดพลาดในการเชื่อมต่อ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="auth-error">{error}</div>}

      <div style={{ marginBottom: '16px' }}>
        <label className="form-label">ไอคอนกลุ่ม</label>
        <div className="icon-picker-trigger" onClick={() => setShowIconPicker(!showIconPicker)}>
          <span style={{ fontSize: '28px' }}>{icon}</span>
          <span className="icon-picker-hint">คลิกเพื่อเปลี่ยน</span>
        </div>
        {showIconPicker && (
          <div className="icon-picker-grid">
            {GROUP_ICONS.map(emoji => (
              <button
                key={emoji}
                type="button"
                className={`icon-picker-item ${icon === emoji ? 'selected' : ''}`}
                onClick={() => { setIcon(emoji); setShowIconPicker(false) }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label className="form-label">ชื่อกลุ่ม *</label>
        <input
          className="modal-input"
          placeholder="เช่น ทีมพัฒนา, กลุ่มเรียน..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={50}
          autoFocus
        />
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label className="form-label">คำอธิบาย (ไม่จำเป็น)</label>
        <textarea
          className="modal-input"
          placeholder="บอกเพื่อนๆ ว่ากลุ่มนี้เกี่ยวกับอะไร..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={200}
          style={{ resize: 'vertical', fontFamily: "'Bai Jamjuree', sans-serif" }}
        />
      </div>

      <div className="modal-actions">
        <button type="button" className="btn" onClick={onCancel}>
          ยกเลิก
        </button>
        <button type="submit" className="btn btn-accent" disabled={loading || !name.trim()} style={{ opacity: loading || !name.trim() ? 0.6 : 1 }}>
          {loading ? '⏳ กำลังสร้าง...' : '✨ สร้างกลุ่ม'}
        </button>
      </div>
    </form>
  )
}

export type { GroupInfo, GroupMemberInfo }
